const hre = require('hardhat');

async function main() {
  const ReliefFund = await hre.ethers.getContractFactory('ReliefFund');
  const high = 50;
  const severe = 75;
  console.log('Deploying ReliefFund with thresholds', high, severe);
  const rf = await ReliefFund.deploy(high, severe, { value: hre.ethers.parseEther('10') });
  await rf.waitForDeployment();
  console.log('Deployed at', rf.target);
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
