# VeganWeek - 素食挑战加密记录 DApp

基于 FHEVM 全同态加密技术的素食挑战 DApp。

## 项目结构

```
action/
├── contracts/     # 智能合约（Hardhat + FHEVM）
└── frontend/      # 前端应用（React + Vite + FHEVM SDK）
```

## 快速开始

### 1. 启动 Hardhat 节点（FHEVM）

在 `contracts` 目录下：

```bash
cd contracts
npx hardhat node --verbose
```

这会启动一个支持 FHEVM 的本地 Hardhat 节点（端口 8545）。

### 2. 部署合约

在另一个终端，同样在 `contracts` 目录下：

```bash
npx hardhat deploy --network localhost
```

### 3. 生成 ABI

在 `frontend` 目录下：

```bash
cd ../frontend
npm run genabi
```

这会从部署信息中生成合约 ABI 和地址映射。

### 4. 启动前端

```bash
npm run dev:mock
```

前端会在 `http://localhost:3000` 启动。

## 技术栈

### 合约层
- Hardhat
- @fhevm/solidity ^0.9.1
- @fhevm/hardhat-plugin ^0.3.0-1
- @fhevm/mock-utils 0.3.0-3

### 前端层
- React + Vite
- Tailwind CSS
- @zama-fhe/relayer-sdk 0.3.0-5
- @fhevm/mock-utils 0.3.0-1
- ethers.js ^6.15.0

## 注意事项

1. **本地运行**：使用 `dev:mock` 模式，需要先启动 Hardhat 节点
2. **测试网运行**：使用 `dev` 模式，需要配置 Sepolia 网络
3. **依赖版本**：确保使用正确的 FHEVM 版本，避免依赖冲突

## 当前状态

✅ 合约代码已完成
✅ 前端基础结构已完成
✅ FHEVM 集成代码已完成
⚠️ 需要解决依赖冲突问题后运行

## 下一步

1. 解决合约编译的依赖问题
2. 完成 useVeganChallenge Hook
3. 实现完整的 UI 组件
4. 测试加密解密流程


