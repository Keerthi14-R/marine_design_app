import React, { useState } from 'react';
import { Download, Printer } from 'lucide-react';

export default function ReportExporter({ calculationData, API_URL }) {
  const [isExporting, setIsExporting] = useState(false);

  const handleExportPDF = async () => {
    if (!calculationData) return;
    setIsExporting(true);
    try {
      const response = await fetch(`${API_URL}/api/export-pdf`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(calculationData)
      });
      if (!response.ok) throw new Error('PDF Generation failed');
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Marine_Hydrostatics_${calculationData.inputs.vessel_name.replace(/\s+/g, '_')}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
    } catch (err) {
      alert(`Export error: ${err.message}`);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="glass-panel" style={{ padding: '1.5rem', marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#f8fafc', borderLeft: '4px solid #046307' }}>
      <div>
        <h3 className="text-level1" style={{ fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Printer size={20} color="#046307" />
          Export Technical PDF Calculation Report
        </h3>
        <p style={{ fontSize: '0.85rem', color: '#6a8f8a' }}>
          Generates formal calculation report with hydrostatic tables, $GM_T$ stability checks, and powering outputs.
        </p>
      </div>

      <button
        onClick={handleExportPDF}
        disabled={isExporting || !calculationData}
        style={{
          background: 'var(--brand-green)',
          color: '#ffffff',
          border: 'none',
          borderRadius: '8px',
          padding: '0.7rem 1.4rem',
          fontWeight: '700',
          fontSize: '0.9rem',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
          boxShadow: '0 4px 14px rgba(4, 99, 7, 0.25)',
          transition: 'all 0.2s ease'
        }}
      >
        <Download size={18} />
        {isExporting ? 'Generating PDF...' : 'Download Technical PDF Report'}
      </button>
    </div>
  );
}
