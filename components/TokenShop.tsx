
import React from 'react';
import { X, Coins, CreditCard, Zap, Gift } from 'lucide-react';

interface Props {
  onClose: () => void;
  onBuy: (amount: number) => void;
}

const PACKS = [
  { 
    id: 1, 
    name: "Le Gratteux", 
    amount: 50, 
    cost: "GRATIS", 
    desc: "Juste assez pour niaiser.",
    icon: <Zap className="text-yellow-400" />, 
    color: "border-gray-500 bg-gray-800",
    btnColor: "bg-gray-600"
  },
  { 
    id: 2, 
    name: "Le P'tit Change", 
    amount: 500, 
    cost: "1.99$", 
    desc: "Pour spammer le chat.",
    icon: <Coins className="text-wacke-hydro" />, 
    color: "border-wacke-hydro bg-wacke-hydro/10",
    btnColor: "bg-wacke-hydro text-black"
  },
  { 
    id: 3, 
    name: "La Tournée", 
    amount: 2500, 
    cost: "9.99$", 
    desc: "Paye la traite à la gang.",
    icon: <Gift className="text-wacke-pink" />, 
    color: "border-wacke-pink bg-wacke-pink/10",
    btnColor: "bg-wacke-pink text-black"
  },
  { 
    id: 4, 
    name: "Gros Luxe", 
    amount: 10000, 
    cost: "39.99$", 
    desc: "T'es le roi du plateau.",
    icon: <CreditCard className="text-wacke-orange" />, 
    color: "border-wacke-orange bg-wacke-orange/10",
    btnColor: "bg-wacke-orange text-black"
  },
];

const TokenShop: React.FC<Props> = ({ onClose, onBuy }) => {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/90 backdrop-blur-md"
        onClick={onClose}
      ></div>

      {/* Modal */}
      <div className="relative w-full max-w-lg bg-wacke-surface border-2 border-white/20 rounded-xl overflow-hidden shadow-[0_0_50px_rgba(255,93,0,0.3)] animate-pop">
        
        {/* Header */}
        <div className="bg-black/50 p-4 flex justify-between items-center border-b border-white/10">
          <h2 className="text-2xl font-black italic text-white flex items-center gap-2">
            <span className="text-wacke-orange">LE DÉPANNEUR</span>
            <span className="text-sm font-normal text-gray-400 not-italic">(Token Shop)</span>
          </h2>
          <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition-colors">
            <X size={24} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto no-scrollbar">
          <div className="bg-gradient-to-r from-purple-900 to-indigo-900 p-4 rounded-lg border border-purple-500/50 mb-6 flex items-center justify-between group cursor-pointer hover:scale-[1.02] transition-transform" onClick={() => onBuy(100)}>
            <div>
              <h3 className="font-bold text-purple-200">Prime du Gouvernement</h3>
              <p className="text-xs text-purple-300">Ton chèque mensuel est rentré.</p>
            </div>
            <div className="bg-purple-500 text-white px-3 py-1 rounded font-bold text-sm shadow-[0_0_10px_purple]">
              RÉCLAMER
            </div>
          </div>

          <div className="grid gap-3">
            {PACKS.map(pack => (
              <div key={pack.id} className={`flex items-center justify-between p-4 rounded-lg border-2 ${pack.color} relative overflow-hidden group`}>
                <div className="flex items-center gap-4 relative z-10">
                  <div className={`p-3 rounded-full bg-black/40 ${pack.id === 4 ? 'animate-pulse' : ''}`}>
                    {pack.icon}
                  </div>
                  <div>
                    <h3 className="font-black text-lg uppercase">{pack.name}</h3>
                    <p className="text-xs text-white/70">{pack.desc}</p>
                    <div className="flex items-center gap-1 text-wacke-orange font-mono font-bold mt-1">
                      {pack.amount} <span className="text-[10px]">TOKENS</span>
                    </div>
                  </div>
                </div>

                <button 
                  onClick={() => onBuy(pack.amount)}
                  className={`${pack.btnColor} px-4 py-2 rounded font-black transform skew-x-[-10deg] hover:scale-105 active:scale-95 transition-all shadow-lg`}
                >
                  <span className="block skew-x-[10deg]">{pack.cost}</span>
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="p-4 bg-black/50 text-center text-xs text-gray-500 font-mono">
          Pas de remboursement. C'est final bâton.
        </div>
      </div>
    </div>
  );
};

export default TokenShop;
