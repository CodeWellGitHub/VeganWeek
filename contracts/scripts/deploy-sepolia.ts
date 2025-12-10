import { ethers } from "hardhat";
import * as fs from "fs";
import * as path from "path";

async function main() {
  const [deployer] = await ethers.getSigners();
  console.log("Deploying contracts with the account:", deployer.address);
  
  const balance = await ethers.provider.getBalance(deployer.address);
  console.log("Account balance:", ethers.formatEther(balance), "ETH");

  if (balance === 0n) {
    throw new Error("Account has no balance. Please fund the account with testnet ETH.");
  }

  console.log("\nDeploying VeganChallenge contract...");
  const VeganChallenge = await ethers.getContractFactory("VeganChallenge");
  const veganChallenge = await VeganChallenge.deploy();

  console.log("Waiting for deployment confirmation...");
  await veganChallenge.waitForDeployment();

  const address = await veganChallenge.getAddress();
  console.log("\n✅ VeganChallenge deployed to:", address);

  // Save deployment info
  const network = await ethers.provider.getNetwork();
  const networkName = network.name === "unknown" ? "sepolia" : network.name;
  const deploymentsDir = path.join(__dirname, "../deployments", networkName);
  if (!fs.existsSync(deploymentsDir)) {
    fs.mkdirSync(deploymentsDir, { recursive: true });
  }

  // Get ABI from artifacts
  const artifactsPath = path.join(
    __dirname,
    "../artifacts/contracts/VeganChallenge.sol/VeganChallenge.json"
  );
  const artifacts = JSON.parse(fs.readFileSync(artifactsPath, "utf8"));

  const deploymentInfo = {
    address,
    abi: artifacts.abi,
    network: networkName,
    chainId: Number(network.chainId),
    deployer: deployer.address,
    deployedAt: new Date().toISOString(),
  };

  const deploymentPath = path.join(deploymentsDir, "VeganChallenge.json");
  fs.writeFileSync(deploymentPath, JSON.stringify(deploymentInfo, null, 2));

  console.log("Deployment info saved to:", deploymentPath);
  console.log("\n📋 Deployment Summary:");
  console.log("  Network:", networkName);
  console.log("  Chain ID:", network.chainId);
  console.log("  Contract Address:", address);
  console.log("  Deployer:", deployer.address);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

