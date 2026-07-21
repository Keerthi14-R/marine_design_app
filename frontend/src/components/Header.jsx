import React from 'react';
import { Anchor, FileSpreadsheet } from 'lucide-react';

export default function Header({ apiStatus, sourceName }) {
  return (
    <header className="custom-secondnav" style={{ marginBottom: '1.5rem', borderRadius: '12px' }}>
      <div className="custom-nav-container">
        {/* Left Brand Identifier */}
        <div className="nav-left">
          <div style={{
            background: 'rgba(255, 255, 255, 0.15)',
            padding: '0.55rem',
            borderRadius: '10px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backdropFilter: 'blur(4px)'
          }}>
            <Anchor size={24} color="#ffffff" />
          </div>
          <div>
            <h1 style={{ fontSize: '1.4rem', fontWeight: '800', color: '#ffffff', margin: 0, letterSpacing: '-0.02em', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              AegisMarine <span style={{ background: '#e07437', color: '#ffffff', fontSize: '0.75rem', fontWeight: '700', padding: '0.15rem 0.6rem', borderRadius: '6px' }}>v1.0 SPA</span>
            </h1>
            <p style={{ fontSize: '0.82rem', color: '#c8dbd8', margin: 0, fontWeight: '500' }}>
              Naval Architecture & Hydrodynamics Calculation Platform
            </p>
          </div>
        </div>

        {/* Center Title */}
        <div className="nav-center">
          <span style={{ fontSize: '0.95rem', color: '#ffffff', fontWeight: '700', letterSpacing: '0.03em' }}>
            Engineering Calculations & File Reader
          </span>
        </div>

        {/* Right Info Badges */}
        <div className="nav-right">
          {sourceName && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', background: 'rgba(255, 255, 255, 0.15)', padding: '0.45rem 0.85rem', borderRadius: '8px', border: '1px solid rgba(255, 255, 255, 0.2)', fontSize: '0.8rem', color: '#ffffff' }}>
              <FileSpreadsheet size={16} color="#ffffff" />
              <span style={{ color: '#c8dbd8', fontWeight: 500 }}>Loaded:</span>
              <strong style={{ color: '#ffffff' }}>{sourceName}</strong>
            </div>
          )}

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.8rem', background: 'rgba(255, 255, 255, 0.15)', padding: '0.45rem 0.85rem', borderRadius: '8px', border: '1px solid rgba(255, 255, 255, 0.2)', color: '#ffffff', fontWeight: '600' }}>
            <div style={{
              width: '9px',
              height: '9px',
              borderRadius: '50%',
              backgroundColor: apiStatus ? '#74cfbf' : '#e07437',
              boxShadow: apiStatus ? '0 0 8px #74cfbf' : '0 0 8px #e07437'
            }}></div>
            <span>{apiStatus ? 'FastAPI Backend Online' : 'Backend Offline'}</span>
          </div>
        </div>
      </div>
    </header>
  );
}
