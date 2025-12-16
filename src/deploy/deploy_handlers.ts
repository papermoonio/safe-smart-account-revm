import { DeployFunction } from "hardhat-deploy/types";
import { HardhatRuntimeEnvironment } from "hardhat/types";
import { shouldUseDeterministicDeployment } from "../utils/deployment";

const deploy: DeployFunction = async function (hre: HardhatRuntimeEnvironment) {
    const { deployer: deployerAccount } = await hre.getNamedAccounts();

    await hre.deployments.deploy("TokenCallbackHandler", {
        from: deployerAccount,
        args: [],
        log: true,
        deterministicDeployment: await shouldUseDeterministicDeployment(hre),
    });

    await hre.deployments.deploy("CompatibilityFallbackHandler", {
        from: deployerAccount,
        args: [],
        log: true,
        deterministicDeployment: await shouldUseDeterministicDeployment(hre),
    });

    await hre.deployments.deploy("ExtensibleFallbackHandler", {
        from: deployerAccount,
        args: [],
        log: true,
        deterministicDeployment: await shouldUseDeterministicDeployment(hre),
    });
};

deploy.tags = ["handlers", "l2-suite", "main-suite"];
export default deploy;
