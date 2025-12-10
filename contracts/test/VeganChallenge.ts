import { HardhatEthersSigner } from "@nomicfoundation/hardhat-ethers/signers";
import { ethers, fhevm } from "hardhat";
import { VeganChallenge, VeganChallenge__factory } from "../types";
import { expect } from "chai";
import { FhevmType } from "@fhevm/hardhat-plugin";

type Signers = {
  deployer: HardhatEthersSigner;
  alice: HardhatEthersSigner;
  bob: HardhatEthersSigner;
};

async function deployFixture() {
  const factory = (await ethers.getContractFactory("VeganChallenge")) as VeganChallenge__factory;
  const veganChallengeContract = (await factory.deploy()) as VeganChallenge;
  const veganChallengeContractAddress = await veganChallengeContract.getAddress();

  return { veganChallengeContract, veganChallengeContractAddress };
}

describe("VeganChallenge", function () {
  let signers: Signers;
  let veganChallengeContract: VeganChallenge;
  let veganChallengeContractAddress: string;

  before(async function () {
    const ethSigners: HardhatEthersSigner[] = await ethers.getSigners();
    signers = { deployer: ethSigners[0], alice: ethSigners[1], bob: ethSigners[2] };
  });

  beforeEach(async function () {
    // Check whether the tests are running against an FHEVM mock environment
    if (!fhevm.isMock) {
      console.warn(`This hardhat test suite cannot run on Sepolia Testnet`);
      this.skip();
    }

    ({ veganChallengeContract, veganChallengeContractAddress } = await deployFixture());
  });

  it("should initialize challenge", async function () {
    const duration = 7;
    const tx = await veganChallengeContract.connect(signers.deployer).startChallenge(duration);
    await tx.wait();

    const config = await veganChallengeContract.getChallengeConfig();
    expect(config.duration).to.eq(duration);
    expect(config.isActive).to.be.true;
    expect(config.organizer).to.eq(signers.deployer.address);
  });

  it("should record progress and increment encrypted days", async function () {
    const duration = 7;
    await (await veganChallengeContract.connect(signers.deployer).startChallenge(duration)).wait();

    // Record first day progress
    await (await veganChallengeContract.connect(signers.alice).recordProgress(true)).wait();

    // Get encrypted days handle
    const [encDaysHandle, totalDays] = await veganChallengeContract.getProgress(signers.alice.address);
    
    // Decrypt the encrypted days
    const clearDays = await fhevm.userDecryptEuint(
      FhevmType.euint32,
      encDaysHandle,
      veganChallengeContractAddress,
      signers.alice
    );

    expect(clearDays).to.eq(1);
    expect(totalDays).to.eq(duration);
  });

  it("should prevent duplicate recording on the same day", async function () {
    const duration = 7;
    await (await veganChallengeContract.connect(signers.deployer).startChallenge(duration)).wait();

    await (await veganChallengeContract.connect(signers.alice).recordProgress(true)).wait();
    
    // Try to record again on the same day
    await expect(
      veganChallengeContract.connect(signers.alice).recordProgress(true)
    ).to.be.revertedWith("Already recorded for this day");
  });

  it("should record multiple days correctly", async function () {
    const duration = 7;
    await (await veganChallengeContract.connect(signers.deployer).startChallenge(duration)).wait();

    // Simulate recording for 3 days
    for (let i = 0; i < 3; i++) {
      await (await veganChallengeContract.connect(signers.alice).recordProgress(true)).wait();
      
      // Advance time by 1 day
      await ethers.provider.send("evm_increaseTime", [86400]); // 1 day in seconds
      await ethers.provider.send("evm_mine", []);
    }

    const [encDaysHandle, totalDays] = await veganChallengeContract.getProgress(signers.alice.address);
    const clearDays = await fhevm.userDecryptEuint(
      FhevmType.euint32,
      encDaysHandle,
      veganChallengeContractAddress,
      signers.alice
    );

    expect(clearDays).to.eq(3);
    expect(totalDays).to.eq(duration);
  });

  it("should not increment days when completed is false", async function () {
    const duration = 7;
    await (await veganChallengeContract.connect(signers.deployer).startChallenge(duration)).wait();

    await (await veganChallengeContract.connect(signers.alice).recordProgress(false)).wait();

    const [encDaysHandle] = await veganChallengeContract.getProgress(signers.alice.address);
    
    // Handle should be zero hash if never incremented
    if (encDaysHandle !== ethers.ZeroHash) {
      const clearDays = await fhevm.userDecryptEuint(
        FhevmType.euint32,
        encDaysHandle,
        veganChallengeContractAddress,
        signers.alice
      );
      expect(clearDays).to.eq(0);
    } else {
      expect(encDaysHandle).to.eq(ethers.ZeroHash);
    }
  });

  it("should get challenge status", async function () {
    const duration = 7;
    await (await veganChallengeContract.connect(signers.deployer).startChallenge(duration)).wait();

    await (await veganChallengeContract.connect(signers.alice).recordProgress(true)).wait();

    const [challengeCompleted, badgeMinted, lastRecordTime] = 
      await veganChallengeContract.getChallengeStatus(signers.alice.address);

    expect(challengeCompleted).to.be.false;
    expect(badgeMinted).to.be.false;
    expect(lastRecordTime).to.be.gt(0);
  });

  it("should check if day is recorded", async function () {
    const duration = 7;
    await (await veganChallengeContract.connect(signers.deployer).startChallenge(duration)).wait();

    await (await veganChallengeContract.connect(signers.alice).recordProgress(true)).wait();

    const dayIndex = await veganChallengeContract.getCurrentDayIndex();
    const isRecorded = await veganChallengeContract.isDayRecorded(signers.alice.address, dayIndex);

    expect(isRecorded).to.be.true;
  });
});


