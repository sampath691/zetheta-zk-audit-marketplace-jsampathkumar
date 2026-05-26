import requests
import json
import os

# For a production app, use environment variables:
# PINATA_API_KEY = os.getenv("PINATA_API_KEY")
# PINATA_SECRET_API_KEY = os.getenv("PINATA_SECRET_API_KEY")

# For demonstration, we'll configure these as placeholders
PINATA_API_KEY = "YOUR_PINATA_API_KEY"
PINATA_SECRET_API_KEY = "YOUR_PINATA_SECRET_API_KEY"

PINATA_PIN_JSON_URL = "https://api.pinata.cloud/pinning/pinJSONToIPFS"
IPFS_GATEWAY_URL = "https://gateway.pinata.cloud/ipfs/"

def upload_proof_to_ipfs(proof_data: dict, metadata_name: str = "zk_proof.json") -> str:
    """
    Uploads a JSON dictionary (the ZK proof) to IPFS via Pinata.
    Returns the IPFS CID (hash).
    """
    headers = {
        "Content-Type": "application/json",
        "pinata_api_key": PINATA_API_KEY,
        "pinata_secret_api_key": PINATA_SECRET_API_KEY
    }
    
    payload = {
        "pinataOptions": {
            "cidVersion": 1
        },
        "pinataMetadata": {
            "name": metadata_name
        },
        "pinataContent": proof_data
    }
    
    # If API keys are not set, return a mock CID for local testing purposes
    if PINATA_API_KEY == "YOUR_PINATA_API_KEY":
        print("WARNING: Using mock IPFS CID. Please set actual Pinata API keys.")
        import hashlib
        return "QmMockHash" + hashlib.sha256(json.dumps(proof_data).encode()).hexdigest()[:30]

    response = requests.post(PINATA_PIN_JSON_URL, headers=headers, json=payload)
    response.raise_for_status()
    
    # Pinata returns 'IpfsHash'
    return response.json()["IpfsHash"]

def retrieve_proof_from_ipfs(cid: str) -> dict:
    """
    Retrieves the proof JSON from an IPFS gateway using its CID.
    """
    # If it's our mock hash, handle gracefully for testing
    if cid.startswith("QmMockHash"):
        return {"mock": True, "message": "This is a mock retrieval since API keys were not set"}
        
    url = f"{IPFS_GATEWAY_URL}{cid}"
    response = requests.get(url)
    response.raise_for_status()
    
    return response.json()
