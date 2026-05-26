# Zero Knowledge Proof Generation Guide

This guide outlines the steps to compile the solvency circuit, perform the trusted setup, and generate a zero-knowledge proof using `snarkjs`.

## Prerequisites
Ensure you are in the `zk` directory and have installed the dependencies:
```bash
cd zk
npm install
npm install -g circom
```

---

## Step 1: Compile the Circuit
Compile the circuit into WebAssembly and generate the R1CS (Rank-1 Constraint System) file.
```bash
circom circuits/solvency.circom --r1cs --wasm --sym
```
This generates a `solvency_js` directory containing `solvency.wasm` and `generate_witness.js`.

---

## Step 2: Trusted Setup (Groth16)
We use the Groth16 zk-SNARK protocol. It requires a phase 1 (Powers of Tau) and phase 2 (circuit-specific) trusted setup.

### Phase 1: Powers of Tau
```bash
npx snarkjs powersoftau new bn128 12 pot12_0000.ptau -v
npx snarkjs powersoftau contribute pot12_0000.ptau pot12_0001.ptau --name="First contribution" -v
npx snarkjs powersoftau prepare phase2 pot12_0001.ptau pot12_final.ptau -v
```

### Phase 2: Circuit-Specific Setup
Generate the `.zkey` file that contains the proving and verification keys.
```bash
npx snarkjs groth16 setup solvency.r1cs pot12_final.ptau solvency_0000.zkey
npx snarkjs zkey contribute solvency_0000.zkey solvency_0001.zkey --name="Second contribution" -v
npx snarkjs zkey export verificationkey solvency_0001.zkey verification_key.json
```

---

## Step 3: Witness Generation
Create an `input.json` file representing the private and public inputs for a specific audit request.
```json
{
    "request_id": 12345,
    "assets": 5000000,
    "liabilities": 2500000
}
```

Generate the witness (the executed trace of the circuit) using the generated WebAssembly.
```bash
node solvency_js/generate_witness.js solvency_js/solvency.wasm input.json witness.wtns
```

---

## Step 4: Proof Generation
Generate the actual zero-knowledge proof using the witness and the proving key (`.zkey`).
```bash
npx snarkjs groth16 prove solvency_0001.zkey witness.wtns proof.json public.json
```
- `proof.json`: The ZK proof.
- `public.json`: Contains the public inputs/outputs (in this case, just `request_id`).

---

## Step 5: Verification

### Off-chain Verification (Local)
You can test if the proof is valid locally:
```bash
npx snarkjs groth16 verify verification_key.json public.json proof.json
```
*Output should say `[INFO]  snarkJS: OK!`*

### On-chain Verification (Solidity)
To verify the proof on the Ethereum blockchain, generate a Solidity verifier contract:
```bash
npx snarkjs zkey export solidityverifier solvency_0001.zkey Verifier.sol
```
Copy `Verifier.sol` to your Hardhat `contracts/` directory.

### Generating Solidity Call Parameters
To call the `verifyProof` function on the smart contract, you need the parameters formatted correctly:
```bash
npx snarkjs generatecall
```
This outputs the `a`, `b`, `c`, and `Input` arrays to paste directly into your frontend or Hardhat test scripts.
