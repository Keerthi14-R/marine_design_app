import React from 'react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, ReferenceLine } from 'recharts';
import { Fuel, TrendingUp } from 'lucide-react';

export default function ResistancePanel({ resistance, speedKnots }) {
  if (!resistance) return null;

  const { froude_number, total_resistance_kn, effective_power_kw, brake_horsepower_kw, speed_power_curve, daily_fuel_consumption_tons } = resistance;

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1.5rem' }}>
      {/* Resistance & Power KPI Flash Cards (Same Left Border Color #01455e & Black Font Color #000000) */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: '1rem' }}>
        <div className="glass-panel" style={{ padding: '1.2rem', background: '#ffffff', borderLeft: '5px solid #01455e' }}>
          <span style={{ fontSize: '0.78rem', color: '#000000', textTransform: 'uppercase', fontWeight: '800', letterSpacing: '0.05em' }}>Froude Number (Fn)</span>
          <div style={{ fontSize: '1.85rem', fontWeight: '900', color: '#000000', margin: '0.2rem 0' }}>
            {froude_number}
          </div>
          <span style={{ fontSize: '0.78rem', color: '#000000', fontWeight: '600' }}>
            {froude_number < 0.25 ? 'Displacement Hull Regime' : 'Semi-Displacement / High Drag'}
          </span>
        </div>

        <div className="glass-panel" style={{ padding: '1.2rem', background: '#ffffff', borderLeft: '5px solid #01455e' }}>
          <span style={{ fontSize: '0.78rem', color: '#000000', textTransform: 'uppercase', fontWeight: '800', letterSpacing: '0.05em' }}>Total Hull Drag (R_T)</span>
          <div style={{ fontSize: '1.85rem', fontWeight: '900', color: '#000000', margin: '0.2rem 0' }}>
            {total_resistance_kn.toLocaleString()} <span style={{ fontSize: '0.9rem', fontWeight: '600', color: '#000000' }}>kN</span>
          </div>
          <span style={{ fontSize: '0.78rem', color: '#000000', fontWeight: '600' }}>ITTC Friction + Wave Drag</span>
        </div>

        <div className="glass-panel" style={{ padding: '1.2rem', background: '#ffffff', borderLeft: '5px solid #01455e' }}>
          <span style={{ fontSize: '0.78rem', color: '#000000', textTransform: 'uppercase', fontWeight: '800', letterSpacing: '0.05em' }}>Effective Power (PE)</span>
          <div style={{ fontSize: '1.85rem', fontWeight: '900', color: '#000000', margin: '0.2rem 0' }}>
            {effective_power_kw.toLocaleString()} <span style={{ fontSize: '0.9rem', fontWeight: '600', color: '#000000' }}>kW</span>
          </div>
          <span style={{ fontSize: '0.78rem', color: '#000000', fontWeight: '600' }}>Net Towing Power</span>
        </div>

        <div className="glass-panel" style={{ padding: '1.2rem', background: '#ffffff', borderLeft: '5px solid #01455e' }}>
          <span style={{ fontSize: '0.78rem', color: '#000000', textTransform: 'uppercase', fontWeight: '800', letterSpacing: '0.05em' }}>Brake Horsepower (PB)</span>
          <div style={{ fontSize: '1.85rem', fontWeight: '900', color: '#000000', margin: '0.2rem 0' }}>
            {brake_horsepower_kw.toLocaleString()} <span style={{ fontSize: '0.9rem', fontWeight: '600', color: '#000000' }}>kW</span>
          </div>
          <span style={{ fontSize: '0.78rem', color: '#000000', fontWeight: '800' }}>Engine Output Required</span>
        </div>
      </div>

      {/* Speed vs Power Curve + Fuel Info */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: '1.25rem' }}>
        <div className="glass-panel" style={{ padding: '1.5rem' }}>
          <div style={{ marginBottom: '1rem' }}>
            <h3 style={{ fontSize: '1.05rem', fontWeight: '800', color: '#000000', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <TrendingUp size={20} color="#000000" />
              Speed vs Engine Power Prediction Curve
            </h3>
            <p style={{ fontSize: '0.82rem', color: '#000000', fontWeight: '500' }}>Holtrop & Mennen power prediction from {speed_power_curve[0]?.speed_knots} to {speed_power_curve[speed_power_curve.length-1]?.speed_knots} knots</p>
          </div>

          <div style={{ width: '100%', height: '280px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={speed_power_curve} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#eaf2f0" />
                <XAxis dataKey="speed_knots" stroke="#000000" unit=" kn" />
                <YAxis stroke="#000000" unit=" kW" />
                <Tooltip
                  contentStyle={{ background: '#ffffff', border: '1px solid #000000', borderRadius: '8px', color: '#000000', fontWeight: '700' }}
                  formatter={(val, name) => [
                    `${val.toLocaleString()} kW`,
                    name === 'brake_power_kw' ? 'Brake Power (PB)' : 'Effective Power (PE)'
                  ]}
                  labelFormatter={(lbl) => `Vessel Speed: ${lbl} knots`}
                />
                <ReferenceLine x={speedKnots} stroke="#e07437" strokeDasharray="4 4" label={{ value: `Design (${speedKnots} kn)`, fill: '#000000', fontSize: 11, fontWeight: 'bold' }} />
                <Line type="monotone" dataKey="effective_power_kw" stroke="#3aada0" strokeWidth={2.5} dot={false} name="effective_power_kw" />
                <Line type="monotone" dataKey="brake_power_kw" stroke="#e07437" strokeWidth={3} dot={{ r: 4 }} name="brake_power_kw" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1.2rem' }}>
            <div style={{ background: '#fde8e8', padding: '0.6rem', borderRadius: '10px', border: '1px solid rgba(224, 116, 55, 0.3)' }}>
              <Fuel size={24} color="#e07437" />
            </div>
            <div>
              <h3 style={{ fontSize: '1rem', fontWeight: '800', color: '#000000' }}>Fuel Consumption</h3>
              <p style={{ fontSize: '0.78rem', color: '#000000', fontWeight: '500' }}>MGO / HFO Fuel Rate</p>
            </div>
          </div>

          <div style={{ background: '#f8fafc', padding: '1rem', borderRadius: '10px', border: '1px solid rgba(0, 0, 0, 0.15)', textAlign: 'center', marginBottom: '1rem' }}>
            <span style={{ fontSize: '0.8rem', color: '#000000', textTransform: 'uppercase', fontWeight: '800' }}>Est. Daily Fuel Rate</span>
            <div style={{ fontSize: '2rem', fontWeight: '900', color: '#000000', margin: '0.2rem 0' }}>
              {daily_fuel_consumption_tons} <span style={{ fontSize: '0.9rem', color: '#000000', fontWeight: '600' }}>tons/day</span>
            </div>
            <span style={{ fontSize: '0.75rem', color: '#000000', fontWeight: '500' }}>Based on SFOC = 175 g/kWh at 100% MCR</span>
          </div>

          <div style={{ fontSize: '0.8rem', color: '#000000', fontWeight: '600', lineHeight: '1.4', background: '#eaf2f0', padding: '0.65rem 0.8rem', borderRadius: '8px' }}>
            💡 <strong>Efficiency Tip:</strong> Reducing service speed by 10% yields up to ~25% savings in daily fuel consumption due to cubic power scaling.
          </div>
        </div>
      </div>
    </div>
  );
}
