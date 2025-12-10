import { DeployFunction } from "hardhat-deploy/types";
import { HardhatRuntimeEnvironment } from "hardhat/types";

const func: DeployFunction = async function (hre: HardhatRuntimeEnvironment) {
  const { deployer } = await hre.getNamedAccounts();
  const { deploy } = hre.deployments;

  const deployedVeganChallenge = await deploy("VeganChallenge", {
    from: deployer,
    log: true,
  });

  console.log(`VeganChallenge contract deployed at: ${deployedVeganChallenge.address}`);
};
export default func;
func.id = "deploy_veganChallenge"; // id required to prevent reexecution
func.tags = ["VeganChallenge"];


