// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "./IVerifier.sol";

contract MockVerifier is IVerifier {
    // Simulates a successful ZK-SNARK verification for testing the Marketplace escrow
    function verifyProof(
        uint[2] calldata,
        uint[2][2] calldata,
        uint[2] calldata,
        uint[1] calldata
    ) external pure override returns (bool) {
        return true;
    }
}
