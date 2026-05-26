from sqlalchemy import Column, Integer, String, Enum, Numeric, ForeignKey, DateTime
from sqlalchemy.sql import func
from database import Base
import enum

class UserRole(str, enum.Enum):
    company = "company"
    auditor = "auditor"
    verifier = "verifier"

class RequestStatus(str, enum.Enum):
    pending = "pending"
    accepted = "accepted"
    completed = "completed"
    rejected = "rejected"

class ProofStatus(str, enum.Enum):
    unverified = "unverified"
    verified = "verified"
    failed = "failed"

class TransactionStatus(str, enum.Enum):
    escrowed = "escrowed"
    released = "released"
    refunded = "refunded"

class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    wallet_address = Column(String(42), unique=True, index=True, nullable=False)
    role = Column(Enum(UserRole), nullable=False)
    reputation = Column(Integer, default=0)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

class Service(Base):
    __tablename__ = "services"
    id = Column(Integer, primary_key=True, index=True)
    auditor_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    price = Column(Numeric(18, 8), nullable=False)
    description = Column(String, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

class Request(Base):
    __tablename__ = "requests"
    id = Column(Integer, primary_key=True, index=True)
    company_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    service_id = Column(Integer, ForeignKey("services.id", ondelete="CASCADE"), nullable=False)
    status = Column(Enum(RequestStatus), default=RequestStatus.pending)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

class Proof(Base):
    __tablename__ = "proofs"
    id = Column(Integer, primary_key=True, index=True)
    request_id = Column(Integer, ForeignKey("requests.id", ondelete="CASCADE"), nullable=False)
    proof_hash = Column(String(255), unique=True, nullable=False)
    verification_status = Column(Enum(ProofStatus), default=ProofStatus.unverified)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

class Transaction(Base):
    __tablename__ = "transactions"
    id = Column(Integer, primary_key=True, index=True)
    request_id = Column(Integer, ForeignKey("requests.id", ondelete="CASCADE"), nullable=False)
    amount = Column(Numeric(18, 8), nullable=False)
    status = Column(Enum(TransactionStatus), default=TransactionStatus.escrowed)
    tx_hash = Column(String(66), unique=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
