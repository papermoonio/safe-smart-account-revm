import { DeployFunction } from "hardhat-deploy/types";
import { HardhatRuntimeEnvironment } from "hardhat/types";
import { shouldUseDeterministicDeployment } from "../utils/deployment";

const deploy: DeployFunction = async function (hre: HardhatRuntimeEnvironment) {
    const { deployer: deployerAccount } = await hre.getNamedAccounts();

    await hre.deployments.deploy("SimulateTxAccessor", {
        from: deployerAccount,
        args: [],
        log: true,
        deterministicDeployment: await shouldUseDeterministicDeployment(hre),
    });
};

deploy.tags = ["accessors", "l2-suite", "main-suite"];
export default deploy;
