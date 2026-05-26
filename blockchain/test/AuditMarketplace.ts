import { expect } from "chai";
import { ethers } from "hardhat";

describe("AuditMarketplace", function () {
  let marketplace: any;
  let verifier: any;
  let owner: any;
  let auditor: any;
  let company: any;

  beforeEach(async function () {
    [owner, auditor, company] = await ethers.getSigners();

    // Deploy Mock Verifier
    const MockVerifier = await ethers.getContractFactory("MockVerifier");
    verifier = await MockVerifier.deploy();

    // Deploy Marketplace
    const Marketplace = await ethers.getContractFactory("AuditMarketplace");
    marketplace = await Marketplace.deploy(await verifier.getAddress());
  });

  it("Should list a service successfully", async function () {
    await marketplace.connect(auditor).listService(ethers.parseEther("1"), "ipfs://CID");
    const service = await marketplace.services(1);
    expect(service.auditor).to.equal(auditor.address);
    expect(service.price).to.equal(ethers.parseEther("1"));
    expect(service.active).to.be.true;
  });

  it("Should allow a company to request an audit and lock escrow", async function () {
    await marketplace.connect(auditor).listService(ethers.parseEther("1"), "ipfs://CID");
    
    // Request audit with correct escrow amount
    await expect(
      marketplace.connect(company).requestAudit(1, { value: ethers.parseEther("1") })
    ).to.emit(marketplace, "AuditRequested")
     .withArgs(1, 1, company.address, ethers.parseEther("1"));

    const req = await marketplace.requests(1);
    expect(req.price).to.equal(ethers.parseEther("1"));
    expect(req.status).to.equal(0); // Pending
  });

  it("Should complete audit, release escrow, and update reputation upon valid ZK proof", async function () {
    await marketplace.connect(auditor).listService(ethers.parseEther("1"), "ipfs://CID");
    await marketplace.connect(company).requestAudit(1, { value: ethers.parseEther("1") });
    await marketplace.connect(auditor).acceptAudit(1);

    // Dummy proof data for MockVerifier
    const pA = [0, 0];
    const pB = [[0, 0], [0, 0]];
    const pC = [0, 0];
    const pubSignals = [1]; // Must match request ID (1)

    const auditorBalanceBefore = await ethers.provider.getBalance(auditor.address);

    // Submit Proof
    await marketplace.connect(company).submitProofAndComplete(1, pA, pB, pC, pubSignals);

    const req = await marketplace.requests(1);
    expect(req.status).to.equal(2); // Completed

    // Check Reputation
    expect(await marketplace.auditorReputation(auditor.address)).to.equal(10);
    expect(await marketplace.companyReputation(company.address)).to.equal(10);

    // Check Escrow Release
    const auditorBalanceAfter = await ethers.provider.getBalance(auditor.address);
    expect(auditorBalanceAfter).to.be.greaterThan(auditorBalanceBefore);
  });

  it("Should revert if ZK proof public signal does not match request ID", async function () {
    await marketplace.connect(auditor).listService(ethers.parseEther("1"), "ipfs://CID");
    await marketplace.connect(company).requestAudit(1, { value: ethers.parseEther("1") });
    await marketplace.connect(auditor).acceptAudit(1);

    // Provide WRONG public signal (e.g., 999 instead of 1)
    const pubSignals = [999];

    await expect(
      marketplace.connect(company).submitProofAndComplete(1, [0,0], [[0,0],[0,0]], [0,0], pubSignals)
    ).to.be.revertedWith("Proof is not bound to this request");
  });
});
