# VeganWeek Frontend

基于 React + Vite + FHEVM 的素食挑战 DApp 前端应用。

## 功能特性

- 🌱 **Dashboard**: 查看挑战总览和进度
- 📅 **Daily Record**: 每日记录素食完成情况
- 📊 **Progress Tracking**: 可视化进度展示（带图表）
- 🏆 **Rewards**: 查看和领取 NFT 徽章
- 👥 **Community**: 社区排行榜

## 技术栈

- React 18
- Vite
- TypeScript
- Tailwind CSS
- React Router DOM
- Recharts（图表）
- Lucide React（图标）
- FHEVM SDK（加密解密）

## 运行模式

### 本地开发模式（Mock）

使用 `@fhevm/mock-utils` 与本地 Hardhat 节点交互：

```bash
npm run dev:mock
```

### 测试网模式（Sepolia）

使用 `@zama-fhe/relayer-sdk` 与 Sepolia 测试网交互：

```bash
npm run dev
```

## 使用说明

1. 连接 MetaMask 钱包
2. 切换到 Localhost 31337 网络（本地模式）
3. 开始挑战并选择天数
4. 每天记录素食进度
5. 解密查看完成天数
6. 完成挑战后领取 NFT

## 开发说明

- FHEVM 实例会根据 chainId 自动选择 Mock 或 Relayer SDK
- 所有敏感数据（完成天数）均加密存储
- 解密需要用户签名授权


