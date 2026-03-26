
import React, { useState, useEffect } from 'react';
import { NavTab } from './types';
import StreamFeed from './components/StreamFeed';
import ChialeZone from './components/ChialeZone';
import UserProfile from './components/UserProfile';
import TokenShop from './components/TokenShop';
import { Zap, Tv, Skull, User as UserIcon, LogIn } from 'lucide-react';
import { auth, signInWithGoogle, onAuthStateChanged, db, doc, getDoc, setDoc, updateDoc, onSnapshot, serverTimestamp, OperationType, handleFirestoreError, FirebaseUser } from './firebase';

const App: React.FC = () => {
  const [currentTab, setCurrentTab] = useState<NavTab>(NavTab.FEED);
  const [sacreMode, setSacreMode] = useState(false);
  const [tokens, setTokens] = useState(0);
  const [isGlitching, setIsGlitching] = useState(false);
  const [showShop, setShowShop] = useState(false);
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [isAuthReady, setIsAuthReady] = useState(false);

  // Listen for Auth changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setIsAuthReady(true);
    });
    return () => unsubscribe();
  }, []);

  // Sync user data with Firestore
  useEffect(() => {
    if (!user) {
      setTokens(0);
      return;
    }

    const userDocRef = doc(db, 'users', user.uid);
    
    // Initial check/creation
    const checkUser = async () => {
      try {
        const docSnap = await getDoc(userDocRef);
        if (!docSnap.exists()) {
          await setDoc(userDocRef, {
            uid: user.uid,
            displayName: user.displayName || 'Anonyme',
            email: user.email,
            photoURL: user.photoURL,
            tokens: 420, // Starting tokens
            createdAt: serverTimestamp()
          });
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `users/${user.uid}`);
      }
    };
    checkUser();

    // Real-time sync
    const unsubscribe = onSnapshot(userDocRef, (doc) => {
      if (doc.exists()) {
        setTokens(doc.data().tokens || 0);
      }
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, `users/${user.uid}`);
    });

    return () => unsubscribe();
  }, [user]);

  // Positive to add, negative to spend
  const changeTokens = async (amount: number) => {
    if (!user) return;
    const userDocRef = doc(db, 'users', user.uid);
    try {
      await updateDoc(userDocRef, {
        tokens: Math.max(0, tokens + amount)
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `users/${user.uid}`);
    }
  };

  const handleBuyTokens = (amount: number) => {
    changeTokens(amount);
    setShowShop(false);
  };

  // Auto-Glitch Effect
  useEffect(() => {
    const glitchInterval = setInterval(() => {
      if (Math.random() > 0.7) {
        setIsGlitching(true);
        setTimeout(() => setIsGlitching(false), 200 + Math.random() * 300);
      }
    }, 2000);

    return () => clearInterval(glitchInterval);
  }, []);

  if (!isAuthReady) {
    return (
      <div className="bg-wacke-void min-h-screen flex items-center justify-center">
        <div className="animate-glitch text-wacke-hydro font-black text-2xl tracking-widest">CHARGEMENT...</div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="bg-wacke-void min-h-screen flex flex-col items-center justify-center p-6 text-center">
        <h1 className="font-black text-6xl tracking-tighter italic text-white mb-8 drop-shadow-[0_0_20px_rgba(5,217,232,0.8)]">
          <span className="text-shadow-hydro animate-glitch">WACKÉ</span>
          <span className="text-wacke-pink text-xl not-italic ml-2 align-top font-graffiti -rotate-12">QC</span>
        </h1>
        <p className="text-gray-400 mb-12 max-w-md font-medium">
          Le live streaming caotique. Dépanneur drama, graffiti chat, et pure folie québécoise.
        </p>
        <button 
          onClick={signInWithGoogle}
          className="bg-white text-black px-8 py-4 rounded-full font-black flex items-center gap-3 hover:scale-105 transition-transform shadow-[0_0_30px_rgba(255,255,255,0.3)] active:scale-95"
        >
          <LogIn size={24} />
          ENTRER AVEC GOOGLE
        </button>
      </div>
    );
  }

  return (
    <div className="bg-wacke-void min-h-screen text-white font-sans overflow-hidden flex flex-col md:flex-row">
      
      {/* Top Mobile Bar (Overlay) */}
      <div className="fixed top-0 left-0 w-full z-50 flex justify-between items-center p-4 pointer-events-none">
        <div className="pointer-events-auto group cursor-pointer select-none" onClick={() => setCurrentTab(NavTab.FEED)}>
           <h1 className="font-black text-3xl tracking-tighter italic text-white drop-shadow-[0_0_10px_rgba(5,217,232,0.8)] flex items-center">
             <span className={`text-shadow-hydro ${isGlitching ? 'animate-glitch text-wacke-orange' : 'group-hover:animate-glitch'}`}>WACKÉ</span>
             <span className="text-wacke-pink text-sm not-italic ml-1 align-top font-graffiti -rotate-6">QC</span>
           </h1>
        </div>
        
        <div className="flex items-center gap-3 pointer-events-auto">
          {/* Token Counter - Opens Shop */}
          <div 
            onClick={() => setShowShop(true)}
            className="bg-black/80 backdrop-blur-md border border-wacke-orange/50 rounded-lg px-3 py-1 flex items-center gap-2 shadow-[0_0_15px_rgba(255,93,0,0.3)] hover:scale-105 transition-transform cursor-pointer active:scale-95"
          >
            <span className="text-wacke-orange font-black text-lg font-mono">{tokens}</span>
            <div className="w-2 h-2 rounded-full bg-wacke-orange animate-pulse" />
          </div>

          {/* Sacre Mode Toggle */}
          <button 
            onClick={() => setSacreMode(!sacreMode)}
            className={`relative overflow-hidden px-3 py-1.5 rounded-lg border-2 transition-all duration-100 active:scale-95 ${sacreMode ? 'bg-red-600 border-red-500 text-white scale-105 shadow-[0_0_10px_red]' : 'bg-black/60 border-white/20 text-gray-400'}`}
          >
            <span className="relative z-10 text-xs font-black uppercase tracking-wider">
              {sacreMode ? '🤬 SACRE' : '😇 CLEAN'}
            </span>
            {sacreMode && (
              <div className="absolute inset-0 bg-red-500 animate-ping opacity-20"></div>
            )}
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <main className="flex-1 h-[100dvh] relative">
        {currentTab === NavTab.FEED && (
          <StreamFeed 
            sacreMode={sacreMode} 
            tokens={tokens}
            onChangeTokens={changeTokens} 
          />
        )}
        {currentTab === NavTab.CHIALE && <ChialeZone />}
        {currentTab === NavTab.PROFILE && <UserProfile tokens={tokens} user={user} />}
      </main>

      {/* Token Shop Modal */}
      {showShop && (
        <TokenShop 
          onClose={() => setShowShop(false)} 
          onBuy={handleBuyTokens} 
        />
      )}

      {/* Bottom Nav (Mobile) / Side Nav (Desktop) */}
      <nav className="fixed bottom-0 md:static md:w-24 md:h-full w-full bg-black/90 md:bg-wacke-surface border-t md:border-t-0 md:border-r border-white/10 z-50 flex md:flex-col justify-around md:justify-center items-center p-4 md:gap-12 backdrop-blur-xl">
        <button 
          onClick={() => setCurrentTab(NavTab.FEED)}
          className={`group flex flex-col items-center gap-1 transition-all ${currentTab === NavTab.FEED ? 'text-wacke-hydro scale-110' : 'text-gray-500 hover:text-white'}`}
        >
          <div className={`p-2 rounded-lg ${currentTab === NavTab.FEED ? 'bg-wacke-hydro/20 shadow-[0_0_10px_rgba(5,217,232,0.3)]' : ''}`}>
            <Tv size={28} strokeWidth={currentTab === NavTab.FEED ? 3 : 2} />
          </div>
          <span className="text-[9px] font-black uppercase tracking-widest">Live</span>
        </button>

        <button 
          onClick={() => setCurrentTab(NavTab.CHIALE)}
          className={`group flex flex-col items-center gap-1 transition-all ${currentTab === NavTab.CHIALE ? 'text-wacke-orange scale-110' : 'text-gray-500 hover:text-white'}`}
        >
          <div className={`p-2 rounded-lg ${currentTab === NavTab.CHIALE ? 'bg-wacke-orange/20 shadow-[0_0_10px_rgba(255,93,0,0.3)]' : ''}`}>
            <Skull size={28} strokeWidth={currentTab === NavTab.CHIALE ? 3 : 2} />
          </div>
          <span className="text-[9px] font-black uppercase tracking-widest">Chiale</span>
        </button>

        <button 
          onClick={() => setCurrentTab(NavTab.PROFILE)}
          className={`group flex flex-col items-center gap-1 transition-all ${currentTab === NavTab.PROFILE ? 'text-wacke-pink scale-110' : 'text-gray-500 hover:text-white'}`}
        >
          <div className={`p-2 rounded-lg ${currentTab === NavTab.PROFILE ? 'bg-wacke-pink/20 shadow-[0_0_10px_rgba(255,42,109,0.3)]' : ''}`}>
            <UserIcon size={28} strokeWidth={currentTab === NavTab.PROFILE ? 3 : 2} />
          </div>
          <span className="text-[9px] font-black uppercase tracking-widest">Moi</span>
        </button>
      </nav>

    </div>
  );
};

export default App;
