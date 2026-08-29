# Hardhat deployment

This folder provides a minimal Hardhat scaffold to compile and deploy `ReliefFund.sol` (which lives in `../contracts`).

Quick start:

```bash
cd smart_fund_allocation/hardhat
npm install
npx hardhat compile
# run a local node in one terminal:
npx hardhat node
# in another terminal deploy to the local node:
npm run deploy
```

The deploy script funds the contract with 10 ETH (for demo networks) and sets `high=50`, `severe=75`.
