from fastapi import FastAPI, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
import subprocess
import json
import os

import models, schemas
from database import engine, get_db
import ipfs

# Create DB tables (in production use Alembic migrations)
models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="ZK Audit Marketplace API")

# --- Authentication (Mock Wallet Based) ---

@app.post("/auth/login", response_model=schemas.UserResponse)
def login_or_register(user: schemas.UserCreate, db: Session = Depends(get_db)):
    db_user = db.query(models.User).filter(models.User.wallet_address == user.wallet_address).first()
    if not db_user:
        db_user = models.User(wallet_address=user.wallet_address, role=user.role)
        db.add(db_user)
        db.commit()
        db.refresh(db_user)
    return db_user

# --- Services (Marketplace) ---

@app.post("/services/", response_model=schemas.ServiceResponse)
def create_service(service: schemas.ServiceCreate, auditor_id: int, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.id == auditor_id).first()
    if not user or user.role != models.UserRole.auditor:
        raise HTTPException(status_code=403, detail="Only auditors can create services")
    
    db_service = models.Service(**service.model_dump(), auditor_id=auditor_id)
    db.add(db_service)
    db.commit()
    db.refresh(db_service)
    return db_service

@app.get("/services/", response_model=List[schemas.ServiceResponse])
def list_services(db: Session = Depends(get_db)):
    return db.query(models.Service).all()

# --- Audit Requests ---

@app.post("/requests/", response_model=schemas.AuditRequestResponse)
def request_audit(req: schemas.AuditRequestCreate, company_id: int, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.id == company_id).first()
    if not user or user.role != models.UserRole.company:
        raise HTTPException(status_code=403, detail="Only companies can request audits")
    
    service = db.query(models.Service).filter(models.Service.id == req.service_id).first()
    if not service:
        raise HTTPException(status_code=404, detail="Service not found")

    db_request = models.Request(company_id=company_id, service_id=req.service_id)
    db.add(db_request)
    db.commit()
    db.refresh(db_request)
    
    # Normally we'd wait for on-chain escrow event before proceeding
    return db_request

# --- ZK Proof Generation & Verification ---

ZK_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "zk"))

@app.post("/zk/generate", response_model=schemas.ZKProofResponse)
def generate_proof(data: schemas.ZKProofRequest):
    """
    Generates the ZK proof. In a true zero-knowledge setup, this should be 
    done client-side so the server never sees the private assets/liabilities.
    This endpoint is provided for demonstration/backend-generation purposes.
    """
    if data.assets < data.liabilities:
        raise HTTPException(status_code=400, detail="Insolvent: Assets must be >= Liabilities")

    # Create input.json
    input_data = {
        "request_id": data.request_id,
        "assets": data.assets,
        "liabilities": data.liabilities
    }
    
    input_path = os.path.join(ZK_DIR, "input.json")
    with open(input_path, "w") as f:
        json.dump(input_data, f)
        
    try:
        # Generate Witness
        subprocess.run(
            ["node", "solvency_js/generate_witness.js", "solvency_js/solvency.wasm", "input.json", "witness.wtns"],
            cwd=ZK_DIR, check=True, capture_output=True
        )
        
        # Generate Proof
        subprocess.run(
            ["npx", "snarkjs", "groth16", "prove", "solvency_0001.zkey", "witness.wtns", "proof.json", "public.json"],
            cwd=ZK_DIR, check=True, capture_output=True
        )
        
        with open(os.path.join(ZK_DIR, "proof.json")) as pf:
            proof = json.load(pf)
        with open(os.path.join(ZK_DIR, "public.json")) as pubf:
            public_signals = json.load(pubf)
            
        return {"proof": proof, "public_signals": public_signals}
        
    except subprocess.CalledProcessError as e:
        raise HTTPException(status_code=500, detail=f"ZK Proof generation failed: {e.stderr.decode()}")

@app.post("/zk/verify")
def verify_proof(data: schemas.ZKVerifyRequest, db: Session = Depends(get_db)):
    """
    Verifies the generated proof locally using snarkjs verify command.
    """
    try:
        with open(os.path.join(ZK_DIR, "temp_proof.json"), "w") as f:
            json.dump(data.proof, f)
        with open(os.path.join(ZK_DIR, "temp_public.json"), "w") as f:
            json.dump(data.public_signals, f)
            
        res = subprocess.run(
            ["npx", "snarkjs", "groth16", "verify", "verification_key.json", "temp_public.json", "temp_proof.json"],
            cwd=ZK_DIR, capture_output=True, text=True
        )
        
        if "OK" in res.stdout:
            return {"status": "Verified", "valid": True}
        else:
            return {"status": "Failed Verification", "valid": False, "detail": res.stdout}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# --- IPFS Storage ---

@app.post("/ipfs/upload_proof")
def upload_proof_to_ipfs_endpoint(data: schemas.ProofSubmit, db: Session = Depends(get_db)):
    """
    Simulates receiving a generated proof JSON, uploading it to IPFS, and saving the CID in the database.
    In a real scenario, the proof data itself would be sent, not just the hash. 
    For demonstration, we assume `data.proof_hash` contains stringified proof JSON.
    """
    # 1. Parse the proof (assuming data.proof_hash was actually a JSON string for this demo)
    try:
        proof_dict = json.loads(data.proof_hash) if "{" in data.proof_hash else {"proof_string": data.proof_hash}
    except json.JSONDecodeError:
        proof_dict = {"proof_string": data.proof_hash}
        
    # 2. Upload to IPFS
    try:
        cid = ipfs.upload_proof_to_ipfs(proof_dict, metadata_name=f"proof_req_{data.request_id}.json")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"IPFS Upload Failed: {str(e)}")

    # 3. Store the CID in the database
    db_proof = models.Proof(
        request_id=data.request_id,
        proof_hash=cid,
        verification_status=models.ProofStatus.unverified
    )
    db.add(db_proof)
    db.commit()
    db.refresh(db_proof)
    
    return {"message": "Proof uploaded successfully to IPFS", "cid": cid, "proof_id": db_proof.id}

@app.get("/ipfs/proof/{cid}")
def retrieve_proof_from_ipfs_endpoint(cid: str):
    """
    Retrieves the proof JSON directly from IPFS via gateway.
    """
    try:
        proof_data = ipfs.retrieve_proof_from_ipfs(cid)
        return {"cid": cid, "data": proof_data}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to retrieve from IPFS: {str(e)}")

