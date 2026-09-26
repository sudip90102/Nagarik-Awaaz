import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { ArrowUpCircle, MessageSquare } from 'lucide-react';

// Fix for default marker icons in React-Leaflet
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

export default function StatusBoard() {
  const [reports, setReports] = useState<any[]>([]);

  useEffect(() => {
    fetch('http://localhost:3000/api/reports/public')
      .then(res => res.json())
      .then(data => setReports(data))
      .catch(e => console.error(e));
  }, []);

  const center = [27.6766, 84.4326] as [number, number]; // Bharatpur rough coords

  return (
    <div className="container" style={{ paddingTop: '2rem' }}>
      <h2>Public Status Board & Map</h2>
      <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
        Interactive map of all civic issues reported in Bharatpur Metropolitan City.
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '2rem', height: '600px' }}>
        <div style={{ borderRadius: '16px', overflow: 'hidden', boxShadow: 'var(--shadow-md)', border: '1px solid var(--border-color)', height: '100%', minHeight: '300px' }}>
          <MapContainer center={center} zoom={13} style={{ height: '100%', width: '100%' }}>
            <TileLayer
              attribution='&copy; OpenStreetMap contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            {reports.map(report => report.lat && report.lng && (
              <Marker key={report.id} position={[report.lat, report.lng]}>
                <Popup>
                  <div style={{ width: '200px' }}>
                    <h4 style={{ margin: '0 0 0.5rem 0' }}>{report.category_name}</h4>
                    <span className={`status-badge status-${report.status}`}>{report.status.replace('_', ' ')}</span>
                    <p style={{ margin: '0.5rem 0', fontSize: '0.85rem' }}>{report.description}</p>
                    {report.photo_url && (
                       <img src={`http://localhost:3000/${report.photo_url}`} style={{ width: '100%', height: '100px', objectFit: 'cover', borderRadius: '8px' }} alt="Report" />
                    )}
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', overflowY: 'auto', paddingRight: '1rem', height: '100%' }}>
          {reports.length === 0 ? (
             <>
               <div className="skeleton" style={{ height: '120px', width: '100%', borderRadius: '12px' }}></div>
               <div className="skeleton" style={{ height: '120px', width: '100%', borderRadius: '12px' }}></div>
               <div className="skeleton" style={{ height: '120px', width: '100%', borderRadius: '12px' }}></div>
             </>
          ) : (
            reports.map((report) => (
              <div key={report.id} className="report-list-item" style={{ display: 'flex', flexDirection: 'row', gap: '1rem', padding: '1rem', alignItems: 'flex-start', margin: 0 }}>
                {report.photo_url && (
                  <div style={{ width: '100px', height: '100px', flexShrink: 0, borderRadius: '8px', overflow: 'hidden', backgroundColor: '#f3f4f6' }}>
                    <img src={`http://localhost:3000/${report.photo_url}`} alt="Issue" style={{ width: '100%', height: '100%', objectFit: 'cover' }} onError={(e) => { e.currentTarget.style.display = 'none'; }} />
                  </div>
                )}
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.25rem' }}>
                    <h3 style={{ margin: 0, fontSize: '1rem' }}>{report.category_name}</h3>
                    <span className={`status-badge status-${report.status}`}>{report.status.replace('_', ' ')}</span>
                  </div>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: '0 0 0.5rem 0' }}>
                    {new Date(report.created_at).toLocaleDateString()}
                  </p>
                  <p style={{ fontSize: '0.9rem', margin: '0 0 0.5rem 0', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                    {report.description}
                  </p>
                  <div style={{ display: 'flex', gap: '1rem', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}><ArrowUpCircle size={14}/> {report.upvotes || 0}</span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}><MessageSquare size={14}/> {report.comments_count || 0}</span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
