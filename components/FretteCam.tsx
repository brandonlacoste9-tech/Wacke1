import React, { useState, useEffect } from 'react';

const FretteCam: React.FC = () => {
  const [temp, setTemp] = useState(-32);

  useEffect(() => {
    const interval = setInterval(() => {
      // Fluctuate temperature slightly
      setTemp(prev => {
        const change = Math.random() > 0.5 ? 1 : -1;
        const newTemp = prev + change;
        // Keep between -40 and -15
        if (newTemp < -45) return -45;
        if (newTemp > -15) return -15;
        return newTemp;
      });
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="absolute inset-0 pointer-events-none z-20 overflow-hidden opacity-60">
      {/* Frost Vignette */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_50%,rgba(200,230,255,0.2)_90%,rgba(255,255,255,0.6)_100%)]"></div>
      
      {/* Snow Particles (CSS Animation) */}
      <div className="absolute top-0 left-1/4 w-2 h-2 bg-white rounded-full animate-pulse-fast opacity-80 shadow-[0_0_10px_white]" style={{animationDuration: '3s', top: '10%'}}></div>
      <div className="absolute top-0 left-3/4 w-3 h-3 bg-white rounded-full animate-pulse-fast opacity-60 shadow-[0_0_10px_white]" style={{animationDuration: '5s', top: '20%'}}></div>
      <div className="absolute top-0 left-1/2 w-1 h-1 bg-white rounded-full animate-pulse-fast opacity-90 shadow-[0_0_10px_white]" style={{animationDuration: '2s', top: '5%'}}></div>
      
      {/* Breath Fog Effect */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-white/20 to-transparent blur-xl"></div>
      
      <div className="absolute top-4 right-4 bg-blue-900/80 border border-blue-400 text-blue-200 text-xs font-bold px-2 py-1 rounded backdrop-blur rotate-3 shadow-[0_0_15px_#05D9E8] animate-pulse">
        ❄️ {temp}°C RESSENTI
      </div>
    </div>
  );
};

export default FretteCam;