import { HardhatRuntimeEnvironment } from "hardhat/types";

export async function shouldUseDeterministicDeployment(hre: HardhatRuntimeEnvironment): Promise<boolean> {
    const chainId = await hre.getChainId();
    // Disable deterministic deployment for local network (chainId 420420420)
    return chainId !== "420420420";
}
