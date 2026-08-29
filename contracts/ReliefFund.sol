// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * ReliefFund — automated disaster relief disbursal.
 *
 * Funds leave the treasury only when a verified risk assessment
 * meets HIGH or SEVERE. Every payout is an immutable on-chain event.
 */
contract ReliefFund {
    address public oracle;
    address public treasury;
    uint256 public highThreshold;    // 50
    uint256 public severeThreshold;  // 75
    uint256 public totalDisbursed;
    uint256 public payoutCount;

    struct Disbursal {
        bytes32 assessmentId;
        string region;
        string hazard;
        uint256 riskScore;
        string riskCategory;
        uint256 amount;
        uint256 timestamp;
        address beneficiary;
    }

    mapping(bytes32 => Disbursal) public disbursals;
    mapping(bytes32 => bool) public spentAssessments;

    event Funded(uint256 amount, uint256 newBalance);
    event Disbursed(
        bytes32 indexed assessmentId,
        string region,
        string hazard,
        uint256 riskScore,
        string riskCategory,
        uint256 amount,
        address beneficiary
    );
    event Rejected(bytes32 indexed assessmentId, string reason);

    modifier onlyOracle() {
        require(msg.sender == oracle, "not oracle");
        _;
    }

    constructor(uint256 _high, uint256 _severe) payable {
        oracle = msg.sender;
        treasury = msg.sender;
        highThreshold = _high;
        severeThreshold = _severe;
    }

    receive() external payable {
        emit Funded(msg.value, address(this).balance);
    }

    function allocateAmount(uint256 riskScore, string memory category, uint256 multiplierBps)
        public
        view
        returns (uint256)
    {
        uint256 bal = address(this).balance;
        if (keccak256(bytes(category)) == keccak256("SEVERE") || riskScore >= severeThreshold) {
            return (bal * 18 * riskScore * multiplierBps) / (100 * 100 * 10000);
        }
        if (keccak256(bytes(category)) == keccak256("HIGH") || riskScore >= highThreshold) {
            return (bal * 8 * riskScore * multiplierBps) / (100 * 100 * 10000);
        }
        return 0;
    }

    function executeDisbursal(
        bytes32 assessmentId,
        string calldata region,
        string calldata hazard,
        uint256 riskScore,
        string calldata category,
        address payable beneficiary,
        uint256 multiplierBps
    ) external onlyOracle {
        require(!spentAssessments[assessmentId], "already disbursed");
        require(beneficiary != address(0), "bad beneficiary");

        uint256 amount = allocateAmount(riskScore, category, multiplierBps);
        if (amount == 0) {
            emit Rejected(assessmentId, "risk below HIGH threshold");
            return;
        }
        require(address(this).balance >= amount, "treasury empty");

        spentAssessments[assessmentId] = true;
        totalDisbursed += amount;
        payoutCount += 1;
        disbursals[assessmentId] = Disbursal({
            assessmentId: assessmentId,
            region: region,
            hazard: hazard,
            riskScore: riskScore,
            riskCategory: category,
            amount: amount,
            timestamp: block.timestamp,
            beneficiary: beneficiary
        });

        (bool ok, ) = beneficiary.call{value: amount}("");
        require(ok, "transfer failed");
        emit Disbursed(assessmentId, region, hazard, riskScore, category, amount, beneficiary);
    }
}
