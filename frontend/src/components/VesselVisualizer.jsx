import React from 'react';
import { Eye, Compass } from 'lucide-react';

export default function VesselVisualizer({ inputs, hydrostatics, draftTrim }) {
  if (!inputs || !hydrostatics) return null;

  const B = inputs.beam || 30.0;
  const D = inputs.depth || 15.0;
  const T = inputs.draft || 8.0;
  const KG = inputs.vcg || 9.0;
  const KB = hydrostatics.kb_m || (T * 0.53);
  const KM = hydrostatics.km_t_m || (KB + 4.0);

  // SVG Canvas 500x320
  const svgWidth = 500;
  const svgHeight = 320;
  const margin = 40;
  const scaleY = (svgHeight - 2 * margin) / D;
  const scaleX = (svgWidth - 2 * margin) / (B * 1.3);

  const cx = svgWidth / 2;
  const baselineY = svgHeight - margin;

  const yK = baselineY;
  const yD = baselineY - (D * scaleY);
  const yT = baselineY - (T * scaleY);
  const yB = baselineY - (KB * scaleY);
  const yG = baselineY - (KG * scaleY);
  const yM = baselineY - (KM * scaleY);

  const halfB = (B / 2) * scaleX;

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: '1.25rem' }}>
      {/* 2D Hull Cross-Section SVG Diagram */}
      <div className="glass-panel" style={{ padding: '1.5rem' }}>
        <div style={{ marginBottom: '0.85rem' }}>
          <h2 className="text-level2" style={{ fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Eye size={20} color="#01455e" />
            Interactive Hull Cross-Section Visualizer
          </h2>
          <p style={{ fontSize: '0.85rem', color: '#6a8f8a' }}>
            Transverse section showing Waterline (WL), Baseline (K), Center of Gravity (G), Buoyancy (B), and Metacenter (M).
          </p>
        </div>

        <div style={{ width: '100%', background: '#f8fafc', border: '1.5px solid rgba(28, 53, 48, 0.15)', borderRadius: '12px', padding: '1rem', display: 'flex', justifyContent: 'center', position: 'relative' }}>
          <svg width={svgWidth} height={svgHeight} viewBox={`0 0 ${svgWidth} ${svgHeight}`}>
            {/* Waterline Fill & Line */}
            <rect x="0" y={yT} width={svgWidth} height={svgHeight - yT} fill="rgba(116, 207, 191, 0.18)" />
            <line x1="0" y1={yT} x2={svgWidth} y2={yT} stroke="#3aada0" strokeWidth="2.5" strokeDasharray="6 4" />
            <text x="12" y={yT - 6} fill="#01455e" fontSize="12" fontWeight="bold">Waterline (WL) = {T}m</text>

            {/* Hull Shell Path */}
            <path
              d={`M ${cx - halfB * 0.9} ${yD} 
                 L ${cx - halfB} ${yT} 
                 Q ${cx - halfB} ${yK} ${cx - halfB * 0.4} ${yK} 
                 L ${cx + halfB * 0.4} ${yK} 
                 Q ${cx + halfB} ${yK} ${cx + halfB} ${yT} 
                 L ${cx + halfB * 0.9} ${yD} Z`}
              fill="#ffffff"
              stroke="#01455e"
              strokeWidth="3.5"
            />

            {/* Deck Line */}
            <line x1={cx - halfB * 0.9} y1={yD} x2={cx + halfB * 0.9} y2={yD} stroke="#6a8f8a" strokeWidth="2" />
            <text x={cx + halfB * 0.95} y={yD + 4} fill="#01455e" fontSize="11" fontWeight="bold">Deck D={D}m</text>

            {/* Centerline CL */}
            <line x1={cx} y1={margin / 2} x2={cx} y2={baselineY + 15} stroke="rgba(28, 53, 48, 0.3)" strokeDasharray="4 4" />
            <text x={cx + 6} y={margin - 10} fill="#6a8f8a" fontSize="10">Centerline (CL)</text>

            {/* Baseline K */}
            <line x1={cx - halfB * 1.2} y1={yK} x2={cx + halfB * 1.2} y2={yK} stroke="#01455e" strokeWidth="2.5" />
            <text x={cx - halfB * 1.3} y={yK + 4} fill="#01455e" fontSize="12" fontWeight="bold">K (Baseline)</text>

            {/* Point B (Buoyancy Center) */}
            <circle cx={cx} cy={yB} r="7" fill="#046307" stroke="#ffffff" strokeWidth="2" />
            <text x={cx + 14} y={yB + 4} fill="#046307" fontSize="12" fontWeight="bold">B (KB={KB}m)</text>

            {/* Point G (Gravity Center) */}
            <circle cx={cx} cy={yG} r="7" fill="#e07437" stroke="#ffffff" strokeWidth="2" />
            <text x={cx + 14} y={yG + 4} fill="#e07437" fontSize="12" fontWeight="bold">G (KG={KG}m)</text>

            {/* Point M (Metacenter) */}
            <circle cx={cx} cy={yM} r="7" fill="#01455e" stroke="#ffffff" strokeWidth="2" />
            <text x={cx + 14} y={yM + 4} fill="#01455e" fontSize="12" fontWeight="bold">M (KM={KM}m)</text>
          </svg>
        </div>
      </div>

      {/* Floating Attitude & Trim Info */}
      <div className="glass-panel" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
        <div>
          <h3 className="text-level2" style={{ fontSize: '1rem', marginBottom: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <Compass size={20} color="#01455e" /> Floating Position & Trim
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <div style={{ background: '#f8fafc', padding: '0.75rem', borderRadius: '8px', border: '1px solid rgba(28, 53, 48, 0.12)' }}>
              <span style={{ fontSize: '0.78rem', color: '#6a8f8a', fontWeight: '600' }}>Fore Draft (T_F)</span>
              <div style={{ fontSize: '1.25rem', fontWeight: '800', color: '#01455e' }}>
                {draftTrim.draft_fore_m} <span style={{ fontSize: '0.85rem', color: '#6a8f8a' }}>m</span>
              </div>
            </div>

            <div style={{ background: '#f8fafc', padding: '0.75rem', borderRadius: '8px', border: '1px solid rgba(28, 53, 48, 0.12)' }}>
              <span style={{ fontSize: '0.78rem', color: '#6a8f8a', fontWeight: '600' }}>Aft Draft (T_A)</span>
              <div style={{ fontSize: '1.25rem', fontWeight: '800', color: '#01455e' }}>
                {draftTrim.draft_aft_m} <span style={{ fontSize: '0.85rem', color: '#6a8f8a' }}>m</span>
              </div>
            </div>

            <div style={{ background: '#f8fafc', padding: '0.75rem', borderRadius: '8px', border: '1px solid rgba(28, 53, 48, 0.12)' }}>
              <span style={{ fontSize: '0.78rem', color: '#6a8f8a', fontWeight: '600' }}>Trim Angle</span>
              <div style={{ fontSize: '1.25rem', fontWeight: '800', color: draftTrim.trim_m >= 0 ? '#01455e' : '#e07437' }}>
                {draftTrim.trim_m} m <span style={{ fontSize: '0.85rem', fontWeight: '600' }}>({draftTrim.trim_angle_deg}°)</span>
              </div>
              <span style={{ fontSize: '0.75rem', color: '#6a8f8a', fontWeight: '500' }}>
                {draftTrim.trim_m > 0 ? 'Trimmed by Stern' : draftTrim.trim_m < 0 ? 'Trimmed by Head' : 'Even Keel'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
