import hre from "hardhat";

/**
 * Network-specific test utilities for handling differences between
 * standard EVM networks and Substrate Revive environments
 */

/**
 * Check if current network is Substrate Revive (local network)
 * @returns true if running on Substrate Revive
 */
export const isReviveNetwork = (): boolean => {
    return hre.network.name === "local";
};

/**
 * Check if current network is standard Hardhat network
 * @returns true if running on standard Hardhat network
 */
export const isHardhatNetwork = (): boolean => {
    return hre.network.name === "hardhat";
};

/**
 * Skip test on local network (Substrate Revive)
 * Use this for tests that have different behavior or gas costs on Revive
 *
 * @example
 * ```typescript
 * it("should estimate gas correctly", SkipIfLocal(async () => {
 *     // Test that only runs on standard EVM
 *     expect(gasEstimate).to.be.lte(10000n);
 * }));
 * ```
 */
export const SkipIfLocal = (testFn: () => void | Promise<void>) => {
    if (isReviveNetwork()) {
        return function(this: Mocha.Context) {
            this.skip();
        };
    }
    return testFn;
};

/**
 * @deprecated Use SkipIfLocal instead
 */
export const skipOnRevive = SkipIfLocal;

/**
 * Skip test on standard Hardhat network
 * Use this for Revive-specific tests
 */
export const skipOnHardhat = (testFn: () => void | Promise<void>) => {
    if (isHardhatNetwork()) {
        return function(this: Mocha.Context) {
            this.skip();
        };
    }
    return testFn;
};

/**
 * Run test only on Substrate Revive network
 * Alias for skipOnHardhat for better readability
 */
export const onlyOnRevive = skipOnHardhat;

/**
 * Run test only on standard Hardhat network
 * Alias for skipOnRevive for better readability
 */
export const onlyOnHardhat = skipOnRevive;

/**
 * Get network-specific gas multiplier
 * Revive typically requires ~1.6x more gas than standard EVM
 *
 * @returns multiplier for gas estimates
 */
export const getGasMultiplier = (): number => {
    return isReviveNetwork() ? 1.6 : 1.0;
};

/**
 * Adjust gas limit for current network
 *
 * @param baseGas - Base gas limit for standard EVM
 * @returns Adjusted gas limit for current network
 *
 * @example
 * ```typescript
 * const gasLimit = adjustGasForNetwork(10000n);
 * expect(estimate).to.be.lte(gasLimit);
 * ```
 */
export const adjustGasForNetwork = (baseGas: bigint): bigint => {
    const multiplier = getGasMultiplier();
    return BigInt(Math.ceil(Number(baseGas) * multiplier));
};

/**
 * Get network display name for logging
 */
export const getNetworkName = (): string => {
    if (isReviveNetwork()) return "Substrate Revive";
    if (isHardhatNetwork()) return "Hardhat";
    return hre.network.name;
};
