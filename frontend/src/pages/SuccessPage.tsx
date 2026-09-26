import React from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle } from 'lucide-react';

export default function SuccessPage() {
  const navigate = useNavigate();

  return (
    <div style={{ textAlign: 'center', padding: '2rem 1rem' }}>
      <CheckCircle size={64} color="var(--success)" style={{ margin: '0 auto 1.5rem' }} />
      <h2 style={{ color: 'var(--success)' }}>Report Submitted!</h2>
      <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>
        Thank you for reporting this issue. It has been routed to your local ward office. You will receive an SMS when the status changes.
      </p>
      <button 
        className="btn btn-primary"
        onClick={() => navigate('/')}
      >
        Submit Another Report
      </button>
      <div style={{ marginTop: '1rem' }}>
        <button 
          className="btn btn-outline"
          onClick={() => navigate('/status')}
        >
          View Status Board
        </button>
      </div>
    </div>
  );
}
