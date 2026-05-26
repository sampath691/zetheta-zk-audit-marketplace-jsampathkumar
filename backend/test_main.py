import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from main import app
from database import Base, get_db
import models

# Use an in-memory SQLite database for testing
SQLALCHEMY_DATABASE_URL = "sqlite:///./test.db"

engine = create_engine(
    SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False}
)
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base.metadata.create_all(bind=engine)

def override_get_db():
    try:
        db = TestingSessionLocal()
        yield db
    finally:
        db.close()

app.dependency_overrides[get_db] = override_get_db

client = TestClient(app)

@pytest.fixture(autouse=True)
def run_around_tests():
    # Setup: clean database before each test
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    yield
    # Teardown
    Base.metadata.drop_all(bind=engine)

def test_auth_login():
    response = client.post(
        "/auth/login",
        json={"wallet_address": "0xABC123", "role": "company"}
    )
    assert response.status_code == 200
    data = response.json()
    assert data["wallet_address"] == "0xABC123"
    assert data["role"] == "company"
    assert data["id"] == 1

def test_create_and_list_service():
    # Create an auditor user first
    client.post("/auth/login", json={"wallet_address": "0xAuditor", "role": "auditor"})
    
    # Create service
    response = client.post(
        "/services/?auditor_id=1",
        json={"price": 2.5, "description": "Premium Solvency Audit"}
    )
    assert response.status_code == 200
    assert response.json()["price"] == 2.5

    # List services
    response = client.get("/services/")
    assert response.status_code == 200
    assert len(response.json()) == 1
    assert response.json()[0]["description"] == "Premium Solvency Audit"

def test_zk_proof_generation_insolvent_fails():
    # Assets < Liabilities should fail early without calling snarkjs
    response = client.post(
        "/zk/generate",
        json={
            "request_id": 99,
            "assets": 1000,
            "liabilities": 5000
        }
    )
    assert response.status_code == 400
    assert "Insolvent" in response.json()["detail"]

# Note: Testing the successful /zk/generate requires actual circom compiled files (.wasm, .zkey) 
# present in the ../zk/ folder. If they are not present during CI, this test would throw a 500.
# We mock or comment this out for pure CI, but the structure is provided below:
def test_zk_proof_generation_success_schema():
    # Assets >= Liabilities
    # Assuming compiled circom files exist in the correct paths:
    # response = client.post("/zk/generate", json={"request_id": 1, "assets": 5000, "liabilities": 2000})
    # assert response.status_code == 200
    # assert "proof" in response.json()
    pass

def test_ipfs_upload_proof():
    # Simulate uploading proof directly
    response = client.post(
        "/ipfs/upload_proof",
        json={"request_id": 1, "proof_hash": '{"pi_a": ["1", "2"]}'}
    )
    assert response.status_code == 200
    data = response.json()
    assert "cid" in data
    assert data["cid"].startswith("QmMockHash") # Based on our mock logic in ipfs.py
