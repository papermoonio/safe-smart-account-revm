import { DeployFunction } from "hardhat-deploy/types";
import { HardhatRuntimeEnvironment } from "hardhat/types";
import { shouldUseDeterministicDeployment } from "../utils/deployment";

const deploy: DeployFunction = async function (hre: HardhatRuntimeEnvironment) {
    const { deployer: deployerAccount } = await hre.getNamedAccounts();

    await hre.deployments.deploy("Safe", {
        from: deployerAccount,
        args: [],
        log: true,
        deterministicDeployment: await shouldUseDeterministicDeployment(hre),
    });
};

deploy.tags = ["singleton", "main-suite"];
export default deploy;
