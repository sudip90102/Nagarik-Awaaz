import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut, Camera, CheckCircle, XCircle, Download } from 'lucide-react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';

export default function StaffDashboard() {
  const [reports, setReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeReport, setActiveReport] = useState<any | null>(null);
  const [resolutionPhoto, setResolutionPhoto] = useState<File | null>(null);
  
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const token = localStorage.getItem('staffToken');
  const userStr = localStorage.getItem('staffUser');
  const user = userStr ? JSON.parse(userStr) : null;

  useEffect(() => {
    if (!token) {
      navigate('/staff');
      return;
    }
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      const res = await fetch('http://localhost:3000/api/reports/ward', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.status === 401 || res.status === 403) {
        handleLogout();
        return;
      }
      const data = await res.json();
      if (res.ok && Array.isArray(data)) {
        setReports(data);
      } else {
        console.error('Failed to fetch reports:', data.error || 'Unknown error');
        setReports([]);
      }
    } catch (err) {
      console.error(err);
      setReports([]);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('staffToken');
    localStorage.removeItem('staffUser');
    navigate('/staff');
  };

  const updateStatus = async (id: string, status: string, reason?: string) => {
    try {
      await fetch(`http://localhost:3000/api/reports/${id}/status`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status, rejection_reason: reason })
      });
      fetchReports();
      setActiveReport(null);
    } catch (err) {
      console.error(err);
      alert('Failed to update status');
    }
  };

  const handleResolve = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resolutionPhoto || !activeReport) return;

    const formData = new FormData();
    formData.append('resolution_photo', resolutionPhoto);

    try {
      await fetch(`http://localhost:3000/api/reports/${activeReport.id}/resolve`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData
      });
      setResolutionPhoto(null);
      setActiveReport(null);
      fetchReports();
    } catch (err) {
      console.error(err);
      alert('Failed to resolve report');
    }
  };

  const exportCSV = () => {
    const headers = ['ID', 'Category', 'Description', 'Status', 'Reported At', 'Phone'];
    const rows = reports.map(r => [
      r.id,
      `"${r.category_name}"`,
      `"${(r.description || '').replace(/"/g, '""')}"`,
      r.status,
      new Date(r.created_at).toISOString(),
      r.reporter_phone
    ]);
    const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ward_${user?.ward_id}_reports.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const stats = reports.reduce((acc, report) => {
    acc[report.status] = (acc[report.status] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);
  const chartData = Object.entries(stats).map(([name, value]) => ({ name, value }));
  const COLORS = { received: '#eab308', in_progress: '#3b82f6', resolved: '#22c55e', rejected: '#ef4444' };

  if (loading) return <div style={{ padding: '2rem', textAlign: 'center' }}>Loading...</div>;

  return (
    <div style={{ padding: '1rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <div>
          <h2 style={{ margin: 0 }}>Ward {user?.ward_id} Dashboard</h2>
          <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Welcome, {user?.name}</div>
        </div>
        <button onClick={handleLogout} className="btn btn-outline" style={{ width: 'auto', padding: '0.5rem' }}>
          <LogOut size={20} />
        </button>
      </div>

      {reports.length > 0 && (
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginBottom: '2rem' }}>
          <div style={{ flex: '1 1 300px', backgroundColor: '#f9fafb', padding: '1.5rem', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
            <h3 style={{ margin: '0 0 1rem 0', fontSize: '1.1rem' }}>Reports by Status</h3>
            <div style={{ height: '200px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={chartData} innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[entry.name as keyof typeof COLORS] || '#8884d8'} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div style={{ flex: '1 1 200px', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ backgroundColor: '#f9fafb', padding: '1.5rem', borderRadius: '12px', border: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', flex: 1 }}>
              <h2 style={{ fontSize: '2.5rem', margin: 0, color: 'var(--primary)' }}>{reports.length}</h2>
              <span style={{ color: 'var(--text-muted)' }}>Total Reports</span>
            </div>
            <button onClick={exportCSV} className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', padding: '1rem' }}>
              <Download size={20} /> Export CSV Data
            </button>
          </div>
        </div>
      )}

      {reports.length === 0 ? (
        <p style={{ color: 'var(--text-muted)' }}>No reports assigned to this ward.</p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {reports.map(report => (
            <div key={report.id} className="report-list-item" style={{ flexDirection: 'column' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <h3 style={{ margin: 0, fontSize: '1.1rem' }}>{report.category_name}</h3>
                <span className={`status-badge status-${report.status}`}>{report.status.replace('_', ' ')}</span>
              </div>
              <p style={{ margin: '0.5rem 0', fontSize: '0.875rem' }}>
                <strong>Reported:</strong> {new Date(report.created_at).toLocaleString()} <br />
                <strong>Phone:</strong> {report.reporter_phone} <br />
                {report.description && <span><strong>Desc:</strong> {report.description}</span>}
              </p>

              {activeReport?.id === report.id ? (
                <div style={{ marginTop: '1rem', borderTop: '1px solid var(--border-color)', paddingTop: '1rem' }}>
                  {/* Action Menu */}
                  <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
                    <button className="btn btn-outline" onClick={() => updateStatus(report.id, 'in_progress')}>
                      Acknowledge
                    </button>
                    <button className="btn btn-outline" style={{ color: 'var(--danger)', borderColor: 'var(--danger)' }} onClick={() => {
                      const reason = prompt('Reason for rejection:');
                      if (reason) updateStatus(report.id, 'rejected', reason);
                    }}>
                      Reject
                    </button>
                  </div>

                  <form onSubmit={handleResolve}>
                    <label className="form-label">Upload Resolution Proof</label>
                    <div 
                      className="photo-upload-area" 
                      style={{ padding: '1rem' }}
                      onClick={() => fileInputRef.current?.click()}
                    >
                      {resolutionPhoto ? (
                        <div style={{ color: 'var(--success)' }}><CheckCircle /> Photo selected</div>
                      ) : (
                        <div><Camera size={24} /> Tap to attach photo</div>
                      )}
                      <input 
                        type="file" 
                        accept="image/*"
                        capture="environment"
                        ref={fileInputRef}
                        style={{ display: 'none' }}
                        onChange={(e) => setResolutionPhoto(e.target.files?.[0] || null)}
                      />
                    </div>
                    <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
                      <button type="submit" className="btn btn-primary" disabled={!resolutionPhoto}>Mark Resolved</button>
                      <button type="button" className="btn btn-outline" onClick={() => { setActiveReport(null); setResolutionPhoto(null); }}>Cancel</button>
                    </div>
                  </form>
                </div>
              ) : (
                <button 
                  className="btn btn-outline" 
                  style={{ marginTop: '0.5rem' }}
                  onClick={() => setActiveReport(report)}
                  disabled={report.status === 'resolved' || report.status === 'rejected'}
                >
                  Manage Issue
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
