import React, { useState } from 'react';
import { Terminal, ChevronDown, ChevronUp, CheckCircle2, XCircle, RefreshCw } from 'lucide-react';
import { ApiClient } from '../services/apiClient';

export default function DebugPanel({
  apiStatus = "READY",
  imageCaptured = false,
  aiResponse = null,
  monument = null,
  trackingState = "IDLE",
  lastErrorCategory = null
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [testResult, setTestResult] = useState(null);
  const [isTesting, setIsTesting] = useState(false);

  const handleTestConnection = async () => {
    setIsTesting(true);
    setTestResult(null);
    const health = await ApiClient.checkHealth();
    const groq = health.success ? await ApiClient.testGroq() : { success: false, error: health.category, message: health.message };
    setIsTesting(false);
    setTestResult({ health, groq });
  };

  const monumentName = aiResponse?.monument?.name || monument?.name || "N/A";
  const confidence = aiResponse?.monument?.confidence !== undefined
    ? `${Math.round(aiResponse.monument.confidence * 100)}%`
    : aiResponse?.recognition?.confidence !== undefined
    ? `${Math.round(aiResponse.recognition.confidence * 100)}%`
    : "N/A";

  const isHealthy = apiStatus === 'online';
  const isGroqConnected = testResult?.groq?.success || isHealthy;
  const isRecognized = aiResponse?.recognized || !!aiResponse?.monument?.id;
  const hasTargetSrc = !!monument?.targetSrc;

  return (
    <div
      style={{
        position: 'fixed',
        top: 'calc(env(safe-area-inset-top) + 16px)',
        right: '16px',
        zIndex: 999,
        fontFamily: 'monospace',
        fontSize: '0.7rem'
      }}
    >
      <button
        onClick={() => setIsOpen(!isOpen)}
        style={{
          background: 'rgba(18, 16, 14, 0.92)',
          backdropFilter: 'blur(8px)',
          border: '1px solid var(--color-gold)',
          color: 'var(--color-gold-bright)',
          padding: '6px 12px',
          borderRadius: '16px',
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          cursor: 'pointer',
          boxShadow: 'var(--shadow-card)'
        }}
      >
        <Terminal size={13} />
        <span>VEDA DEBUG</span>
        {isOpen ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
      </button>

      {isOpen && (
        <div
          style={{
            marginTop: '8px',
            width: '290px',
            background: 'rgba(12, 10, 8, 0.95)',
            backdropFilter: 'blur(16px)',
            border: '1px solid rgba(212, 175, 55, 0.4)',
            borderRadius: '12px',
            padding: '12px',
            color: '#E2DAD0',
            display: 'flex',
            flexDirection: 'column',
            gap: '5px',
            boxShadow: '0 10px 30px rgba(0,0,0,0.85)'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '4px' }}>
            <span style={{ color: 'var(--color-gold)', fontWeight: 'bold' }}>VEDA DIAGNOSTICS</span>
            <span style={{ color: '#4ADE80' }}>VITE PROXY</span>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>Camera:</span>
            <span style={{ color: '#4ADE80', fontWeight: 'bold' }}>READY</span>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>Recognition:</span>
            <span style={{ color: isRecognized ? '#4ADE80' : lastErrorCategory ? '#F87171' : '#B8AF9E', fontWeight: 'bold' }}>
              {isRecognized ? 'SUCCESS' : lastErrorCategory ? 'FAILED' : 'IDLE'}
            </span>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>Monument:</span>
            <span style={{ color: 'var(--color-gold-bright)', fontWeight: 'bold', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '140px' }}>
              {monumentName}
            </span>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>Confidence:</span>
            <span style={{ color: '#4ADE80', fontWeight: 'bold' }}>
              {confidence}
            </span>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>Database:</span>
            <span style={{ color: monument ? '#4ADE80' : '#B8AF9E', fontWeight: 'bold' }}>
              {monument ? 'FOUND' : 'NOT FOUND'}
            </span>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>3D Model:</span>
            <span style={{ color: monument?.modelSrc ? '#4ADE80' : '#F87171', fontWeight: 'bold' }}>
              {monument?.modelSrc ? 'LOADED' : 'NOT LOADED'}
            </span>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>AR:</span>
            <span style={{ color: '#4ADE80', fontWeight: 'bold' }}>READY</span>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>MindAR:</span>
            <span style={{ color: hasTargetSrc ? '#4ADE80' : '#B8AF9E', fontWeight: 'bold' }}>
              {hasTargetSrc ? 'READY' : 'NOT CONFIGURED'}
            </span>
          </div>

          {/* Test Connection Button */}
          <div style={{ marginTop: '6px', paddingTop: '6px', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
            <button
              onClick={handleTestConnection}
              disabled={isTesting}
              style={{
                width: '100%',
                background: 'rgba(212, 175, 55, 0.15)',
                border: '1px solid var(--color-gold)',
                color: 'var(--color-gold-bright)',
                padding: '5px',
                borderRadius: '6px',
                fontSize: '0.68rem',
                fontWeight: 'bold',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px'
              }}
            >
              <RefreshCw size={12} className={isTesting ? 'spin-glow' : ''} />
              <span>TEST VEDA CONNECTION</span>
            </button>

            {testResult && (
              <div style={{ marginTop: '6px', fontSize: '0.65rem', color: testResult.health?.success && testResult.groq?.success ? '#4ADE80' : '#F87171' }}>
                {testResult.health?.success && testResult.groq?.success ? (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <CheckCircle2 size={12} />
                    <span>✓ Backend + Groq are reachable</span>
                  </div>
                ) : (
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <XCircle size={12} />
                      <span>✕ {testResult.groq?.error || testResult.health?.category || 'Diagnostic failed'}</span>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
