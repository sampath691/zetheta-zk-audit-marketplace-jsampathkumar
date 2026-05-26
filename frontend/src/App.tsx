import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Web3Provider } from './context/Web3Context';
import Navbar from './components/Navbar';
import Dashboard from './pages/Dashboard';
import Marketplace from './pages/Marketplace';
import ProofVerification from './pages/ProofVerification';

const App: React.FC = () => {
  return (
    <Web3Provider>
      <Router>
        <div className="app-container">
          <Navbar />
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/marketplace" element={<Marketplace />} />
            <Route path="/verify" element={<ProofVerification />} />
          </Routes>
        </div>
      </Router>
    </Web3Provider>
  );
};

export default App;
