import React from 'react';
import { CameraOff, RefreshCw, AlertTriangle, ShieldAlert, Eye, FileQuestion, Lock, ExternalLink } from 'lucide-react';

export default function LoadingScreen({
  isLoading,
  loadingMessage = "Initializing YATREE AR...",
  error,
  onRetry,
  onOpen3DPreview
}) {
  if (error) {
    const isTargetFileMissing = error.message && error.message.includes('.mind');
    const isARAssetsMissing = error.message === 'AR_ASSETS_NOT_CONFIGURED';
    const isSecureContextError =
      error.message === 'SECURE_CONTEXT_REQUIRED' ||
      (!window.isSecureContext && window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1');

    const isInAppBrowser = /FBAN|FBAV|Instagram|WhatsApp|Line|MicroMessenger|GSA|FB_IAB/i.test(
      navigator.userAgent
    );

    const handleSwitchToHttps = () => {
      const currentUrl = window.location.href;
      if (currentUrl.startsWith('http:')) {
        window.location.href = currentUrl.replace('http:', 'https:');
      } else {
        window.location.reload();
      }
    };

    return (
      <div className="loading-screen error-state">
        <div className="error-card">
          <div className="error-icon-wrapper">
            {isSecureContextError ? (
              <Lock size={36} />
            ) : isARAssetsMissing ? (
              <FileQuestion size={36} />
            ) : isTargetFileMissing ? (
              <FileQuestion size={36} />
            ) : (
              <CameraOff size={36} />
            )}
          </div>

          <h2 className="error-title">
            {isSecureContextError
              ? "HTTPS Required on Mobile"
              : isARAssetsMissing
              ? "AR Assets Not Configured"
              : isTargetFileMissing
              ? "Target Tracking File Required"
              : "Camera Access Required"}
          </h2>

          <p className="error-description">
            {isSecureContextError
              ? `Mobile browsers block camera permissions over HTTP. You must open using HTTPS.`
              : isARAssetsMissing
              ? `This monument does not have a bundled MindAR target + 3D model yet. The Konark demo is ready.`
              : isTargetFileMissing
              ? `The MindAR target tracking file is missing from public/assets/ar/targets/.`
              : "Camera permission was not granted or camera hardware is blocked."}
          </p>

          <div className="error-details">
            <ShieldAlert size={16} />
            <span>
              {isSecureContextError
                ? `Current URL: http://${window.location.host} (Insecure context)`
                : error.message || "Camera permission issue encountered."}
            </span>
          </div>

          {isSecureContextError ? (
            <div className="troubleshoot-tips">
              <h4>Required Steps for Mobile Camera:</h4>
              <ul>
                <li>
                  Open using <strong>HTTPS</strong>: <code>https://{window.location.host}</code>
                </li>
                {isInAppBrowser && (
                  <li style={{ color: '#F87171', fontWeight: 'bold' }}>
                    You are in an In-App Browser. Tap <strong>⋮</strong> (top right) and select <strong>"Open in Chrome"</strong> or <strong>"Open in Safari"</strong>.
                  </li>
                )}
                <li>Accept the self-signed SSL certificate warning if prompted.</li>
              </ul>
            </div>
          ) : (
            <div className="troubleshoot-tips">
              <h4>Troubleshooting Steps:</h4>
              <ul>
                <li>Tap the camera icon in browser URL bar to allow permissions.</li>
                <li>Ensure you are opening via <strong>Chrome or Safari</strong> app.</li>
                <li>Close other apps currently using the camera.</li>
              </ul>
            </div>
          )}

          <div className="error-actions" style={{ display: 'flex', flexDirection: 'column', gap: '8px', width: '100%', marginTop: '10px' }}>
            {isSecureContextError ? (
              <button
                className="btn-primary"
                onClick={handleSwitchToHttps}
                style={{ width: '100%', background: 'var(--color-gold)', color: '#12100E', border: 'none' }}
              >
                <ExternalLink size={16} />
                <span>OPEN VIA HTTPS (https://{window.location.host})</span>
              </button>
            ) : (
              <button className="btn-primary" onClick={onRetry} style={{ width: '100%' }}>
                <RefreshCw size={16} />
                <span>TRY AGAIN</span>
              </button>
            )}

            {onOpen3DPreview && (
              <button
                className="btn-primary"
                onClick={onOpen3DPreview}
                style={{
                  width: '100%',
                  background: 'rgba(255, 255, 255, 0.1)',
                  color: 'var(--color-text-main)',
                  border: '1px solid rgba(255, 255, 255, 0.2)'
                }}
              >
                <Eye size={16} />
                <span>USE 3D STUDIO MODE INSTEAD</span>
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (!isLoading) return null;

  return (
    <div className="loading-screen">
      <div className="loader-box">
        <div className="sun-wheel-spinner">
          <div className="spinner-core" />
          <div className="spinner-ring" />
        </div>
        <h3 className="loader-brand">YATREE AR</h3>
        <p className="loader-status">{loadingMessage}</p>
      </div>
    </div>
  );
}
