import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useWeb3 } from '../context/Web3Context';
import { Shield, Wallet } from 'lucide-react';

const Navbar: React.FC = () => {
  const { account, connect, isConnecting } = useWeb3();
  const location = useLocation();

  const shortenAddress = (addr: string) => `${addr.slice(0, 6)}...${addr.slice(-4)}`;

  return (
    <nav className="navbar">
      <div className="flex-center" style={{ gap: '0.75rem' }}>
        <div style={{ background: 'var(--primary-glow)', padding: '0.5rem', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Shield size={28} color="var(--text-main)" />
        </div>
        <Link to="/" style={{ textDecoration: 'none' }}>
          <h2 className="logo-text">ZK Audit</h2>
        </Link>
      </div>
      
      <div className="nav-links flex-center">
        <Link to="/" className={`nav-link ${location.pathname === '/' ? 'active' : ''}`}>Dashboard</Link>
        <Link to="/marketplace" className={`nav-link ${location.pathname === '/marketplace' ? 'active' : ''}`}>Marketplace</Link>
        <Link to="/verify" className={`nav-link ${location.pathname === '/verify' ? 'active' : ''}`}>Verify Proof</Link>
        
        <div style={{ width: '1px', height: '24px', background: 'var(--border-glass-light)', margin: '0 0.5rem' }}></div>

        {account ? (
          <button className="btn btn-secondary glass" style={{ padding: '0.5rem 1rem', fontSize: '0.9rem' }}>
            <Wallet size={16} color="var(--success)" />
            <span style={{ fontFamily: 'monospace', fontWeight: 600 }}>{shortenAddress(account)}</span>
          </button>
        ) : (
          <button className={`btn btn-primary ${!isConnecting && 'pulse-btn'}`} onClick={connect} disabled={isConnecting} style={{ padding: '0.6rem 1.25rem', fontSize: '0.9rem' }}>
            {isConnecting ? (
              <>
                <span className="status-ring" style={{ marginRight: '0.5rem', width: '14px', height: '14px' }}></span>
                Connecting...
              </>
            ) : (
              <>
                <Wallet size={16} />
                Connect Wallet
              </>
            )}
          </button>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
