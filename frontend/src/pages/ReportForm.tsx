import React, { useState, useRef } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import imageCompression from 'browser-image-compression';
import { Camera, MapPin, Send, Loader2 } from 'lucide-react';
import { saveOfflineReport } from '../utils/db';

export default function ReportForm() {
  const { categoryId } = useParams();
  const locationState = useLocation().state as { categoryName?: string };
  const navigate = useNavigate();

  const [photo, setPhoto] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [description, setDescription] = useState('');
  const [phone, setPhone] = useState('');
  const [wardId, setWardId] = useState('');
  const [gps, setGps] = useState<{ lat: number; lng: number } | null>(null);
  
  const [isCompressing, setIsCompressing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [locationStatus, setLocationStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsCompressing(true);
    try {
      const options = {
        maxSizeMB: 0.5, // 500KB
        maxWidthOrHeight: 1280,
        useWebWorker: true,
      };
      const compressedFile = await imageCompression(file, options);
      setPhoto(compressedFile);
      setPhotoPreview(URL.createObjectURL(compressedFile));
    } catch (error) {
      console.error('Error compressing image:', error);
      alert('Failed to process image. Please try again.');
    } finally {
      setIsCompressing(false);
    }
  };

  const captureLocation = () => {
    setLocationStatus('loading');
    if (!navigator.geolocation) {
      setLocationStatus('error');
      alert('Geolocation is not supported by your browser.');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setGps({ lat: position.coords.latitude, lng: position.coords.longitude });
        setLocationStatus('success');
      },
      (error) => {
        console.error(error);
        setLocationStatus('error');
        alert('Could not fetch location. Please ensure GPS is enabled and permissions are granted.');
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!photo || (!gps && !wardId) || !phone || !categoryId) {
      alert('Please provide a photo, phone number, and EITHER a GPS location OR a Ward selection.');
      return;
    }

    setIsSubmitting(true);

    const reportData = {
      id: crypto.randomUUID(),
      categoryId,
      categoryName: locationState?.categoryName || 'Unknown Category',
      description,
      photo,
      location: gps,
      phone,
      timestamp: Date.now(),
    };

    try {
      // Offline fallback: always save to IDB first
      await saveOfflineReport(reportData);

      if (navigator.onLine) {
        // Build FormData
        const formData = new FormData();
        formData.append('categoryId', categoryId);
        formData.append('description', description);
        formData.append('phone', phone);
        if (gps) {
          formData.append('latitude', gps.lat.toString());
          formData.append('longitude', gps.lng.toString());
        }
        if (wardId) {
          formData.append('ward_id', wardId);
        }
        formData.append('photo', photo, `report-${Date.now()}.jpg`);

        const response = await fetch('http://localhost:3000/api/reports', { method: 'POST', body: formData });
        if (!response.ok) {
           const err = await response.json();
           throw new Error(err.error || 'Failed to submit report');
        }
        
        // After successful upload, delete from IDB
        // await deleteOfflineReport(reportData.id);
      } else {
        // If offline, the report remains in IDB. Service Worker / Background Sync will handle it later.
        alert('You are currently offline. Report saved locally and will be uploaded when connection returns.');
      }

      navigate('/success');
    } catch (error) {
      console.error(error);
      alert('An error occurred. Your report is saved offline.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div>
      <h2>Report {locationState?.categoryName}</h2>

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label className="form-label">1. Take a Photo</label>
          <div 
            className="photo-upload-area"
            onClick={() => !photoPreview && fileInputRef.current?.click()}
          >
            {isCompressing ? (
              <div style={{ color: 'var(--primary)' }}>
                <Loader2 className="lucide-spin" size={32} style={{ margin: '0 auto 1rem' }} />
                <p>Processing image...</p>
              </div>
            ) : photoPreview ? (
              <div>
                <img src={photoPreview} alt="Preview" className="photo-preview" />
                <button 
                  type="button" 
                  className="btn btn-outline" 
                  style={{ marginTop: '1rem', padding: '0.5rem' }}
                  onClick={(e) => { e.stopPropagation(); setPhoto(null); setPhotoPreview(null); }}
                >
                  Retake Photo
                </button>
              </div>
            ) : (
              <div>
                <Camera size={48} color="var(--text-muted)" style={{ margin: '0 auto 1rem' }} />
                <p style={{ color: 'var(--text-muted)' }}>Tap to open camera or select photo</p>
              </div>
            )}
            <input 
              type="file" 
              accept="image/*" 
              capture="environment" 
              ref={fileInputRef}
              onChange={handlePhotoUpload}
              style={{ display: 'none' }}
            />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">2. Current Location</label>
          {gps ? (
            <div style={{ padding: '1rem', background: '#e0f2fe', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#0284c7' }}>
              <MapPin /> Location captured successfully.
            </div>
          ) : (
            <button 
              type="button" 
              className="btn btn-outline" 
              onClick={captureLocation}
              disabled={locationStatus === 'loading'}
            >
              {locationStatus === 'loading' ? 'Fetching location...' : 'Get GPS Location'}
            </button>
          )}
        </div>

        <div className="form-group">
          <label className="form-label">3. Select Your Ward</label>
          <select 
            className="form-input" 
            value={wardId} 
            onChange={(e) => setWardId(e.target.value)}
          >
            <option value="">I don't know (Use my GPS location)</option>
            {Array.from({ length: 29 }, (_, i) => i + 1).map(num => (
              <option key={num} value={num}>Ward {num}</option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label className="form-label">4. Description (Optional)</label>
          <textarea 
            className="form-textarea"
            rows={3}
            placeholder="Add any additional details..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label className="form-label">5. Your Phone Number</label>
          <input 
            type="tel"
            className="form-input"
            placeholder="98XXXXXXXX"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            required
            pattern="[0-9]{10}"
          />
          <small style={{ color: 'var(--text-muted)' }}>We need this to notify you about status updates.</small>
        </div>

        <button 
          type="submit" 
          className="btn btn-primary" 
          disabled={isSubmitting || !photo || (!gps && !wardId) || !phone}
          style={{ marginTop: '1rem' }}
        >
          {isSubmitting ? 'Submitting...' : (
            <>
              <Send size={20} />
              Submit Report
            </>
          )}
        </button>
      </form>
    </div>
  );
}
