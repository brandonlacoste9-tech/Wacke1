import React, { useEffect, useRef } from 'react';

interface Props {
  className?: string;
}

const LiveCamera: React.FC<Props> = ({ className }) => {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    let stream: MediaStream | null = null;

    const startCamera = async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (err) {
        console.error("Error accessing camera:", err);
      }
    };

    startCamera();

    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  return (
    <video 
      ref={videoRef} 
      autoPlay 
      playsInline 
      muted 
      className={`w-full h-full object-cover ${className}`}
    />
  );
};

export default LiveCamera;
