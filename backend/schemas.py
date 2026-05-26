from pydantic import BaseModel, Field
from typing import Optional, List
from models import UserRole, RequestStatus, ProofStatus, TransactionStatus
from datetime import datetime

class UserBase(BaseModel):
    wallet_address: str
    role: UserRole

class UserCreate(UserBase):
    pass

class UserResponse(UserBase):
    id: int
    reputation: int
    created_at: datetime
    class Config:
        from_attributes = True

class ServiceBase(BaseModel):
    price: float
    description: str

class ServiceCreate(ServiceBase):
    pass

class ServiceResponse(ServiceBase):
    id: int
    auditor_id: int
    created_at: datetime
    class Config:
        from_attributes = True

class AuditRequestBase(BaseModel):
    service_id: int

class AuditRequestCreate(AuditRequestBase):
    pass

class AuditRequestResponse(AuditRequestBase):
    id: int
    company_id: int
    status: RequestStatus
    created_at: datetime
    class Config:
        from_attributes = True

class ZKProofRequest(BaseModel):
    request_id: int
    assets: int
    liabilities: int

class ZKProofResponse(BaseModel):
    proof: dict
    public_signals: List[str]

class ProofSubmit(BaseModel):
    request_id: int
    proof_hash: str

class ZKVerifyRequest(BaseModel):
    proof: dict
    public_signals: List[str]
