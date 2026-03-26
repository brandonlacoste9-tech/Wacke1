import React, { useState } from 'react';
import { generateRant } from '../services/geminiService';
import { Flame, Mic, RotateCcw } from 'lucide-react';

const ChialeZone: React.FC = () => {
  const [topic, setTopic] = useState('');
  const [rant, setRant] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChiale = async () => {
    if (!topic) return;
    setLoading(true);
    const result = await generateRant(topic);
    setRant(result);
    setLoading(false);
  };

  return (
    <div className="h-full w-full bg-wacke-void flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Background Glitch Elements */}
      <div className="absolute top-10 left-0 w-full h-1 bg-wacke-pink opacity-50 blur-sm"></div>
      <div className="absolute bottom-20 right-0 w-2/3 h-2 bg-wacke-hydro opacity-30 skew-x-12"></div>
      
      <div className="z-10 w-full max-w-md space-y-8">
        <div className="text-center space-y-2">
          <h1 className="text-5xl font-black italic tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-wacke-orange via-white to-wacke-pink animate-pulse">
            CHIALE ZONE
          </h1>
          <p className="text-gray-400 font-mono text-sm uppercase">Vent your frustration. L'IA va chialer pour toi.</p>
        </div>

        <div className="bg-wacke-surface border border-white/10 p-6 rounded-xl shadow-[0_0_30px_rgba(255,93,0,0.2)]">
          <label className="block text-wacke-hydro text-xs font-bold uppercase mb-2">Sujet du rant (Ex: STM, Hiver, Prix du Loyer)</label>
          <div className="flex gap-2">
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="flex-1 bg-black border-2 border-white/20 rounded-lg px-4 py-3 text-white focus:border-wacke-orange outline-none transition-colors"
              placeholder="De quoi tu te plains?"
            />
            <button 
              onClick={handleChiale}
              disabled={loading}
              className="bg-wacke-orange hover:bg-red-600 text-black font-black uppercase px-4 rounded-lg flex items-center justify-center transition-all active:scale-95 disabled:opacity-50"
            >
              {loading ? <RotateCcw className="animate-spin" /> : <Flame />}
            </button>
          </div>
        </div>

        {rant && (
          <div className="relative group">
            <div className="absolute -inset-1 bg-gradient-to-r from-wacke-pink to-wacke-hydro rounded-lg blur opacity-75 group-hover:opacity-100 transition duration-1000 group-hover:duration-200"></div>
            <div className="relative bg-black border border-white/10 rounded-lg p-6">
              <div className="absolute -top-3 -left-3 bg-white text-black font-black text-xs px-2 py-1 rotate-[-5deg]">
                WACKÉ-AI
              </div>
              <p className="font-graffiti text-2xl leading-relaxed text-white drop-shadow-[0_2px_2px_rgba(0,0,0,0.8)]">
                "{rant}"
              </p>
              <div className="mt-4 flex justify-end">
                <button className="text-xs text-wacke-hydro hover:text-white uppercase font-bold flex items-center gap-1">
                  <Mic size={12} /> Read Aloud (Soon)
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ChialeZone;