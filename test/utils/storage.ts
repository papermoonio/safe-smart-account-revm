import { HardhatRuntimeEnvironment } from "hardhat/types";
import fs from "fs";

type StateVariable = {
    name: string;
    slot: string;
    offset: number;
    type: string;
};

export const EXPECTED_SAFE_STORAGE_LAYOUT: StateVariable[] = [
    { name: "singleton", slot: "0", offset: 0, type: "t_address" },
    {
        name: "modules",
        slot: "1",
        offset: 0,
        type: "t_mapping(t_address,t_address)",
    },
    {
        name: "owners",
        slot: "2",
        offset: 0,
        type: "t_mapping(t_address,t_address)",
    },
    { name: "ownerCount", slot: "3", offset: 0, type: "t_uint256" },
    { name: "threshold", slot: "4", offset: 0, type: "t_uint256" },
    { name: "nonce", slot: "5", offset: 0, type: "t_uint256" },
    {
        name: "_deprecatedDomainSeparator",
        slot: "6",
        offset: 0,
        type: "t_bytes32",
    },
    {
        name: "signedMessages",
        slot: "7",
        offset: 0,
        type: "t_mapping(t_bytes32,t_uint256)",
    },
    {
        name: "approvedHashes",
        slot: "8",
        offset: 0,
        type: "t_mapping(t_address,t_mapping(t_bytes32,t_uint256))",
    },
];

export const getContractStorageLayout = async (hre: HardhatRuntimeEnvironment, smartContractName: string) => {
    const { sourceName, contractName } = await hre.artifacts.readArtifact(smartContractName);

    const stateVariables: StateVariable[] = [];

    for (const artifactPath of await hre.artifacts.getBuildInfoPaths()) {
        const artifact = fs.readFileSync(artifactPath);
        const artifactJsonABI = JSON.parse(artifact.toString());

        const artifactIncludesStorageLayout = artifactJsonABI?.output?.contracts?.[sourceName]?.[contractName]?.storageLayout;
        if (!artifactIncludesStorageLayout) {
            continue;
        }

        const contractStateVariablesFromArtifact = artifactJsonABI.output.contracts[sourceName][contractName].storageLayout.storage;
        for (const stateVariable of contractStateVariablesFromArtifact) {
            stateVariables.push({
                name: stateVariable.label,
                slot: stateVariable.slot,
                offset: stateVariable.offset,
                type: stateVariable.type,
            });
        }

        // The same contract can be present in multiple artifacts; thus we break if we already got
        // storage layout once
        break;
    }

    return stateVariables;
};

/**
 * ==========================================
 * Storage Value Format Helpers
 * ==========================================
 *
 * 用于处理不同 EVM 实现的 getStorage() 返回格式差异:
 * - hardhat EVM: 空槽返回 '0x0000...000' (32字节零值)
 * - revm: 空槽返回 '0x' (空字符串)
 */

import { expect } from "chai";

/**
 * 规范化存储值格式
 * 将 '0x' 转换为 '0x0000...000',其他值保持不变
 */
export function normalizeStorageValue(value: string): string {
    // 如果是空值 '0x',转换为 32 字节零值
    if (value === "0x" || value === "0x0") {
        return "0x" + "0".repeat(64);
    }

    // 如果长度不足 66 (0x + 64个字符),补零
    if (value.length < 66) {
        const hexPart = value.slice(2); // 移除 '0x'
        return "0x" + hexPart.padStart(64, "0");
    }

    return value;
}

/**
 * 检查存储值是否为空 (零值)
 * 兼容 '0x' 和 '0x0000...000' 两种格式
 */
export function isEmptyStorage(value: string): boolean {
    const normalized = normalizeStorageValue(value);
    const zeroValue = "0x" + "0".repeat(64);
    return normalized === zeroValue;
}

/**
 * 断言存储值为空
 */
export function expectEmptyStorage(value: string, message?: string) {
    const msg = message || `Expected storage to be empty, but got: ${value}`;
    expect(isEmptyStorage(value), msg).to.be.true;
}

/**
 * 断言存储值相等
 * 自动处理格式差异
 */
export function expectStorageEqual(actual: string, expected: string, message?: string) {
    const normalizedActual = normalizeStorageValue(actual);
    const normalizedExpected = normalizeStorageValue(expected);

    const msg =
        message ||
        `Expected storage values to be equal:\n  actual: ${normalizedActual}\n  expected: ${normalizedExpected}`;

    expect(normalizedActual, msg).to.equal(normalizedExpected);
}
