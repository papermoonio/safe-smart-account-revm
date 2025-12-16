import hre from "hardhat";

/**
 * Universal fixture wrapper that works on both hardhat and local networks
 *
 * - On hardhat network: uses deployments.createFixture() with snapshot support
 * - On local network: manually deploys contracts once, setup functions run each time
 */

// Global deployment flag stored in global scope to share across test files
declare global {
    var __FIXTURE_DEPLOYED__: boolean | undefined;
}

export function createUniversalFixture<T>(
    setupFunction: (args: { deployments: any; getNamedAccounts: any; ethers: any }) => Promise<T>
): () => Promise<T> {
    const networkName = hre.network.name;

    // For hardhat network: use native createFixture with snapshot support
    if (networkName === "hardhat") {
        return hre.deployments.createFixture(setupFunction);
    }

    // For local network: manual deployment without snapshot
    return async () => {
        // Deploy contracts only once globally
        if (!global.__FIXTURE_DEPLOYED__) {
            console.log(`🔧 Deploying contracts to ${networkName} network (one-time setup)...`);
            await hre.deployments.fixture();
            global.__FIXTURE_DEPLOYED__ = true;
            console.log(`✅ Deployment complete`);
        }

        // Run setup function every time (creates new Safe instances, etc.)
        // This ensures each test gets fresh state even though contracts are deployed once
        const result = await setupFunction({
            deployments: hre.deployments,
            getNamedAccounts: hre.getNamedAccounts,
            ethers: hre.ethers,
        });

        return result;
    };
}

/**
 * Clear deployment flag (useful for testing)
 */
export function clearFixtureCache() {
    global.__FIXTURE_DEPLOYED__ = false;
}
