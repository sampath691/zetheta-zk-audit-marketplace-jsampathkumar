-- Enums for constrained column values
CREATE TYPE user_role AS ENUM ('company', 'auditor', 'verifier');
CREATE TYPE request_status AS ENUM ('pending', 'accepted', 'completed', 'rejected');
CREATE TYPE proof_status AS ENUM ('unverified', 'verified', 'failed');
CREATE TYPE transaction_status AS ENUM ('escrowed', 'released', 'refunded');

-- Users Table
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    wallet_address VARCHAR(42) UNIQUE NOT NULL,
    role user_role NOT NULL,
    reputation INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Services Table (Marketplace listings by Auditors)
CREATE TABLE services (
    id SERIAL PRIMARY KEY,
    auditor_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    price NUMERIC(18, 8) NOT NULL, -- To handle crypto amounts
    description TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Requests Table (Companies requesting a specific service)
CREATE TABLE requests (
    id SERIAL PRIMARY KEY,
    company_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    service_id INTEGER NOT NULL REFERENCES services(id) ON DELETE CASCADE,
    status request_status DEFAULT 'pending',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Proofs Table (Zero Knowledge Proofs submitted for a request)
CREATE TABLE proofs (
    id SERIAL PRIMARY KEY,
    request_id INTEGER NOT NULL REFERENCES requests(id) ON DELETE CASCADE,
    proof_hash VARCHAR(255) NOT NULL UNIQUE, -- IPFS hash or proof identifier
    verification_status proof_status DEFAULT 'unverified',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Transactions Table (Payment details related to a request)
CREATE TABLE transactions (
    id SERIAL PRIMARY KEY,
    request_id INTEGER NOT NULL REFERENCES requests(id) ON DELETE CASCADE,
    amount NUMERIC(18, 8) NOT NULL,
    status transaction_status DEFAULT 'escrowed',
    tx_hash VARCHAR(66) UNIQUE, -- Blockchain transaction hash
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for performance
CREATE INDEX idx_users_wallet ON users(wallet_address);
CREATE INDEX idx_services_auditor ON services(auditor_id);
CREATE INDEX idx_requests_company ON requests(company_id);
CREATE INDEX idx_requests_service ON requests(service_id);
CREATE INDEX idx_proofs_request ON proofs(request_id);
CREATE INDEX idx_transactions_request ON transactions(request_id);
