import React from 'react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid, ReferenceLine } from 'recharts';
import { Activity, Award, CheckCircle, XCircle } from 'lucide-react';

export default function StabilityDashboard({ hydrostatics }) {
  if (!hydrostatics) return null;

  const { gm_t_m, kb_m, bm_t_m, km_t_m, gz_curve, imo_compliance } = hydrostatics;

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1.5rem' }}>
      {/* Key Metacentric Height KPI Flash Cards (Same Left Border Color #01455e & Black Font Color #000000) */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: '1rem' }}>
        {/* Flash Card 1 */}
        <div className="glass-panel" style={{ padding: '1.2rem', background: '#ffffff', borderLeft: '5px solid #01455e' }}>
          <span style={{ fontSize: '0.78rem', color: '#000000', textTransform: 'uppercase', fontWeight: '800', letterSpacing: '0.05em' }}>Initial Metacentric Height</span>
          <div style={{ fontSize: '1.85rem', fontWeight: '900', color: '#000000', margin: '0.2rem 0' }}>
            {gm_t_m} <span style={{ fontSize: '0.9rem', fontWeight: '600', color: '#000000' }}>m</span>
          </div>
          <span style={{ fontSize: '0.78rem', color: '#000000', fontWeight: '800' }}>
            {gm_t_m >= 0.15 ? '✓ GM_T ≥ 0.15m (Stable)' : '⚠ GM_T Insufficient (Unstable)'}
          </span>
        </div>

        {/* Flash Card 2 */}
        <div className="glass-panel" style={{ padding: '1.2rem', background: '#ffffff', borderLeft: '5px solid #01455e' }}>
          <span style={{ fontSize: '0.78rem', color: '#000000', textTransform: 'uppercase', fontWeight: '800', letterSpacing: '0.05em' }}>Buoyancy Center (KB)</span>
          <div style={{ fontSize: '1.85rem', fontWeight: '900', color: '#000000', margin: '0.2rem 0' }}>
            {kb_m} <span style={{ fontSize: '0.9rem', fontWeight: '600', color: '#000000' }}>m</span>
          </div>
          <span style={{ fontSize: '0.78rem', color: '#000000', fontWeight: '600' }}>Above Baseline (K)</span>
        </div>

        {/* Flash Card 3 */}
        <div className="glass-panel" style={{ padding: '1.2rem', background: '#ffffff', borderLeft: '5px solid #01455e' }}>
          <span style={{ fontSize: '0.78rem', color: '#000000', textTransform: 'uppercase', fontWeight: '800', letterSpacing: '0.05em' }}>Metacentric Radius (BM_T)</span>
          <div style={{ fontSize: '1.85rem', fontWeight: '900', color: '#000000', margin: '0.2rem 0' }}>
            {bm_t_m} <span style={{ fontSize: '0.9rem', fontWeight: '600', color: '#000000' }}>m</span>
          </div>
          <span style={{ fontSize: '0.78rem', color: '#000000', fontWeight: '600' }}>Transverse BM</span>
        </div>

        {/* Flash Card 4 */}
        <div className="glass-panel" style={{ padding: '1.2rem', background: '#ffffff', borderLeft: '5px solid #01455e' }}>
          <span style={{ fontSize: '0.78rem', color: '#000000', textTransform: 'uppercase', fontWeight: '800', letterSpacing: '0.05em' }}>Metacenter (KM_T)</span>
          <div style={{ fontSize: '1.85rem', fontWeight: '900', color: '#000000', margin: '0.2rem 0' }}>
            {km_t_m} <span style={{ fontSize: '0.9rem', fontWeight: '600', color: '#000000' }}>m</span>
          </div>
          <span style={{ fontSize: '0.78rem', color: '#000000', fontWeight: '600' }}>KB + BM_T</span>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '1.25rem' }}>
        {/* GZ Curve Recharts Plot */}
        <div className="glass-panel" style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <div>
              <h3 style={{ fontSize: '1.05rem', fontWeight: '800', color: '#000000', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Activity size={20} color="#000000" />
                GZ Righting Arm Stability Curve
              </h3>
              <p style={{ fontSize: '0.82rem', color: '#000000', fontWeight: '500' }}>Righting lever GZ (meters) vs Heel Angle θ (degrees)</p>
            </div>
          </div>

          <div style={{ width: '100%', height: '280px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={gz_curve} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="gzGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#01455e" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#01455e" stopOpacity={0.0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#eaf2f0" />
                <XAxis dataKey="angle_deg" stroke="#000000" unit="°" />
                <YAxis stroke="#000000" unit=" m" domain={[0, 'auto']} />
                <Tooltip
                  contentStyle={{ background: '#ffffff', border: '1px solid #000000', borderRadius: '8px', color: '#000000', fontWeight: '700' }}
                  formatter={(val) => [`${val} m`, 'Righting Arm (GZ)']}
                  labelFormatter={(label) => `Heel Angle: ${label}°`}
                />
                <ReferenceLine y={0.20} stroke="#e07437" strokeDasharray="4 4" label={{ value: 'IMO Min GZ (0.20m)', fill: '#000000', fontSize: 11, fontWeight: 'bold' }} />
                <Area type="monotone" dataKey="gz_m" stroke="#01455e" strokeWidth={3} fillOpacity={1} fill="url(#gzGradient)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* IMO Compliance Panel */}
        <div className="glass-panel" style={{ padding: '1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
            <Award size={22} color="#000000" />
            <div>
              <h3 style={{ fontSize: '1rem', fontWeight: '800', color: '#000000' }}>IMO A.749 Criteria</h3>
              <p style={{ fontSize: '0.78rem', color: '#000000', fontWeight: '500' }}>Intact Stability Code Evaluation</p>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {/* Rule 1 */}
            <div style={{ background: '#f8fafc', padding: '0.75rem 0.85rem', borderRadius: '8px', border: '1px solid rgba(0, 0, 0, 0.15)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: '0.82rem', fontWeight: '800', color: '#000000' }}>Initial GM_T ≥ 0.15 m</div>
                <div style={{ fontSize: '0.75rem', color: '#000000', fontWeight: '600' }}>Actual: {imo_compliance.gm_min_value} m</div>
              </div>
              {imo_compliance.gm_min_passed ? <span className="badge-pass"><CheckCircle size={12} /> PASS</span> : <span className="badge-fail"><XCircle size={12} /> FAIL</span>}
            </div>

            {/* Rule 2 */}
            <div style={{ background: '#f8fafc', padding: '0.75rem 0.85rem', borderRadius: '8px', border: '1px solid rgba(0, 0, 0, 0.15)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: '0.82rem', fontWeight: '800', color: '#000000' }}>GZ Area (0-30°) ≥ 0.055</div>
                <div style={{ fontSize: '0.75rem', color: '#000000', fontWeight: '600' }}>Actual: {imo_compliance.area_30_value} m·rad</div>
              </div>
              {imo_compliance.area_30_passed ? <span className="badge-pass"><CheckCircle size={12} /> PASS</span> : <span className="badge-fail"><XCircle size={12} /> FAIL</span>}
            </div>

            {/* Rule 3 */}
            <div style={{ background: '#f8fafc', padding: '0.75rem 0.85rem', borderRadius: '8px', border: '1px solid rgba(0, 0, 0, 0.15)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: '0.82rem', fontWeight: '800', color: '#000000' }}>Max GZ ≥ 0.20 m</div>
                <div style={{ fontSize: '0.75rem', color: '#000000', fontWeight: '600' }}>Actual: {imo_compliance.max_gz_value} m</div>
              </div>
              {imo_compliance.max_gz_passed ? <span className="badge-pass"><CheckCircle size={12} /> PASS</span> : <span className="badge-fail"><XCircle size={12} /> FAIL</span>}
            </div>

            {/* Status Summary */}
            <div style={{ marginTop: '0.5rem', textAlign: 'center', padding: '0.75rem', borderRadius: '8px', background: imo_compliance.overall_imo_passed ? '#e6f4ea' : '#fde8e8', border: `1.5px solid ${imo_compliance.overall_imo_passed ? '#046307' : '#e07437'}` }}>
              <span style={{ fontSize: '0.85rem', fontWeight: '900', color: imo_compliance.overall_imo_passed ? '#046307' : '#e07437' }}>
                {imo_compliance.overall_imo_passed ? '✓ IMO INTACT STABILITY FULLY COMPLIANT' : '⚠ NON-COMPLIANT WITH IMO CODE'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
