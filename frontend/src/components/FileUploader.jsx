import React, { useState, useEffect } from 'react';
import { Upload, FileText, CheckCircle2, AlertCircle, Sparkles } from 'lucide-react';

export default function FileUploader({ onFileParsed, isLoading, setIsLoading, API_URL }) {
  const [dragActive, setDragActive] = useState(false);
  const [statusMsg, setStatusMsg] = useState(null);
  const [samples, setSamples] = useState([]);

  useEffect(() => {
    fetch(`${API_URL}/api/sample-files`)
      .then(res => res.json())
      .then(data => {
        if (data.samples) setSamples(data.samples);
      })
      .catch(err => console.error("Error fetching samples:", err));
  }, [API_URL]);

  const handleFileUpload = async (file) => {
    if (!file) return;
    setIsLoading(true);
    setStatusMsg({ type: 'info', text: `Uploading and parsing ${file.name}...` });

    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await fetch(`${API_URL}/api/parse-file`, {
        method: 'POST',
        body: formData,
      });
      const data = await response.json();
      if (data.success) {
        setStatusMsg({ type: 'success', text: data.message });
        onFileParsed(data.extracted_parameters, file.name);
      } else {
        setStatusMsg({ type: 'error', text: data.message || 'Error parsing file' });
      }
    } catch (err) {
      setStatusMsg({ type: 'error', text: `Connection failed: ${err.message}` });
    } finally {
      setIsLoading(false);
    }
  };

  const handleLoadSample = async (sample) => {
    setIsLoading(true);
    setStatusMsg({ type: 'info', text: `Loading sample ${sample.filename}...` });
    try {
      const response = await fetch(`${API_URL}/api/parse-sample/${sample.filename}`, {
        method: 'POST'
      });
      const data = await response.json();
      if (data.success) {
        setStatusMsg({ type: 'success', text: `Loaded ${sample.title}` });
        onFileParsed(data.extracted_parameters, sample.filename);
      } else {
        setStatusMsg({ type: 'error', text: data.message });
      }
    } catch (err) {
      setStatusMsg({ type: 'error', text: `Failed to load sample: ${err.message}` });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="glass-panel" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
      <div style={{ marginBottom: '1rem' }}>
        <h2 className="text-level2" style={{ fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Upload size={20} color="#01455e" />
          Upload Marine Document or Select Sample File
        </h2>
        <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
          Supports Excel (.xlsx, .xls), PDF design specs, CSV tables, and JSON parameters.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '1.25rem', alignItems: 'stretch' }}>
        {/* Dropzone */}
        <div
          onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
          onDragLeave={() => setDragActive(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragActive(false);
            if (e.dataTransfer.files && e.dataTransfer.files[0]) {
              handleFileUpload(e.dataTransfer.files[0]);
            }
          }}
          style={{
            border: dragActive ? '2px dashed #01455e' : '2px dashed #74cfbf',
            borderRadius: '12px',
            padding: '1.75rem 1rem',
            textAlign: 'center',
            background: dragActive ? '#eaf2f0' : '#f8fafc',
            cursor: 'pointer',
            transition: 'all 0.2s ease',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center'
          }}
          onClick={() => document.getElementById('file-input-id').click()}
        >
          <input
            id="file-input-id"
            type="file"
            accept=".xlsx,.xls,.csv,.pdf,.json,.txt"
            style={{ display: 'none' }}
            onChange={(e) => {
              if (e.target.files && e.target.files[0]) {
                handleFileUpload(e.target.files[0]);
              }
            }}
          />
          <div style={{ background: '#eaf2f0', padding: '0.75rem', borderRadius: '50%', marginBottom: '0.75rem' }}>
            <FileText size={28} color="#01455e" />
          </div>
          <p style={{ fontSize: '0.95rem', fontWeight: '700', color: '#01455e' }}>
            {isLoading ? 'Processing Document...' : 'Click or Drag & Drop Marine Document Here'}
          </p>
          <span style={{ fontSize: '0.8rem', color: '#6a8f8a', marginTop: '0.3rem' }}>
            Automatic parameter extraction powered by FastAPI backend
          </span>
        </div>

        {/* 1-Click Samples Box */}
        <div style={{ background: '#f8fafc', border: '1px solid rgba(28, 53, 48, 0.12)', borderRadius: '12px', padding: '1rem' }}>
          <h3 style={{ fontSize: '0.85rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em', color: '#046307', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <Sparkles size={15} color="#046307" /> Quick Demo Samples
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
            {samples.map((s, idx) => (
              <div
                key={idx}
                onClick={() => handleLoadSample(s)}
                style={{
                  background: '#ffffff',
                  border: '1px solid rgba(28, 53, 48, 0.15)',
                  borderRadius: '8px',
                  padding: '0.65rem 0.8rem',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}
                className="ref-item"
              >
                <div>
                  <div style={{ fontSize: '0.85rem', fontWeight: '700', color: '#01455e' }}>{s.title}</div>
                  <div style={{ fontSize: '0.75rem', color: '#6a8f8a' }}>{s.description}</div>
                </div>
                <span style={{ fontSize: '0.8rem', color: '#e07437', fontWeight: '700' }}>Load →</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {statusMsg && (
        <div style={{
          marginTop: '1rem',
          padding: '0.75rem 1rem',
          borderRadius: '8px',
          fontSize: '0.85rem',
          fontWeight: '600',
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
          background: statusMsg.type === 'error' ? '#fde8e8' : statusMsg.type === 'success' ? '#e6f4ea' : '#eaf2f0',
          color: statusMsg.type === 'error' ? '#e07437' : statusMsg.type === 'success' ? '#046307' : '#01455e',
          border: `1px solid ${statusMsg.type === 'error' ? '#e07437' : statusMsg.type === 'success' ? '#046307' : '#74cfbf'}`
        }}>
          {statusMsg.type === 'error' ? <AlertCircle size={16} /> : <CheckCircle2 size={16} />}
          <span>{statusMsg.text}</span>
        </div>
      )}
    </div>
  );
}
