import React from 'react';
import { Sliders, Calculator } from 'lucide-react';

export default function ParameterEditor({ params, setParams, onCalculate, isLoading }) {
  const handleChange = (field, value) => {
    const numFields = ['length_overall', 'length_bp', 'beam', 'draft', 'depth', 'block_coefficient', 'waterplane_coefficient', 'midship_coefficient', 'vcg', 'lcg', 'service_speed_knots', 'engine_efficiency'];
    setParams(prev => ({
      ...prev,
      [field]: numFields.includes(field) ? (parseFloat(value) || 0) : value
    }));
  };

  return (
    <div className="glass-panel" style={{ padding: '1.5rem', height: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
        <div>
          <h2 className="text-level2" style={{ fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Sliders size={20} color="#01455e" />
            Design Parameters & Extracted Dimensions
          </h2>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            Edit extracted parameters or adjust values manually to update formulas.
          </p>
        </div>
        <button
          onClick={onCalculate}
          disabled={isLoading}
          style={{
            background: 'var(--brand-orange)',
            color: '#ffffff',
            border: 'none',
            borderRadius: '8px',
            padding: '0.6rem 1.2rem',
            fontWeight: '700',
            fontSize: '0.88rem',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '0.4rem',
            boxShadow: '0 4px 12px rgba(224, 116, 55, 0.3)',
            transition: 'all 0.2s ease'
          }}
        >
          <Calculator size={16} />
          {isLoading ? 'Calculating...' : 'Recalculate Backend'}
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '1rem' }}>
        {/* Vessel Name */}
        <div style={{ background: '#f8fafc', padding: '0.85rem', borderRadius: '10px', border: '1px solid rgba(28, 53, 48, 0.12)' }}>
          <label style={{ fontSize: '0.8rem', color: '#01455e', display: 'block', marginBottom: '0.3rem', fontWeight: '700' }}>Vessel Name</label>
          <input type="text" value={params.vessel_name || ''} onChange={(e) => handleChange('vessel_name', e.target.value)} />
        </div>

        {/* Vessel Type */}
        <div style={{ background: '#f8fafc', padding: '0.85rem', borderRadius: '10px', border: '1px solid rgba(28, 53, 48, 0.12)' }}>
          <label style={{ fontSize: '0.8rem', color: '#01455e', display: 'block', marginBottom: '0.3rem', fontWeight: '700' }}>Vessel Type</label>
          <select value={params.vessel_type || 'Container Ship'} onChange={(e) => handleChange('vessel_type', e.target.value)}>
            <option value="Container Ship">Container Ship</option>
            <option value="Bulk Carrier">Bulk Carrier</option>
            <option value="Tanker">Oil Tanker</option>
            <option value="Tugboat">Tugboat</option>
            <option value="Offshore Supply Vessel">Offshore Supply Vessel (OSV)</option>
            <option value="Yacht / Ferry">Yacht / Passenger Ferry</option>
          </select>
        </div>

        {/* Length Overall */}
        <div style={{ background: '#f8fafc', padding: '0.85rem', borderRadius: '10px', border: '1px solid rgba(28, 53, 48, 0.12)' }}>
          <label style={{ fontSize: '0.8rem', color: '#01455e', display: 'block', marginBottom: '0.3rem', fontWeight: '700' }}>Length Overall L_OA (m)</label>
          <input type="number" step="0.5" value={params.length_overall} onChange={(e) => handleChange('length_overall', e.target.value)} />
        </div>

        {/* Length BP */}
        <div style={{ background: '#f8fafc', padding: '0.85rem', borderRadius: '10px', border: '1px solid rgba(28, 53, 48, 0.12)' }}>
          <label style={{ fontSize: '0.8rem', color: '#01455e', display: 'block', marginBottom: '0.3rem', fontWeight: '700' }}>Length BP L_BP (m)</label>
          <input type="number" step="0.5" value={params.length_bp} onChange={(e) => handleChange('length_bp', e.target.value)} />
        </div>

        {/* Beam */}
        <div style={{ background: '#f8fafc', padding: '0.85rem', borderRadius: '10px', border: '1px solid rgba(28, 53, 48, 0.12)' }}>
          <label style={{ fontSize: '0.8rem', color: '#01455e', display: 'block', marginBottom: '0.3rem', fontWeight: '700' }}>Moulded Beam B (m)</label>
          <input type="number" step="0.1" value={params.beam} onChange={(e) => handleChange('beam', e.target.value)} />
        </div>

        {/* Draft */}
        <div style={{ background: '#f8fafc', padding: '0.85rem', borderRadius: '10px', border: '1px solid rgba(28, 53, 48, 0.12)' }}>
          <label style={{ fontSize: '0.8rem', color: '#01455e', display: 'block', marginBottom: '0.3rem', fontWeight: '700' }}>Design Draft T (m)</label>
          <input type="number" step="0.1" value={params.draft} onChange={(e) => handleChange('draft', e.target.value)} />
        </div>

        {/* Depth */}
        <div style={{ background: '#f8fafc', padding: '0.85rem', borderRadius: '10px', border: '1px solid rgba(28, 53, 48, 0.12)' }}>
          <label style={{ fontSize: '0.8rem', color: '#01455e', display: 'block', marginBottom: '0.3rem', fontWeight: '700' }}>Moulded Depth D (m)</label>
          <input type="number" step="0.1" value={params.depth} onChange={(e) => handleChange('depth', e.target.value)} />
        </div>

        {/* Block Coefficient */}
        <div style={{ background: '#f8fafc', padding: '0.85rem', borderRadius: '10px', border: '1px solid rgba(28, 53, 48, 0.12)' }}>
          <label style={{ fontSize: '0.8rem', color: '#01455e', display: 'block', marginBottom: '0.3rem', fontWeight: '700' }}>Block Coeff C_B</label>
          <input type="number" step="0.01" min="0.4" max="0.95" value={params.block_coefficient} onChange={(e) => handleChange('block_coefficient', e.target.value)} />
        </div>

        {/* Waterplane Coeff */}
        <div style={{ background: '#f8fafc', padding: '0.85rem', borderRadius: '10px', border: '1px solid rgba(28, 53, 48, 0.12)' }}>
          <label style={{ fontSize: '0.8rem', color: '#01455e', display: 'block', marginBottom: '0.3rem', fontWeight: '700' }}>Waterplane Coeff C_W</label>
          <input type="number" step="0.01" min="0.5" max="0.98" value={params.waterplane_coefficient} onChange={(e) => handleChange('waterplane_coefficient', e.target.value)} />
        </div>

        {/* Vertical CG */}
        <div style={{ background: '#f8fafc', padding: '0.85rem', borderRadius: '10px', border: '1px solid rgba(28, 53, 48, 0.12)' }}>
          <label style={{ fontSize: '0.8rem', color: '#01455e', display: 'block', marginBottom: '0.3rem', fontWeight: '700' }}>Vertical CG - KG (m)</label>
          <input type="number" step="0.1" value={params.vcg} onChange={(e) => handleChange('vcg', e.target.value)} />
        </div>

        {/* Longitudinal CG */}
        <div style={{ background: '#f8fafc', padding: '0.85rem', borderRadius: '10px', border: '1px solid rgba(28, 53, 48, 0.12)' }}>
          <label style={{ fontSize: '0.8rem', color: '#01455e', display: 'block', marginBottom: '0.3rem', fontWeight: '700' }}>Longitudinal CG - LCG (m)</label>
          <input type="number" step="0.5" value={params.lcg} onChange={(e) => handleChange('lcg', e.target.value)} />
        </div>

        {/* Service Speed */}
        <div style={{ background: '#f8fafc', padding: '0.85rem', borderRadius: '10px', border: '1px solid rgba(28, 53, 48, 0.12)' }}>
          <label style={{ fontSize: '0.8rem', color: '#01455e', display: 'block', marginBottom: '0.3rem', fontWeight: '700' }}>Service Speed (knots)</label>
          <input type="number" step="0.5" value={params.service_speed_knots} onChange={(e) => handleChange('service_speed_knots', e.target.value)} />
        </div>
      </div>
    </div>
  );
}
