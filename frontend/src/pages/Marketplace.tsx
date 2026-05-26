import React, { useState } from 'react';
import { useWeb3 } from '../context/Web3Context';
import { ShieldCheck, Star, Clock, Lock } from 'lucide-react';

const MOCK_SERVICES = [
  { id: 1, auditor: '0x1234...ABCD', price: '0.5 ETH', desc: 'Full Smart Contract Audit & Solvency Check', rep: 120, time: '3-5 Days' },
  { id: 2, auditor: '0x5678...EF01', price: '0.2 ETH', desc: 'Basic Zero-Knowledge Proof Solvency Attestation', rep: 85, time: '1-2 Days' },
];

const Marketplace: React.FC = () => {
  const { account } = useWeb3();
  const [requesting, setRequesting] = useState<number | null>(null);

  const handleRequest = (id: number) => {
    setRequesting(id);
    setTimeout(() => {
      alert('Audit requested successfully! Escrow locked.');
      setRequesting(null);
    }, 1500);
  };

  return (
    <div className="animate-fade-in">
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
        <h1>Audit Marketplace</h1>
        <ShieldCheck color="var(--primary)" size={32} style={{ filter: 'drop-shadow(0 0 10px var(--primary-glow))' }} />
      </div>
      <p className="subtitle delay-1">Browse verified world-class auditors and request a zero-knowledge solvency audit with secure escrow.</p>

      <div className="grid">
        {MOCK_SERVICES.map((svc, index) => (
          <div key={svc.id} className={`glass glass-card animate-fade-in delay-${index + 2}`}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
              <span className="badge badge-success">Verified Auditor</span>
              <div style={{ textAlign: 'right' }}>
                <span style={{ color: 'var(--primary-light)', fontWeight: 700, fontSize: '1.25rem' }}>{svc.price}</span>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem', marginTop: '0.25rem' }}>Fixed Price</p>
              </div>
            </div>
            
            <h3 style={{ marginBottom: '1rem', fontSize: '1.1rem', lineHeight: '1.4' }}>{svc.desc}</h3>
            
            <div style={{ background: 'rgba(0,0,0,0.2)', padding: '1rem', borderRadius: '12px', border: '1px solid var(--border-glass)', marginBottom: '1.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <ShieldCheck size={16} color="var(--accent)" />
                  <span style={{ fontFamily: 'monospace' }}>{svc.auditor}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: 'var(--warning)' }}>
                  <Star size={14} fill="var(--warning)" />
                  <span style={{ fontWeight: 600 }}>{svc.rep}</span>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                <Clock size={14} />
                <span>Est. Delivery: {svc.time}</span>
              </div>
            </div>

            <button 
              className={`btn btn-primary ${requesting !== svc.id && 'pulse-btn'}`} 
              style={{ width: '100%', justifyContent: 'center' }}
              onClick={() => handleRequest(svc.id)}
              disabled={requesting === svc.id || !account}
            >
              {requesting === svc.id ? (
                <>
                  <span className="status-ring" style={{ marginRight: '0.5rem', width: '16px', height: '16px' }}></span>
                  Locking Escrow...
                </>
              ) : (
                <>
                  <Lock size={16} />
                  Request Audit & Lock Escrow
                </>
              )}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Marketplace;
