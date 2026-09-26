import React from 'react';
import { BrowserRouter, Routes, Route, Link, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { Home, FileText, CheckCircle } from 'lucide-react';
import HomePage from './pages/HomePage';
import ReportForm from './pages/ReportForm';
import StatusBoard from './pages/StatusBoard';
import SuccessPage from './pages/SuccessPage';
import StaffLogin from './pages/StaffLogin';
import StaffDashboard from './pages/StaffDashboard';
import { UserCheck } from 'lucide-react';

function Footer() {
  return (
    <footer style={{ backgroundColor: 'var(--bg-color)', borderTop: '1px solid var(--border-color)', padding: '4rem 2rem 2rem', marginTop: 'auto' }}>
      <div className="container" style={{ display: 'flex', flexWrap: 'wrap', gap: '4rem', padding: '0', margin: '0 auto' }}>
        <div style={{ flex: '1 1 300px' }}>
          <div className="header-logo" style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700, fontSize: '1.25rem', color: 'var(--text-main)' }}>
            <div className="header-logo-icon" style={{ background: 'var(--primary)', color: 'white', width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '8px' }}>🏛️</div>
            Nagarik Awaaz
          </div>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', maxWidth: '300px', lineHeight: '1.6' }}>
            Bharatpur's civic complaint app, empowering citizens to report local issues, find lost documents, and hold authorities accountable.
          </p>
        </div>
        <div style={{ flex: '1 1 150px' }}>
          <h4 style={{ fontFamily: 'var(--font-sans)', fontSize: '1rem', marginBottom: '1.5rem', color: 'var(--text-main)' }}>Product</h4>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <li><a href="#" style={{ color: 'var(--text-muted)', textDecoration: 'none', fontSize: '0.9rem' }}>Features</a></li>
            <li><a href="/#how-it-works" style={{ color: 'var(--text-muted)', textDecoration: 'none', fontSize: '0.9rem' }}>How It Works</a></li>
            <li><Link to="/status" style={{ color: 'var(--text-muted)', textDecoration: 'none', fontSize: '0.9rem' }}>Status Board</Link></li>
          </ul>
        </div>
        <div style={{ flex: '1 1 150px' }}>
          <h4 style={{ fontFamily: 'var(--font-sans)', fontSize: '1rem', marginBottom: '1.5rem', color: 'var(--text-main)' }}>Resources</h4>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <li><a href="#" style={{ color: 'var(--text-muted)', textDecoration: 'none', fontSize: '0.9rem' }}>All Features</a></li>
            <li><a href="#" style={{ color: 'var(--text-muted)', textDecoration: 'none', fontSize: '0.9rem' }}>Guides</a></li>
            <li><a href="#" style={{ color: 'var(--text-muted)', textDecoration: 'none', fontSize: '0.9rem' }}>FAQ</a></li>
          </ul>
        </div>
        <div style={{ flex: '1 1 150px' }}>
          <h4 style={{ fontFamily: 'var(--font-sans)', fontSize: '1rem', marginBottom: '1.5rem', color: 'var(--text-main)' }}>Company</h4>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <li><a href="#" style={{ color: 'var(--text-muted)', textDecoration: 'none', fontSize: '0.9rem' }}>About</a></li>
            <li><a href="#" style={{ color: 'var(--text-muted)', textDecoration: 'none', fontSize: '0.9rem' }}>Contact</a></li>
            <li><a href="#" style={{ color: 'var(--text-muted)', textDecoration: 'none', fontSize: '0.9rem' }}>Privacy Policy</a></li>
          </ul>
        </div>
      </div>
      <div className="container" style={{ borderTop: '1px solid var(--border-color)', marginTop: '4rem', padding: '2rem 0 0', display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
        <div>© 2026 Nagarik Awaaz. All rights reserved.</div>
        <div>नेपाली</div>
      </div>
    </footer>
  );
}

function BottomNav() {
  const location = useLocation();

  return (
    <nav className="bottom-nav">
      <Link to="/" className={`nav-item ${location.pathname === '/' ? 'active' : ''}`}>
        <Home size={24} />
        <span>Report</span>
      </Link>
      <Link to="/status" className={`nav-item ${location.pathname === '/status' ? 'active' : ''}`}>
        <FileText size={24} />
        <span>Status Board</span>
      </Link>
      <Link to="/staff" className={`nav-item ${location.pathname.startsWith('/staff') ? 'active' : ''}`}>
        <UserCheck size={24} />
        <span>Staff Portal</span>
      </Link>
    </nav>
  );
}

function App() {
  return (
    <BrowserRouter>
      <div className="app-container">
        <Toaster position="bottom-center" toastOptions={{ style: { borderRadius: '12px', background: '#333', color: '#fff' } }} />
        <header>
          <div className="header-left">
            <Link to="/" className="header-logo">
              <div className="header-logo-icon">🏛️</div>
              Nagarik Awaaz
            </Link>
            <nav className="top-nav">
              <Link to="/status">Browse reports</Link>
              <a href="/#how-it-works">How It Works</a>
              <Link to="/staff">Staff Portal</Link>
            </nav>
          </div>
          <div>
            <Link to="/" className="btn btn-primary">Report an issue</Link>
          </div>
        </header>

        <main>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/report/:categoryId" element={<ReportForm />} />
            <Route path="/status" element={<StatusBoard />} />
            <Route path="/success" element={<SuccessPage />} />
            <Route path="/staff" element={<StaffLogin />} />
            <Route path="/staff/dashboard" element={<StaffDashboard />} />
          </Routes>
        </main>
        
        <Footer />
        <BottomNav />
      </div>
    </BrowserRouter>
  );
}

export default App;
