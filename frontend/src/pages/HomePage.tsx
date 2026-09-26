import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Trash2, AlertTriangle, Droplet, LightbulbOff, Dog, ShieldAlert, ArrowUpCircle, MessageSquare, MapPin, Share2 } from 'lucide-react';
import toast from 'react-hot-toast';

const CATEGORIES = [
  { id: '1', name: 'Garbage & waste', desc: 'Overflowing bins, illegal dumping, unmanaged waste in public areas.', icon: Trash2, img: 'https://images.unsplash.com/photo-1604187351574-c75ca79f5807?auto=format&fit=crop&w=200&q=80' },
  { id: '2', name: 'Broken roads & potholes', desc: 'Damaged roads, missing manhole covers, unsafe pedestrian paths.', icon: AlertTriangle, img: 'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&w=200&q=80' },
  { id: '3', name: 'Water supply problems', desc: 'Leaking pipes, contaminated water, irregular water supply in your ward.', icon: Droplet, img: 'https://images.unsplash.com/photo-1542013936693-884638332954?auto=format&fit=crop&w=200&q=80' },
  { id: '4', name: 'Street light issues', desc: 'Non-functional street lights, dark public areas, electrical hazards.', icon: LightbulbOff, img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c0/Paris%2C_Notre_Dame_--_2014_--_1479.jpg/500px-Paris%2C_Notre_Dame_--_2014_--_1479.jpg' },
  { id: '5', name: 'Drainage & sanitation', desc: 'Blocked drains, open sewage, flooding during monsoon season.', icon: Droplet, img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/81/Rynsztok.jpg/500px-Rynsztok.jpg' },
  { id: '6', name: 'Other public grievances', desc: 'Noise pollution, encroachment, unsafe construction, and more.', icon: ShieldAlert, img: 'https://images.unsplash.com/photo-1524661135-423995f22d0b?auto=format&fit=crop&w=200&q=80' },
];

export default function HomePage() {
  const navigate = useNavigate();
  const [recentReports, setRecentReports] = useState<any[]>([]);
  const [expandedComments, setExpandedComments] = useState<Record<number, any[] | null>>({});
  const [commentText, setCommentText] = useState<Record<number, string>>({});

  const handleUpvote = async (reportId: number) => {
    try {
      const res = await fetch(`http://localhost:3000/api/reports/${reportId}/upvote`, { method: 'POST' });
      if (res.ok) {
        const data = await res.json();
        setRecentReports(reports => reports.map(r => r.id === reportId ? { ...r, upvotes: data.upvotes } : r));
        toast.success('Upvoted successfully!');
      } else {
        toast.error('Failed to upvote');
      }
    } catch (e) {
      toast.error('Network error');
    }
  };

  const handleShare = async (report: any) => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Nagarik Awaaz: ${report.category_name}`,
          text: `Check out this civic issue: ${report.description}`,
          url: window.location.href,
        });
      } catch (error) {
        console.error('Error sharing:', error);
      }
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast.success('Link copied to clipboard!');
    }
  };

  const toggleComments = async (reportId: number) => {
    if (expandedComments[reportId] !== undefined) {
      const newExpanded = { ...expandedComments };
      delete newExpanded[reportId];
      setExpandedComments(newExpanded);
    } else {
      setExpandedComments({ ...expandedComments, [reportId]: null });
      try {
        const res = await fetch(`http://localhost:3000/api/reports/${reportId}/comments`);
        const data = await res.json();
        setExpandedComments(prev => ({ ...prev, [reportId]: data }));
      } catch (e) {
        setExpandedComments(prev => ({ ...prev, [reportId]: [] }));
      }
    }
  };

  const submitComment = async (reportId: number) => {
    const body = commentText[reportId];
    if (!body || !body.trim()) return;
    try {
      const res = await fetch(`http://localhost:3000/api/reports/${reportId}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ body })
      });
      if (res.ok) {
        const newComment = await res.json();
        setExpandedComments(prev => ({
          ...prev,
          [reportId]: [...(prev[reportId] || []), newComment]
        }));
        setCommentText(prev => ({ ...prev, [reportId]: '' }));
        setRecentReports(reports => reports.map(r => r.id === reportId ? { ...r, comments_count: (parseInt(r.comments_count) || 0) + 1 } : r));
        toast.success('Comment posted!');
      } else {
        toast.error('Failed to post comment');
      }
    } catch (e) {
      toast.error('Network error');
    }
  };

  useEffect(() => {
    // Fetch a few real reports for the feed section
    fetch('http://localhost:3000/api/reports/public')
      .then(r => r.json())
      .then(data => setRecentReports(data.slice(0, 3)))
      .catch(e => console.error(e));
  }, []);

  return (
    <div style={{ backgroundColor: 'var(--bg-color)', minHeight: '100vh' }}>
      
      {/* Hero Section */}
      <div className="container" style={{ paddingTop: '5rem', paddingBottom: '3rem' }}>
        <div className="hero-section">
          <div className="hero-content">
            <span className="pill-badge">Civic reporting, built for Bharatpur</span>
            <h1>Report local issues with your neighbors in <span>Bharatpur</span></h1>
            <p>Nagarik Awaaz is where people in your ward report garbage, broken roads, water problems and drainage, back each other up with upvotes, and follow every issue until it is fixed.</p>
            <div className="hero-buttons">
              <button className="btn btn-primary" style={{ padding: '0.8rem 1.5rem', borderRadius: '12px' }} onClick={() => window.scrollTo(0, document.body.scrollHeight)}>Browse Feed</button>
              <button className="btn btn-outline" style={{ padding: '0.8rem 1.5rem', borderRadius: '12px', background: 'white' }}>Get it on Google Play</button>
            </div>
          </div>
          <div style={{ position: 'relative', display: 'flex', justifyContent: 'center', padding: '2rem' }}>
            <div style={{ position: 'relative', width: '100%', maxWidth: '420px' }}>
              <img 
                src="https://upload.wikimedia.org/wikipedia/commons/thumb/8/8a/Gaindakot_and_Bharatpur_at_Narayani_River%2C_Nepal_2020_-1.jpg/960px-Gaindakot_and_Bharatpur_at_Narayani_River%2C_Nepal_2020_-1.jpg" 
                alt="Bharatpur City" 
                style={{ width: '100%', height: '420px', objectFit: 'cover', borderRadius: '24px', boxShadow: 'var(--shadow-lg)' }} 
              />
              
              {/* Floating feature badge 1 */}
              <div style={{ position: 'absolute', top: '30px', left: '-20px', background: 'white', padding: '1rem 1.25rem', borderRadius: '16px', boxShadow: 'var(--shadow-md)', display: 'flex', alignItems: 'center', gap: '1rem', border: '1px solid var(--border-color)' }}>
                <div style={{ background: 'var(--primary-light)', color: 'var(--primary)', padding: '0.75rem', borderRadius: '12px' }}>
                  <ShieldAlert size={24} />
                </div>
                <div>
                  <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-main)', lineHeight: '1.2' }}>Fast Action</div>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Direct to Ward Office</div>
                </div>
              </div>

              {/* Floating feature badge 2 */}
              <div style={{ position: 'absolute', bottom: '40px', right: '-20px', background: 'white', padding: '1rem 1.25rem', borderRadius: '16px', boxShadow: 'var(--shadow-md)', display: 'flex', alignItems: 'center', gap: '1rem', border: '1px solid var(--border-color)' }}>
                <div style={{ background: '#dcfce7', color: '#16a34a', padding: '0.75rem', borderRadius: '12px' }}>
                  <MapPin size={24} />
                </div>
                <div>
                  <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-main)', lineHeight: '1.2' }}>29 Wards</div>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Fully Connected</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Stats Section */}
        <div className="stats-grid">
          <div className="stat-card">
            <h3>250+</h3>
            <p>Downloads</p>
          </div>
          <div className="stat-card">
            <h3>55</h3>
            <p>Reports filed</p>
          </div>
          <div className="stat-card">
            <h3>5.0★</h3>
            <p>App Store rating</p>
          </div>
          <div className="stat-card">
            <h3>29</h3>
            <p>Wards supported</p>
          </div>
        </div>
      </div>

      {/* How It Works Section */}
      <div id="how-it-works" style={{ backgroundColor: '#fdf2f2', padding: '5rem 0' }}>
        <div className="container" style={{ padding: '0 2rem' }}>
          <div style={{ textAlign: 'center', maxWidth: '800px', margin: '0 auto', marginBottom: '4rem' }}>
            <h2 style={{ fontSize: '2.5rem', marginBottom: '1.5rem', color: 'var(--primary)' }}>Your Voice, Our Action</h2>
            <p style={{ fontSize: '1.25rem', color: 'var(--text-main)', fontStyle: 'italic', fontFamily: 'var(--font-serif)', lineHeight: '1.8' }}>
              "Because a city is not just made of roads and buildings; it is built on the voices of its people. Nagarik Awaaz ensures that no issue is too small, and no citizen is left unheard in our journey to build a stronger, safer Bharatpur."
            </p>
          </div>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '2rem', marginTop: '3rem' }}>
            <div className="stat-card" style={{ border: 'none', background: 'white' }}>
              <div style={{ background: 'var(--primary-light)', color: 'var(--primary)', width: '60px', height: '60px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', fontWeight: 'bold', margin: '0 auto 1.5rem' }}>1</div>
              <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem', fontFamily: 'var(--font-sans)', color: 'var(--text-main)' }}>Snap & Report</h3>
              <p style={{ color: 'var(--text-muted)' }}>See a broken pipe or unmanaged waste? Take a photo, add a brief description, and submit your report completely anonymously in seconds.</p>
            </div>
            <div className="stat-card" style={{ border: 'none', background: 'white' }}>
              <div style={{ background: 'var(--primary-light)', color: 'var(--primary)', width: '60px', height: '60px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', fontWeight: 'bold', margin: '0 auto 1.5rem' }}>2</div>
              <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem', fontFamily: 'var(--font-sans)', color: 'var(--text-main)' }}>Smart Routing</h3>
              <p style={{ color: 'var(--text-muted)' }}>Our intelligent system uses your GPS location to instantly alert the exact Ward Office responsible for your neighborhood.</p>
            </div>
            <div className="stat-card" style={{ border: 'none', background: 'white' }}>
              <div style={{ background: 'var(--primary-light)', color: 'var(--primary)', width: '60px', height: '60px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', fontWeight: 'bold', margin: '0 auto 1.5rem' }}>3</div>
              <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem', fontFamily: 'var(--font-sans)', color: 'var(--text-main)' }}>Action & Resolution</h3>
              <p style={{ color: 'var(--text-muted)' }}>City staff review, acknowledge, and fix the issue. You and your neighbors can track the progress on the public feed until it's resolved!</p>
            </div>
          </div>
        </div>
      </div>

      {/* Categories Section */}
      <div style={{ background: 'white', padding: '4rem 0' }}>
        <div className="container" style={{ padding: '0 2rem' }}>
          <div className="categories-section">
            <h2>What can you report on Nagarik Awaaz?</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem' }}>From garbage complaints to road problems, report any civic issue affecting your municipality in Nepal.</p>
            
            <div className="categories-grid">
              {CATEGORIES.map((category) => {
                const Icon = category.icon;
                return (
                  <div key={category.id} className="category-card-wide" onClick={() => navigate(`/report/${category.id}`, { state: { categoryName: category.name } })} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1.5rem', padding: '1.5rem', paddingRight: '1rem' }}>
                    <div style={{ flex: 1 }}>
                      <div className="icon-wrapper">
                        <Icon size={24} />
                      </div>
                      <h3>{category.name}</h3>
                      <p>{category.desc}</p>
                    </div>
                    {category.img && (
                      <img src={category.img} alt={category.name} style={{ width: '120px', height: '120px', objectFit: 'cover', borderRadius: '16px', flexShrink: 0, boxShadow: 'var(--shadow-sm)' }} />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Feed Section */}
      <div className="container" style={{ paddingTop: '4rem' }}>
        <div style={{ marginBottom: '2rem' }}>
          <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--primary)', letterSpacing: '1px', textTransform: 'uppercase', marginBottom: '0.5rem' }}>FROM THE FEED</div>
          <h2>See what your<br/>neighbors are reporting</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem', marginTop: '1rem', maxWidth: '600px' }}>Every report below was filed by a real resident. Read them all — no account needed.</p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '2rem' }}>
          {recentReports.length > 0 ? recentReports.map((report) => (
            <div key={report.id} className="report-list-item" style={{ display: 'flex', flexDirection: 'column', padding: '0', overflow: 'hidden' }}>
              {report.photo_url && (
                <div style={{ height: '200px', width: '100%', backgroundColor: '#f3f4f6' }}>
                  <img src={`http://localhost:3000/${report.photo_url}`} alt="Issue" style={{ width: '100%', height: '100%', objectFit: 'cover' }} onError={(e) => { e.currentTarget.style.display = 'none'; }} />
                </div>
              )}
              <div style={{ padding: '1.5rem', flex: 1, display: 'flex', flexDirection: 'column' }}>
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', marginBottom: '1rem' }}>
                  <span className={`status-badge status-${report.status}`}>{report.status.replace('_', ' ')}</span>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    {new Date(report.created_at).toLocaleDateString()}
                  </span>
                </div>
                <h3 style={{ fontSize: '1.1rem', fontFamily: 'var(--font-sans)', marginBottom: '0.75rem' }}>{report.category_name}</h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1.5rem', flex: 1 }}>
                  {report.description ? (report.description.length > 120 ? report.description.substring(0, 120) + '...' : report.description) : 'No description provided.'}
                </p>
                
                <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    <div style={{ width: '20px', height: '20px', borderRadius: '50%', background: '#e5e7eb', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
                    </div>
                    Reported anonymously
                  </div>
                  <div style={{ display: 'flex', gap: '0.75rem', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                    <button onClick={() => handleUpvote(report.id)} style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}><ArrowUpCircle size={14}/> {report.upvotes || 0}</button>
                    <button onClick={() => toggleComments(report.id)} style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}><MessageSquare size={14}/> {report.comments_count || 0}</button>
                    <button onClick={() => handleShare(report)} style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}><Share2 size={14}/> Share</button>
                  </div>
                </div>
                {expandedComments[report.id] !== undefined && (
                  <div style={{ borderTop: '1px solid var(--border-color)', marginTop: '1rem', paddingTop: '1rem' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '1rem', maxHeight: '150px', overflowY: 'auto' }}>
                      {expandedComments[report.id] === null ? (
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textAlign: 'center' }}>Loading comments...</div>
                      ) : expandedComments[report.id]?.length === 0 ? (
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textAlign: 'center' }}>No comments yet. Be the first to comment!</div>
                      ) : (
                        expandedComments[report.id]?.map((comment, idx) => (
                          <div key={idx} style={{ background: '#f9fafb', padding: '0.75rem', borderRadius: '8px', fontSize: '0.85rem' }}>
                            {comment.body}
                            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>{new Date(comment.created_at).toLocaleString()}</div>
                          </div>
                        ))
                      )}
                    </div>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <input 
                        type="text" 
                        value={commentText[report.id] || ''} 
                        onChange={(e) => setCommentText({ ...commentText, [report.id]: e.target.value })}
                        onKeyDown={(e) => e.key === 'Enter' && submitComment(report.id)}
                        placeholder="Add a comment..." 
                        style={{ flex: 1, padding: '0.5rem', borderRadius: '8px', border: '1px solid var(--border-color)', fontSize: '0.85rem' }} 
                      />
                      <button onClick={() => submitComment(report.id)} className="btn btn-primary" style={{ padding: '0.5rem 1rem', borderRadius: '8px', fontSize: '0.85rem' }}>Post</button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )) : (
            [1, 2, 3].map(i => (
              <div key={i} className="report-list-item" style={{ display: 'flex', flexDirection: 'column', padding: '0', overflow: 'hidden' }}>
                <div className="skeleton" style={{ height: '200px', width: '100%', backgroundColor: '#e5e7eb' }}></div>
                <div style={{ padding: '1.5rem' }}>
                  <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', marginBottom: '1rem' }}>
                    <div className="skeleton" style={{ height: '24px', width: '60px', borderRadius: '12px' }}></div>
                    <div className="skeleton" style={{ height: '14px', width: '80px', borderRadius: '4px' }}></div>
                  </div>
                  <div className="skeleton" style={{ height: '24px', width: '80%', borderRadius: '6px', marginBottom: '0.75rem' }}></div>
                  <div className="skeleton" style={{ height: '16px', width: '100%', borderRadius: '4px', marginBottom: '0.5rem' }}></div>
                  <div className="skeleton" style={{ height: '16px', width: '90%', borderRadius: '4px', marginBottom: '1.5rem' }}></div>
                  <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <div className="skeleton" style={{ width: '20px', height: '20px', borderRadius: '50%' }}></div>
                      <div className="skeleton" style={{ height: '14px', width: '120px', borderRadius: '4px' }}></div>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
        
        <div style={{ marginTop: '3rem', marginBottom: '2rem', display: 'flex', justifyContent: 'center' }}>
          <button className="btn btn-outline" style={{ color: 'var(--primary)', borderColor: 'transparent', padding: '0.5rem', fontWeight: 600 }} onClick={() => navigate('/status')}>
            Browse all reports →
          </button>
        </div>
      </div>
      
      {/* Call to Action Section */}
      <div className="container" style={{ paddingTop: '1rem', paddingBottom: '4rem' }}>
        <div style={{ backgroundColor: 'var(--primary)', borderRadius: '24px', padding: '5rem 2rem', textAlign: 'center', color: 'white', boxShadow: 'var(--shadow-lg)' }}>
          <h2 style={{ fontSize: '2.5rem', marginBottom: '1rem', color: 'white' }}>Start reporting civic issues<br/>in Bharatpur today</h2>
          <p style={{ fontSize: '1.1rem', marginBottom: '2.5rem', opacity: 0.9 }}>Download Nagarik Awaaz, Bharatpur's official complaint reporting app, and raise<br/>your voice for a better community.</p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
            <button className="btn" style={{ backgroundColor: 'white', color: 'var(--text-main)', borderRadius: '12px', padding: '0.8rem 1.5rem', fontWeight: 600 }}>Download on the App Store</button>
            <button className="btn" style={{ backgroundColor: 'white', color: 'var(--text-main)', borderRadius: '12px', padding: '0.8rem 1.5rem', fontWeight: 600 }}>Get it on Google Play</button>
          </div>
        </div>
      </div>

    </div>
  );
}
