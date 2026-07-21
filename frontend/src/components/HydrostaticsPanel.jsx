import React from 'react';
import { Layers, Database, Compass } from 'lucide-react';

export default function HydrostaticsPanel({ hydrostatics, inputs }) {
  if (!hydrostatics) return null;

  return (
    <div className="glass-panel" style={{ padding: '1.5rem' }}>
      <div style={{ marginBottom: '1.25rem' }}>
        <h2 className="text-level2" style={{ fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Layers size={20} color="#01455e" />
          Hydrostatic Displacement & Form Coefficients
        </h2>
        <p style={{ fontSize: '0.85rem', color: '#6a8f8a' }}>Volumetric parameters derived from hull form geometry formulas</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.25rem' }}>
        {/* Displacement breakdown */}
        <div style={{ background: '#f8fafc', border: '1px solid rgba(28, 53, 48, 0.12)', borderRadius: '12px', padding: '1.2rem' }}>
          <h3 style={{ fontSize: '0.9rem', fontWeight: '700', color: '#01455e', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <Database size={16} color="#01455e" /> Displacement & Areas
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(28, 53, 48, 0.1)', paddingBottom: '0.4rem' }}>
              <span style={{ fontSize: '0.88rem', color: '#6a8f8a' }}>Moulded Volume (∇)</span>
              <strong style={{ fontSize: '0.95rem', color: '#01455e' }}>{hydrostatics.displacement_m3.toLocaleString()} m³</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(28, 53, 48, 0.1)', paddingBottom: '0.4rem' }}>
              <span style={{ fontSize: '0.88rem', color: '#6a8f8a' }}>Mass Displacement (Δ)</span>
              <strong style={{ fontSize: '0.98rem', color: '#046307' }}>{hydrostatics.displacement_tonnes.toLocaleString()} tonnes</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(28, 53, 48, 0.1)', paddingBottom: '0.4rem' }}>
              <span style={{ fontSize: '0.88rem', color: '#6a8f8a' }}>Wetted Surface Area (S)</span>
              <strong style={{ fontSize: '0.95rem', color: '#01455e' }}>{hydrostatics.wetted_surface_area_m2.toLocaleString()} m²</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ fontSize: '0.88rem', color: '#6a8f8a' }}>Waterplane Area (A_WP)</span>
              <strong style={{ fontSize: '0.95rem', color: '#01455e' }}>{hydrostatics.waterplane_area_m2.toLocaleString()} m²</strong>
            </div>
          </div>
        </div>

        {/* Coefficients breakdown */}
        <div style={{ background: '#f8fafc', border: '1px solid rgba(28, 53, 48, 0.12)', borderRadius: '12px', padding: '1.2rem' }}>
          <h3 style={{ fontSize: '0.9rem', fontWeight: '700', color: '#01455e', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <Compass size={16} color="#01455e" /> Hull Form Coefficients
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(28, 53, 48, 0.1)', paddingBottom: '0.4rem' }}>
              <span style={{ fontSize: '0.88rem', color: '#6a8f8a' }}>Block Coeff (C_B)</span>
              <strong style={{ fontSize: '0.95rem', color: '#01455e' }}>{inputs.block_coefficient}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(28, 53, 48, 0.1)', paddingBottom: '0.4rem' }}>
              <span style={{ fontSize: '0.88rem', color: '#6a8f8a' }}>Waterplane Coeff (C_W)</span>
              <strong style={{ fontSize: '0.95rem', color: '#01455e' }}>{inputs.waterplane_coefficient}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(28, 53, 48, 0.1)', paddingBottom: '0.4rem' }}>
              <span style={{ fontSize: '0.88rem', color: '#6a8f8a' }}>Midship Section (C_M)</span>
              <strong style={{ fontSize: '0.95rem', color: '#01455e' }}>{inputs.midship_coefficient}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ fontSize: '0.88rem', color: '#6a8f8a' }}>Prismatic Coeff (C_P)</span>
              <strong style={{ fontSize: '0.95rem', color: '#3aada0' }}>{hydrostatics.prismatic_coefficient}</strong>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
