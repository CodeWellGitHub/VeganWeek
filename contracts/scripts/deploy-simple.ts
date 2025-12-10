import { ethers } from "hardhat";

async function main() {
  const [deployer] = await ethers.getSigners();
  console.log("Deploying contracts with the account:", deployer.address);
  console.log("Account balance:", (await ethers.provider.getBalance(deployer.address)).toString());

  const VeganChallenge = await ethers.getContractFactory("VeganChallenge");
  const veganChallenge = await VeganChallenge.deploy();

  await veganChallenge.waitForDeployment();

  const address = await veganChallenge.getAddress();
  console.log("VeganChallenge deployed to:", address);

  // Save deployment info
  const fs = require("fs");
  const path = require("path");
  const deploymentsDir = path.join(__dirname, "../deployments/localhost");
  if (!fs.existsSync(deploymentsDir)) {
    fs.mkdirSync(deploymentsDir, { recursive: true });
  }

  // Get ABI from artifacts
  const artifactsPath = require("path").join(__dirname, "../artifacts/contracts/VeganChallenge.sol/VeganChallenge.json");
  const artifacts = require(artifactsPath);
  
  const deploymentInfo = {
    address,
    abi: artifacts.abi,
  };

  fs.writeFileSync(
    path.join(deploymentsDir, "VeganChallenge.json"),
    JSON.stringify(deploymentInfo, null, 2)
  );

  console.log("Deployment info saved to:", path.join(deploymentsDir, "VeganChallenge.json"));
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

