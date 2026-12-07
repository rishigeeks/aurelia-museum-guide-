'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Custom hook encapsulating smartphone / webcam access with useEffect cleanup.
 * Demonstrates custom hooks & side-effect cleanup (INT252 Unit III).
 */
export function useCamera() {
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  const [status, setStatus] = useState('idle'); // 'idle' | 'starting' | 'active' | 'error'
  const [errorMessage, setErrorMessage] = useState('');

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setStatus('idle');
  }, []);

  const startCamera = useCallback(async () => {
    if (!navigator?.mediaDevices?.getUserMedia) {
      setStatus('error');
      setErrorMessage('Camera API is not supported in this browser. Use Demo Targets or Exhibit Code below.');
      return;
    }

    setStatus('starting');
    setErrorMessage('');

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
        audio: false,
      });

      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setStatus('active');
    } catch (err) {
      setStatus('error');
      setErrorMessage(
        err.name === 'NotAllowedError'
          ? 'Camera permission was denied. You can still test with Demo Exhibit Targets or Exhibit Codes below.'
          : 'No active camera detected. Use Demo Exhibit Targets or Exhibit Codes below.'
      );
    }
  }, []);

  // Captures the current video frame as a data URL image
  const captureFrame = useCallback(() => {
    const video = videoRef.current;
    if (!video || video.readyState < 2) return null;

    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', 0.8);
  }, []);

  // Cleanup camera stream automatically when leaving the scanner page
  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  return {
    videoRef,
    status,
    errorMessage,
    startCamera,
    stopCamera,
    captureFrame,
  };
}
