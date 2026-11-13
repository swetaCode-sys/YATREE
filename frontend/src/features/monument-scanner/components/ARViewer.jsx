import React, { useState, useRef } from 'react';
import CameraARViewer from './CameraARViewer';
import ARViewerMindAR from './ARViewerMindAR';

export default function ARViewer({
  monument,
  arMode = 'camera_overlay',
  onTargetFound,
  onTargetLost,
  onARReady,
  onCameraError,
  scale = 1,
  rotationY = 0,
  positionOffset = { x: 0, y: 0 },
  onUpdateTransform
}) {
  const isDraggingRef = useRef(false);
  const prevTouchXRef = useRef(0);
  const prevPinchDistRef = useRef(0);

  // Handle Touch Gestures for Rotate and Pinch Zoom
  const handleTouchStart = (e) => {
    if (e.touches.length === 1) {
      isDraggingRef.current = true;
      prevTouchXRef.current = e.touches[0].clientX;
    } else if (e.touches.length === 2) {
      isDraggingRef.current = false;
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      prevPinchDistRef.current = Math.hypot(dx, dy);
    }
  };

  const handleTouchMove = (e) => {
    if (!onUpdateTransform) return;

    if (e.touches.length === 1 && isDraggingRef.current) {
      const currentX = e.touches[0].clientX;
      const deltaX = currentX - prevTouchXRef.current;
      prevTouchXRef.current = currentX;
      onUpdateTransform((prev) => ({
        ...prev,
        rotationY: prev.rotationY + deltaX * 0.015
      }));
    } else if (e.touches.length === 2) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      const dist = Math.hypot(dx, dy);
      const deltaDist = dist - prevPinchDistRef.current;
      prevPinchDistRef.current = dist;

      const scaleChange = deltaDist * 0.005;
      onUpdateTransform((prev) => ({
        ...prev,
        scale: Math.max(0.2, Math.min(3.0, prev.scale + scaleChange))
      }));
    }
  };

  const handleTouchEnd = () => {
    isDraggingRef.current = false;
    prevPinchDistRef.current = 0;
  };

  return (
    <div
      style={{ position: 'fixed', inset: 0, overflow: 'hidden', touchAction: 'none' }}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onTouchCancel={handleTouchEnd}
    >
      {arMode === 'mindar_target' ? (
        <ARViewerMindAR
          monument={monument}
          onTargetFound={onTargetFound}
          onTargetLost={onTargetLost}
          onARReady={onARReady}
          onCameraError={onCameraError}
        />
      ) : (
        <CameraARViewer
          monument={monument}
          onARReady={onARReady}
          onCameraError={onCameraError}
          scale={scale}
          rotationY={rotationY}
          positionOffset={positionOffset}
        />
      )}
    </div>
  );
}
