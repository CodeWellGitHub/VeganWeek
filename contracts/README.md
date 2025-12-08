# VeganChallenge Contracts

VeganWeek 素食挑战智能合约，使用 FHEVM 全同态加密技术保护用户隐私。

## 安装

```bash
npm install
```

## 编译

```bash
npm run compile
```

## 测试

```bash
# 本地测试（需要 FHEVM Hardhat 节点）
npm run test

# Sepolia 测试网测试
npm run test:sepolia
```

## 部署

```bash
# 部署到本地节点
npx hardhat deploy --network localhost

# 部署到 Sepolia
npx hardhat deploy --network sepolia
```

## 合约说明

- `VeganChallenge.sol`: 主要的挑战合约，使用 FHEVM 加密存储用户完成天数


