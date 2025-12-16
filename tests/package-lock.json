cat > contracts/KycRegistry.sol << 'EOF'
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.17;

contract KycRegistry {
    address public owner;
    mapping(address => bool) public verified;

    event Verified(address indexed user, bool status);

    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner");
        _;
    }

    constructor() {
        owner = msg.sender;
    }

    function setVerified(address user, bool status) external onlyOwner {
        verified[user] = status;
        emit Verified(user, status);
    }

    function isVerified(address user) external view returns (bool) {
        return verified[user];
    }
}
EOF