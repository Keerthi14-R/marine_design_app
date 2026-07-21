import React, { useState, useEffect, useCallback } from 'react';
import Header from './components/Header';
import FileUploader from './components/FileUploader';
import ParameterEditor from './components/ParameterEditor';
import StabilityDashboard from './components/StabilityDashboard';
import HydrostaticsPanel from './components/HydrostaticsPanel';
import ResistancePanel from './components/ResistancePanel';
import VesselVisualizer from './components/VesselVisualizer';
import ReportExporter from './components/ReportExporter';

import { Activity, Layers, Gauge, Eye, Sliders } from 'lucide-react';

const API_URL = 'http://127.0.0.1:8000';

export default function App() {
  const [apiStatus, setApiStatus] = useState(false);
  const [activeTab, setActiveTab] = useState('stability');
  const [isLoading, setIsLoading] = useState(false);
  const [sourceName, setSourceName] = useState('Default Feeder Vessel');

  // Default Marine Input Parameters
  const [params, setParams] = useState({
    vessel_name: "Container Vessel 2500 TEU",
    vessel_type: "Container Ship",
    length_overall: 210.0,
    length_bp: 200.0,
    beam: 32.2,
    draft: 10.5,
    depth: 18.5,
    block_coefficient: 0.68,
    waterplane_coefficient: 0.82,
    midship_coefficient: 0.98,
    vcg: 11.2,
    lcg: 98.0,
    service_speed_knots: 19.5,
    engine_efficiency: 0.85
  });

  const [calcResult, setCalcResult] = useState(null);

  // Check Backend FastAPI Status & run initial calculation
  useEffect(() => {
    fetch(`${API_URL}/`)
      .then(res => res.json())
      .then(data => {
        if (data.status === 'online') setApiStatus(true);
      })
      .catch(() => setApiStatus(false));
  }, []);

  const triggerCalculate = useCallback(async (currentParams = params, source = sourceName) => {
    setIsLoading(true);
    try {
      const response = await fetch(`${API_URL}/api/calculate?parsed_source=${encodeURIComponent(source)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(currentParams)
      });
      if (!response.ok) throw new Error('Calculation failed');
      const data = await response.json();
      setCalcResult(data);
    } catch (err) {
      console.error('Calculation error:', err);
    } finally {
      setIsLoading(false);
    }
  }, [params, sourceName]);

  // Initial calculation on load
  useEffect(() => {
    triggerCalculate(params, sourceName);
  }, []);

  const handleFileParsed = (newParams, filename) => {
    setParams(newParams);
    setSourceName(filename);
    triggerCalculate(newParams, filename);
  };

  return (
    <div style={{ minHeight: '100vh', paddingBottom: '3rem' }}>
      <div style={{ maxWidth: '1320px', margin: '0 auto', padding: '0 1.25rem' }}>
        {/* Header Navigation Bar */}
        <Header apiStatus={apiStatus} sourceName={sourceName} />

        {/* File Uploader & Sample Selector */}
        <FileUploader
          onFileParsed={handleFileParsed}
          isLoading={isLoading}
          setIsLoading={setIsLoading}
          API_URL={API_URL}
        />

        {/* Parameter Editor Box */}
        <div style={{ marginBottom: '1.5rem' }}>
          <ParameterEditor
            params={params}
            setParams={setParams}
            onCalculate={() => triggerCalculate(params, sourceName)}
            isLoading={isLoading}
          />
        </div>

        {/* Tab Navigation Menu Box (Navy Blue Header color background) */}
        <div className="tab-navbar-box">
          <button
            className={`nav-tab ${activeTab === 'stability' ? 'active' : ''}`}
            onClick={() => setActiveTab('stability')}
          >
            <Activity size={16} color="#ffffff" /> Stability & GZ Curve
          </button>

          <button
            className={`nav-tab ${activeTab === 'hydrostatics' ? 'active' : ''}`}
            onClick={() => setActiveTab('hydrostatics')}
          >
            <Layers size={16} color="#ffffff" /> Hydrostatics & Displacement
          </button>

          <button
            className={`nav-tab ${activeTab === 'resistance' ? 'active' : ''}`}
            onClick={() => setActiveTab('resistance')}
          >
            <Gauge size={16} color="#ffffff" /> Resistance & Powering
          </button>

          <button
            className={`nav-tab ${activeTab === 'visualizer' ? 'active' : ''}`}
            onClick={() => setActiveTab('visualizer')}
          >
            <Eye size={16} color="#ffffff" /> Hull Section Visualizer
          </button>
        </div>

        {/* Tab Content Display */}
        {calcResult && (
          <div>
            {activeTab === 'stability' && (
              <StabilityDashboard hydrostatics={calcResult.hydrostatics} />
            )}

            {activeTab === 'hydrostatics' && (
              <HydrostaticsPanel hydrostatics={calcResult.hydrostatics} inputs={calcResult.inputs} />
            )}

            {activeTab === 'resistance' && (
              <ResistancePanel resistance={calcResult.resistance} speedKnots={params.service_speed_knots} />
            )}

            {activeTab === 'visualizer' && (
              <VesselVisualizer inputs={calcResult.inputs} hydrostatics={calcResult.hydrostatics} draftTrim={calcResult.draft_trim} />
            )}

            {/* Export PDF Report */}
            <div style={{ marginTop: '2rem' }}>
              <ReportExporter calculationData={calcResult} API_URL={API_URL} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
