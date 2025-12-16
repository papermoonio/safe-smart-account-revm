const hre = require("hardhat");

/**
 * Fund test accounts on local network
 * This script sends native tokens to test accounts for testing purposes
 */
async function main() {
    const { ethers } = hre;
    const signers = await ethers.getSigners();
    const [deployer] = signers;

    console.log("Funding accounts on network:", hre.network.name);
    console.log("Deployer address:", deployer.address);
    console.log("Deployer balance:", ethers.formatEther(await ethers.provider.getBalance(deployer.address)));

    // Get test accounts to fund
    const accountsToFund = [
        // Add test account addresses here
        // Example: "0x1234567890123456789012345678901234567890"
    ];

    const fundAmount = ethers.parseEther("10.0"); // 10 tokens per account

    for (const account of accountsToFund) {
        console.log(`\nFunding ${account}...`);
        try {
            const tx = await deployer.sendTransaction({
                to: account,
                value: fundAmount,
            });
            await tx.wait();
            const balance = await ethers.provider.getBalance(account);
            console.log(`✅ Funded. New balance: ${ethers.formatEther(balance)}`);
        } catch (error) {
            console.error(`❌ Failed to fund ${account}:`, error.message);
        }
    }

    console.log("\n✅ Funding complete");
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });
