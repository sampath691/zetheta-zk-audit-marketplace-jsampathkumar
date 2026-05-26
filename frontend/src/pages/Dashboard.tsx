import React, { useState } from 'react';
import { FileKey, Activity, ShieldAlert, CheckCircle, Zap, Wallet, Lock, Clock, Server } from 'lucide-react';

const Dashboard: React.FC = () => {
  const [generating, setGenerating] = useState(false);
  const [assets, setAssets] = useState('');
  const [liabilities, setLiabilities] = useState('');
  const handleGenerateProof = async (e: React.FormEvent) => {
    e.preventDefault();
    setGenerating(true);
    try {
      const response = await fetch('http://127.0.0.1:8000/zk/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          request_id: 1024,
          assets: parseInt(assets),
          liabilities: parseInt(liabilities)
        })
      });
      
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.detail || 'Failed to generate proof');
      }

      const proofBlob = new Blob([JSON.stringify(data.proof, null, 2)], { type: 'application/json' });
      const proofUrl = URL.createObjectURL(proofBlob);
      const proofLink = document.createElement('a');
      proofLink.href = proofUrl;
      proofLink.download = 'proof.json';
      proofLink.click();

      const publicBlob = new Blob([JSON.stringify(data.public_signals, null, 2)], { type: 'application/json' });
      const publicUrl = URL.createObjectURL(publicBlob);
      const publicLink = document.createElement('a');
      publicLink.href = publicUrl;
      publicLink.download = 'public.json';
      publicLink.click();

      alert('ZK Proof generated successfully! Downloaded to your local machine.');
    } catch (err: any) {
      alert(err.message);
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 120px)', overflow: 'hidden' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem' }}>
        <h1>Auditor Dashboard</h1>
        <Zap color="var(--primary)" size={36} className="pulse-btn" style={{ filter: 'drop-shadow(0 0 10px var(--primary-glow))' }} />
      </div>
      <p className="subtitle delay-1" style={{ marginBottom: '1.5rem', flexShrink: 0 }}>Manage active audits, verify cryptographic proofs, and secure the financial ecosystem with zero-knowledge technology.</p>

      {/* Stats Row */}
      <div className="grid delay-1" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', marginBottom: '1.5rem', gap: '1rem', flexShrink: 0 }}>
        <div className="glass glass-card" style={{ padding: '1rem 1.25rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ background: 'rgba(99, 102, 241, 0.1)', padding: '1rem', borderRadius: '16px', border: '1px solid rgba(99, 102, 241, 0.2)' }}>
            <Wallet color="var(--primary)" size={28} style={{ filter: 'drop-shadow(0 0 8px var(--primary-glow))' }} />
          </div>
          <div>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '0.25rem', fontWeight: 500 }}>Total Value Secured</p>
            <h2 style={{ fontSize: '1.8rem', margin: 0, textShadow: '0 0 10px rgba(255,255,255,0.1)' }}>$24.5M</h2>
          </div>
        </div>
        <div className="glass glass-card" style={{ padding: '1rem 1.25rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ background: 'rgba(16, 185, 129, 0.1)', padding: '1rem', borderRadius: '16px', border: '1px solid rgba(16, 185, 129, 0.2)' }}>
            <Lock color="var(--success)" size={28} style={{ filter: 'drop-shadow(0 0 8px var(--success-glow))' }} />
          </div>
          <div>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '0.25rem', fontWeight: 500 }}>Verified Proofs</p>
            <h2 style={{ fontSize: '1.8rem', margin: 0, textShadow: '0 0 10px rgba(255,255,255,0.1)' }}>1,432</h2>
          </div>
        </div>
        <div className="glass glass-card" style={{ padding: '1rem 1.25rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ background: 'rgba(245, 158, 11, 0.1)', padding: '1rem', borderRadius: '16px', border: '1px solid rgba(245, 158, 11, 0.2)' }}>
            <Clock color="var(--warning)" size={28} style={{ filter: 'drop-shadow(0 0 8px rgba(245, 158, 11, 0.4))' }} />
          </div>
          <div>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '0.25rem', fontWeight: 500 }}>Pending Audits</p>
            <h2 style={{ fontSize: '1.8rem', margin: 0, textShadow: '0 0 10px rgba(255,255,255,0.1)' }}>3</h2>
          </div>
        </div>
        <div className="glass glass-card" style={{ padding: '1rem 1.25rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ background: 'rgba(236, 72, 153, 0.1)', padding: '1rem', borderRadius: '16px', border: '1px solid rgba(236, 72, 153, 0.2)' }}>
            <Server color="var(--secondary)" size={28} style={{ filter: 'drop-shadow(0 0 8px var(--secondary-glow))' }} />
          </div>
          <div>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '0.25rem', fontWeight: 500 }}>Network Status</p>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <div style={{ width: 12, height: 12, borderRadius: '50%', background: 'var(--success)', boxShadow: '0 0 12px var(--success)' }} className="pulse-btn"></div>
              <h3 style={{ fontSize: '1.2rem', margin: 0, color: 'var(--success)' }}>Online</h3>
            </div>
          </div>
        </div>
      </div>

      <div className="grid" style={{ gridTemplateColumns: '1.5fr 1fr', gap: '1.5rem', flex: 1, minHeight: 0 }}>
        {/* Generate Proof */}
        <div className="glass glass-card animate-fade-in delay-2" style={{ display: 'flex', flexDirection: 'column', padding: '1.5rem', overflowY: 'auto' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem', flexShrink: 0 }}>
            <div style={{ background: 'var(--secondary-glow)', padding: '0.75rem', borderRadius: '16px', boxShadow: 'inset 0 0 20px rgba(236, 72, 153, 0.3)', border: '1px solid rgba(236, 72, 153, 0.5)' }}>
              <FileKey color="var(--secondary)" size={32} />
            </div>
            <div>
              <h2 style={{ margin: 0, fontSize: '1.8rem' }}>Generate ZK Proof Locally</h2>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', margin: '0.25rem 0 0 0' }}>Client-side WebAssembly SNARK generation</p>
            </div>
          </div>
          
          <form onSubmit={handleGenerateProof} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', flex: 1 }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
                <Wallet size={18} color="var(--primary-light)" /> Total Assets (Wei)
              </label>
              <input type="text" pattern="[0-9]*" inputMode="numeric" className="form-input" placeholder="e.g. 50000000000000000000" style={{ fontSize: '1.1rem', padding: '1.25rem' }} required value={assets} onChange={(e) => setAssets(e.target.value)} />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
                <Lock size={18} color="var(--secondary)" /> Total Liabilities (Wei)
              </label>
              <input type="text" pattern="[0-9]*" inputMode="numeric" className="form-input" placeholder="e.g. 20000000000000000000" style={{ fontSize: '1.1rem', padding: '1.25rem' }} required value={liabilities} onChange={(e) => setLiabilities(e.target.value)} />
            </div>
            
            <div style={{ marginTop: 'auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'rgba(0,0,0,0.3)', padding: '1.25rem', borderRadius: '16px', border: '1px solid var(--border-glass)', boxShadow: 'inset 0 4px 20px rgba(0,0,0,0.2)', flexShrink: 0 }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <CheckCircle color="var(--success)" size={18} />
                  <span style={{ color: 'var(--text-main)', fontWeight: 600 }}>Military-grade encryption</span>
                </div>
                <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                  Data never leaves your browser. 100% private.
                </span>
              </div>
              <button type="submit" className={`btn btn-primary ${!generating && 'pulse-btn'}`} disabled={generating} style={{ padding: '1rem 2rem', fontSize: '1.1rem', borderRadius: '12px' }}>
                {generating ? (
                  <>
                    <span className="status-ring" style={{ marginRight: '0.75rem', width: '20px', height: '20px', borderTopColor: 'transparent', borderRightColor: 'white', borderBottomColor: 'white', borderLeftColor: 'white' }}></span>
                    Generating SNARK...
                  </>
                ) : (
                  'Generate Cryptographic Proof'
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Right Side Column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', height: '100%', minHeight: 0 }}>
          {/* Active Requests */}
          <div className="glass glass-card animate-fade-in delay-3" style={{ padding: '1.5rem', flexShrink: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <Activity color="var(--primary-light)" size={24} />
                <h3 style={{ margin: 0, fontSize: '1.3rem' }}>Active Audit</h3>
              </div>
              <span className="badge badge-pending pulse-btn">Awaiting Proof</span>
            </div>
            
            <div style={{ background: 'linear-gradient(145deg, rgba(20, 25, 35, 0.8) 0%, rgba(10, 15, 20, 0.9) 100%)', padding: '1.25rem', borderRadius: '16px', border: '1px solid var(--border-glass)', boxShadow: '0 10px 30px rgba(0,0,0,0.3)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem', borderBottom: '1px dashed rgba(255,255,255,0.1)', paddingBottom: '1rem' }}>
                <span style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>Request ID</span>
                <span style={{ fontFamily: 'monospace', color: 'var(--primary-light)', fontSize: '1.15rem', letterSpacing: '1px' }}>#1024-ZK</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
                <span style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>Type</span>
                <span style={{ fontWeight: 600, color: 'var(--text-main)', fontSize: '1.05rem' }}>Full Solvency Check</span>
              </div>
              
              <div style={{ background: 'rgba(245, 158, 11, 0.1)', padding: '1rem', borderRadius: '12px', border: '1px solid rgba(245, 158, 11, 0.3)', boxShadow: 'inset 0 0 20px rgba(245, 158, 11, 0.05)' }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem', color: 'var(--warning)' }}>
                  <ShieldAlert size={22} style={{ flexShrink: 0, marginTop: '2px' }} />
                  <span style={{ fontSize: '0.95rem', lineHeight: '1.6' }}><strong>Action Required:</strong> Generate and submit your zero-knowledge proof to proceed with the audit.</span>
                </div>
              </div>
            </div>
          </div>

          {/* Recent Activity Mini-List */}
          <div className="glass glass-card animate-fade-in delay-3" style={{ padding: '1.5rem', flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
            <h3 style={{ margin: '0 0 1.25rem 0', display: 'flex', alignItems: 'center', gap: '0.75rem', fontSize: '1.3rem', flexShrink: 0 }}>
              <Clock size={22} color="var(--text-muted)" /> Recent Activity
            </h3>
            <div className="custom-scrollbar" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', overflowY: 'auto', flex: 1, paddingRight: '0.5rem' }}>
              {[
                { action: 'Proof verified for 0x7a...4b', time: '2 hours ago', status: 'success' },
                { action: 'Solvency audit requested', time: '5 hours ago', status: 'info' },
                { action: 'Smart contract upgraded', time: '1 day ago', status: 'info' }
              ].map((item, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem', borderRadius: '12px', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', transition: 'all 0.3s ease' }} onMouseOver={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,0.05)'; e.currentTarget.style.transform = 'translateY(-2px)'; }} onMouseOut={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,0.02)'; e.currentTarget.style.transform = 'translateY(0)'; }}>
                  <div style={{ width: 10, height: 10, borderRadius: '50%', background: item.status === 'success' ? 'var(--success)' : 'var(--primary)', boxShadow: `0 0 10px ${item.status === 'success' ? 'var(--success)' : 'var(--primary)'}` }}></div>
                  <div style={{ flex: 1 }}>
                    <p style={{ margin: 0, fontSize: '0.95rem', fontWeight: 500, color: 'var(--text-main)' }}>{item.action}</p>
                    <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '4px' }}>{item.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

