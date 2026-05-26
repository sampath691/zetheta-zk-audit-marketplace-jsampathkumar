// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "./IVerifier.sol";

/**
 * @title AuditMarketplace
 * @dev Manages auditor services, company requests, escrow payments, and ZK-proof verification.
 */
contract AuditMarketplace is ReentrancyGuard {
    IVerifier public verifier;

    // Reputation System: Points awarded for successful audits
    mapping(address => uint256) public auditorReputation;
    mapping(address => uint256) public companyReputation;

    enum RequestStatus { Pending, Accepted, Completed, Rejected }

    struct Service {
        uint256 id;
        address auditor;
        uint256 price;
        string descriptionCID; // IPFS CID for service details
        bool active;
    }

    struct Request {
        uint256 id;
        address company;
        uint256 serviceId;
        uint256 price;
        RequestStatus status;
    }

    uint256 public serviceCounter;
    uint256 public requestCounter;

    mapping(uint256 => Service) public services;
    mapping(uint256 => Request) public requests;

    // Events
    event ServiceListed(uint256 indexed serviceId, address indexed auditor, uint256 price);
    event AuditRequested(uint256 indexed requestId, uint256 indexed serviceId, address indexed company, uint256 price);
    event AuditAccepted(uint256 indexed requestId, address indexed auditor);
    event AuditCompleted(uint256 indexed requestId, address indexed company, address indexed auditor, bool proofVerified);
    event EscrowRefunded(uint256 indexed requestId, address indexed company);

    /**
     * @param _verifierAddress The address of the SnarkJS generated Verifier contract
     */
    constructor(address _verifierAddress) {
        require(_verifierAddress != address(0), "Invalid verifier address");
        verifier = IVerifier(_verifierAddress);
    }

    // --- Marketplace ---

    /**
     * @dev Allows an Auditor to list an audit service.
     */
    function listService(uint256 _price, string calldata _descriptionCID) external {
        require(_price > 0, "Price must be greater than 0");
        serviceCounter++;
        services[serviceCounter] = Service({
            id: serviceCounter,
            auditor: msg.sender,
            price: _price,
            descriptionCID: _descriptionCID,
            active: true
        });
        emit ServiceListed(serviceCounter, msg.sender, _price);
    }

    // --- Escrow & Requests ---

    /**
     * @dev Company requests an audit, locking the exact price amount in escrow.
     */
    function requestAudit(uint256 _serviceId) external payable nonReentrant {
        Service storage service = services[_serviceId];
        require(service.active, "Service not active");
        require(msg.value == service.price, "Incorrect payment amount");

        requestCounter++;
        requests[requestCounter] = Request({
            id: requestCounter,
            company: msg.sender,
            serviceId: _serviceId,
            price: msg.value,
            status: RequestStatus.Pending
        });

        emit AuditRequested(requestCounter, _serviceId, msg.sender, msg.value);
    }

    /**
     * @dev Auditor accepts the pending audit request.
     */
    function acceptAudit(uint256 _requestId) external {
        Request storage req = requests[_requestId];
        Service storage service = services[req.serviceId];

        require(req.status == RequestStatus.Pending, "Request not pending");
        require(msg.sender == service.auditor, "Only the auditor can accept");

        req.status = RequestStatus.Accepted;
        emit AuditAccepted(_requestId, msg.sender);
    }

    // --- ZK Verification & Payout ---

    /**
     * @dev Submits the ZK proof of solvency. If valid, completes the audit and releases funds.
     * The `_pubSignals[0]` must match the `_requestId` to prevent replay attacks.
     */
    function submitProofAndComplete(
        uint256 _requestId,
        uint[2] calldata _pA,
        uint[2][2] calldata _pB,
        uint[2] calldata _pC,
        uint[1] calldata _pubSignals
    ) external nonReentrant {
        Request storage req = requests[_requestId];
        Service storage service = services[req.serviceId];

        require(req.status == RequestStatus.Accepted, "Audit not accepted yet");
        // Verify that the proof was generated specifically for this request ID
        require(_pubSignals[0] == _requestId, "Proof is not bound to this request");

        // Verify the zero-knowledge proof against the deployed Verifier contract
        bool isValid = verifier.verifyProof(_pA, _pB, _pC, _pubSignals);
        require(isValid, "ZK Proof Verification Failed");

        // Mark as completed to prevent reentrancy or duplicate payouts
        req.status = RequestStatus.Completed;

        // Update Reputation System
        auditorReputation[service.auditor] += 10;
        companyReputation[req.company] += 10;

        // Release funds to Auditor from Escrow
        (bool success, ) = payable(service.auditor).call{value: req.price}("");
        require(success, "Transfer failed");

        emit AuditCompleted(_requestId, req.company, service.auditor, true);
    }

    /**
     * @dev Cancels an audit and refunds the company if it's still pending.
     */
    function refundAudit(uint256 _requestId) external nonReentrant {
        Request storage req = requests[_requestId];
        Service storage service = services[req.serviceId];

        require(req.status == RequestStatus.Pending, "Cannot refund accepted/completed requests");
        require(msg.sender == req.company || msg.sender == service.auditor, "Not authorized");

        req.status = RequestStatus.Rejected;

        // Refund the company
        (bool success, ) = payable(req.company).call{value: req.price}("");
        require(success, "Refund failed");

        emit EscrowRefunded(_requestId, req.company);
    }
}
