import React, { useState } from 'react';
import { UploadCloud, Shield, FileCheck, Check } from 'lucide-react';

const ProofVerification: React.FC = () => {
  const [verifying, setVerifying] = useState(false);
  const [result, setResult] = useState<boolean | null>(null);

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    setVerifying(true);
    setResult(null);
    
    // Simulate verification delay
    setTimeout(() => {
      setVerifying(false);
      setResult(true); // Simulate success
    }, 2500);
  };

  return (
    <div className="animate-fade-in">
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
        <h1>Verify ZK Proof</h1>
        <Shield color="var(--primary)" size={32} style={{ filter: 'drop-shadow(0 0 10px var(--primary-glow))' }} />
      </div>
      <p className="subtitle delay-1">Upload a generated proof and verification key to cryptographically verify solvency without revealing underlying data.</p>

      <div className="glass glass-card delay-2" style={{ maxWidth: '700px', margin: '0 auto' }}>
        <form onSubmit={handleVerify}>
          <div className="grid" style={{ gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '2rem' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" style={{ marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <FileCheck size={16} color="var(--primary-light)" />
                Proof JSON (proof.json)
              </label>
              <div className="drag-drop-zone" style={{ position: 'relative' }}>
                <input type="file" accept=".json" style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', opacity: 0, cursor: 'pointer' }} title="Upload proof.json" />
                <UploadCloud size={40} color="var(--text-muted)" />
                <span style={{ color: 'var(--text-muted)', fontSize: '0.95rem', textAlign: 'center' }}>
                  Click or drag<br/><strong style={{ color: 'var(--text-main)' }}>proof.json</strong> here
                </span>
              </div>
            </div>
            
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" style={{ marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <FileCheck size={16} color="var(--secondary)" />
                Public Signals (public.json)
              </label>
              <div className="drag-drop-zone" style={{ position: 'relative' }}>
                <input type="file" accept=".json" style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', opacity: 0, cursor: 'pointer' }} title="Upload public.json" />
                <UploadCloud size={40} color="var(--text-muted)" />
                <span style={{ color: 'var(--text-muted)', fontSize: '0.95rem', textAlign: 'center' }}>
                  Click or drag<br/><strong style={{ color: 'var(--text-main)' }}>public.json</strong> here
                </span>
              </div>
            </div>
          </div>

          <button type="submit" className={`btn btn-primary ${!verifying && result === null ? 'pulse-btn' : ''}`} style={{ width: '100%', padding: '1rem' }} disabled={verifying}>
            {verifying ? (
              <>
                <span className="status-ring" style={{ marginRight: '0.75rem', width: '20px', height: '20px' }}></span>
                Verifying Cryptographic Signatures...
              </>
            ) : (
              'Verify Zero-Knowledge Proof'
            )}
          </button>
        </form>

        {result !== null && (
          <div className="animate-fade-in" style={{ marginTop: '2rem', padding: '1.5rem', borderRadius: '16px', background: 'var(--success-glow)', border: '1px solid var(--success)', display: 'flex', alignItems: 'flex-start', gap: '1.25rem', boxShadow: '0 10px 30px rgba(16, 185, 129, 0.15)' }}>
            <div style={{ background: 'var(--success)', borderRadius: '50%', padding: '0.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Check color="#fff" size={24} />
            </div>
            <div>
              <h3 style={{ color: 'var(--success)', marginBottom: '0.5rem' }}>Proof Verified Successfully</h3>
              <p style={{ color: 'var(--text-main)', fontSize: '0.95rem', lineHeight: '1.5' }}>
                The mathematical proof confirms that <strong style={{ color: 'var(--success)' }}>Assets ≥ Liabilities</strong>. 
                <br />
                <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem', display: 'inline-block', marginTop: '0.5rem' }}>Cryptographic integrity intact. Zero knowledge revealed about the actual amounts.</span>
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProofVerification;
