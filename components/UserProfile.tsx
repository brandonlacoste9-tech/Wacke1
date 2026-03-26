
import React from 'react';
import { Settings, Award, History, TrendingUp, Shield, LogOut } from 'lucide-react';
import { FirebaseUser, logOut } from '../firebase';

interface Props {
  tokens: number;
  user: FirebaseUser;
}

const UserProfile: React.FC<Props> = ({ tokens, user }) => {
  return (
    <div className="h-full w-full bg-wacke-void overflow-y-auto no-scrollbar pb-24">
      
      {/* Cover Image */}
      <div className="h-48 w-full bg-gradient-to-r from-wacke-pink to-purple-900 relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-30"></div>
        <div className="absolute bottom-0 left-0 w-full h-20 bg-gradient-to-t from-wacke-void to-transparent"></div>
      </div>

      <div className="px-6 relative -mt-16 flex flex-col items-center">
        {/* Avatar */}
        <div className="relative group">
          <div className="w-32 h-32 rounded-full border-4 border-wacke-void bg-black overflow-hidden relative z-10">
             <img 
               src={user.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.uid}`} 
               alt={user.displayName || 'Me'} 
               className="w-full h-full object-cover" 
               referrerPolicy="no-referrer"
             />
          </div>
          <div className="absolute inset-0 rounded-full border-4 border-wacke-hydro animate-pulse opacity-0 group-hover:opacity-100 transition-opacity"></div>
          <div className="absolute bottom-2 right-0 bg-wacke-hydro text-black text-xs font-black px-2 py-1 rounded skew-x-[-10deg] border-2 border-wacke-void z-20">
            LVL 42
          </div>
        </div>

        <h1 className="mt-4 text-3xl font-black italic text-white flex items-center gap-2">
          {user.displayName || 'Gros_Big_99'}
          <Shield size={20} className="text-wacke-orange fill-wacke-orange/20" />
        </h1>
        <p className="text-gray-400 text-sm font-mono mt-1">{user.email}</p>

        {/* Stats Grid */}
        <div className="grid grid-cols-3 gap-4 w-full max-w-md mt-8">
          <div className="bg-wacke-surface border border-white/10 rounded-xl p-4 text-center hover:border-wacke-pink transition-colors group">
            <div className="flex justify-center mb-2 text-wacke-pink group-hover:scale-110 transition-transform">
              <TrendingUp size={24} />
            </div>
            <div className="text-2xl font-black">12.5k</div>
            <div className="text-[10px] uppercase text-gray-500 font-bold tracking-widest">Abonnés</div>
          </div>
          
          <div className="bg-wacke-surface border border-white/10 rounded-xl p-4 text-center hover:border-wacke-orange transition-colors group">
            <div className="flex justify-center mb-2 text-wacke-orange group-hover:scale-110 transition-transform">
              <History size={24} />
            </div>
            <div className="text-2xl font-black">84h</div>
            <div className="text-[10px] uppercase text-gray-500 font-bold tracking-widest">Streamés</div>
          </div>

          <div className="bg-wacke-surface border border-white/10 rounded-xl p-4 text-center hover:border-wacke-hydro transition-colors group">
            <div className="flex justify-center mb-2 text-wacke-hydro group-hover:scale-110 transition-transform">
              <Award size={24} />
            </div>
            <div className="text-2xl font-black">7</div>
            <div className="text-[10px] uppercase text-gray-500 font-bold tracking-widest">Badges</div>
          </div>
        </div>

        {/* Badges Section */}
        <div className="w-full max-w-md mt-8">
          <h3 className="text-wacke-hydro font-black text-lg uppercase mb-4 flex items-center gap-2">
            <span className="w-2 h-6 bg-wacke-hydro block transform -skew-x-12"></span>
            Trophées
          </h3>
          <div className="grid grid-cols-4 gap-2">
             {[1,2,3,4].map(i => (
               <div key={i} className="aspect-square bg-white/5 rounded-lg flex items-center justify-center border border-white/5 hover:bg-white/10 hover:border-white/20 transition-all cursor-pointer relative group overflow-hidden">
                 <img src={`https://api.dicebear.com/7.x/icons/svg?seed=${i}`} className="w-8 h-8 opacity-70 group-hover:opacity-100 group-hover:scale-110 transition-all" />
                 <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent opacity-0 group-hover:opacity-100 flex items-end justify-center pb-1 text-[8px] text-center font-bold">
                   BADGE #{i}
                 </div>
               </div>
             ))}
          </div>
        </div>

        {/* Settings Button */}
        <button className="mt-8 w-full max-w-md bg-white/5 hover:bg-white/10 border border-white/10 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 transition-all">
          <Settings size={20} />
          CONFIGURER MON WACKÉ
        </button>

        {/* Logout Button */}
        <button 
          onClick={() => logOut()}
          className="mt-4 w-full max-w-md bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-red-500 font-bold py-4 rounded-xl flex items-center justify-center gap-2 transition-all"
        >
          <LogOut size={20} />
          DÉCONNEXION
        </button>
        
        <div className="mt-4 text-xs text-gray-600 font-mono">
          ID: {user.uid.substring(0, 10).toUpperCase()}
        </div>

      </div>
    </div>
  );
};

export default UserProfile;
