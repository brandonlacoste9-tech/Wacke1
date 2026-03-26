import React, { useState, useEffect, useRef } from 'react';
import { Stream, Comment } from '../types';
import { Heart, MessageSquare, Share2, Snowflake, Send, Music, Bomb, Camera, X, Skull } from 'lucide-react';
import { translateToSlang } from '../services/geminiService';
import FretteCam from './FretteCam';
import LiveCamera from './LiveCamera';
import { db, collection, onSnapshot, query, orderBy, limit, addDoc, serverTimestamp, FirebaseUser, handleFirestoreError, OperationType, doc, updateDoc, deleteDoc, where, setDoc } from '../firebase';

interface Props {
  sacreMode: boolean;
  tokens: number;
  onChangeTokens: (amount: number) => void;
  user: FirebaseUser;
}

const StreamFeed: React.FC<Props> = ({ sacreMode, tokens, onChangeTokens, user }) => {
  const [streams, setStreams] = useState<Stream[]>([]);
  const [activeStreamIndex, setActiveStreamIndex] = useState(0);
  const [isGoingLive, setIsGoingLive] = useState(false);
  const [liveTitle, setLiveTitle] = useState('');
  const [activeStreamId, setActiveStreamId] = useState<string | null>(null);
  const feedRef = useRef<HTMLDivElement>(null);

  // Listen for active streams
  useEffect(() => {
    const q = query(collection(db, 'streams'), where('isActive', '==', true), orderBy('createdAt', 'desc'), limit(20));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const streamData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as any[];
      
      // Check if current user has an active stream
      const myStream = streamData.find(s => s.streamerId === user.uid);
      if (myStream) {
        setActiveStreamId(myStream.id);
      } else {
        setActiveStreamId(null);
      }
      // Map Firestore Stream to our Stream type
      const mappedStreams: Stream[] = streamData.map(s => ({
        id: s.id,
        streamer: { 
          id: s.streamerId, 
          username: s.streamerName, 
          avatar: s.streamerAvatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${s.streamerId}` 
        },
        title: s.title || 'Live Wacké',
        viewers: s.viewers || 0,
        videoUrl: s.videoUrl || 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4',
        tags: s.tags || ['#live', '#wacke'],
        description: s.description || ''
      }));

      setStreams(mappedStreams);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'streams');
    });

    return () => unsubscribe();
  }, []);

  const handleScroll = () => {
    if (feedRef.current) {
      const index = Math.round(feedRef.current.scrollTop / window.innerHeight);
      if (index !== activeStreamIndex && streams[index]) {
        setActiveStreamIndex(index);
      }
    }
  };

  const startLive = async () => {
    if (!liveTitle.trim()) return;
    try {
      const docRef = await addDoc(collection(db, 'streams'), {
        streamerId: user.uid,
        streamerName: user.displayName || 'Anonyme',
        streamerAvatar: user.photoURL,
        title: liveTitle,
        viewers: 1,
        isActive: true,
        createdAt: serverTimestamp(),
        videoUrl: 'LIVE' // Special flag for real camera
      });
      setActiveStreamId(docRef.id);
      setIsGoingLive(false);
      setLiveTitle('');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'streams');
    }
  };

  const stopLive = async () => {
    if (!activeStreamId) return;
    try {
      await updateDoc(doc(db, 'streams', activeStreamId), {
        isActive: false,
        endedAt: serverTimestamp()
      });
      // Or just delete it to keep feed clean
      // await deleteDoc(doc(db, 'streams', activeStreamId));
      setActiveStreamId(null);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `streams/${activeStreamId}`);
    }
  };

  return (
    <div className="h-full w-full relative bg-black">
      {/* Go Live Button */}
      {activeStreamId ? (
        <button 
          onClick={stopLive}
          className="fixed top-20 left-4 z-40 bg-red-600 text-white p-3 rounded-full shadow-[0_0_20px_rgba(220,38,38,0.5)] hover:scale-110 transition-transform active:scale-95 flex items-center gap-2"
        >
          <Skull size={24} />
          <span className="font-graffiti text-xs pr-2">STOP</span>
        </button>
      ) : (
        <button 
          onClick={() => setIsGoingLive(true)}
          className="fixed top-20 left-4 z-40 bg-wacke-pink text-white p-3 rounded-full shadow-[0_0_20px_rgba(255,42,109,0.5)] hover:scale-110 transition-transform active:scale-95"
        >
          <Camera size={24} />
        </button>
      )}

      {/* Go Live Modal */}
      {isGoingLive && (
        <div className="fixed inset-0 z-[60] bg-black/90 backdrop-blur-xl flex items-center justify-center p-6">
          <div className="bg-wacke-surface border-2 border-wacke-pink p-8 rounded-3xl w-full max-w-md relative">
            <button onClick={() => setIsGoingLive(false)} className="absolute top-4 right-4 text-gray-500 hover:text-white">
              <X size={24} />
            </button>
            <h2 className="text-3xl font-black italic text-wacke-pink mb-6 font-graffiti">GO LIVE!</h2>
            <input 
              type="text" 
              placeholder="Titre de ton stream..." 
              value={liveTitle}
              onChange={(e) => setLiveTitle(e.target.value)}
              className="w-full bg-black/40 border-2 border-white/10 p-4 rounded-xl text-white mb-6 focus:border-wacke-pink outline-none font-bold"
            />
            <button 
              onClick={startLive}
              className="w-full bg-wacke-pink text-white font-black py-4 rounded-xl shadow-[0_0_30px_rgba(255,42,109,0.3)] hover:scale-105 transition-transform"
            >
              DÉCOLLER 🚀
            </button>
          </div>
        </div>
      )}

      <div 
        ref={feedRef}
        onScroll={handleScroll}
        className="h-full w-full overflow-y-scroll snap-y snap-mandatory no-scrollbar bg-black"
      >
        {streams.length > 0 ? (
          streams.map((stream, index) => (
            <SingleStream 
              key={stream.id} 
              stream={stream} 
              isActive={index === activeStreamIndex}
              sacreMode={sacreMode}
              tokens={tokens}
              onChangeTokens={onChangeTokens}
              user={user}
            />
          ))
        ) : (
          <div className="h-full w-full flex flex-col items-center justify-center text-center p-12">
            <div className="w-24 h-24 border-4 border-wacke-hydro border-t-transparent rounded-full animate-spin mb-8"></div>
            <h3 className="text-2xl font-black italic text-wacke-hydro mb-2">PERSONNE EN LIVE...</h3>
            <p className="text-gray-500 font-medium">Sois le premier à foutre le bordel! Clique sur la caméra.</p>
          </div>
        )}
      </div>
    </div>
  );
};

interface ChatComment extends Comment {
  rotation: number;
  color: string;
  xOffset: number;
}

const SingleStream: React.FC<{ 
  stream: Stream, 
  isActive: boolean, 
  sacreMode: boolean,
  tokens: number,
  onChangeTokens: (n: number) => void,
  user: FirebaseUser
}> = ({ stream, isActive, sacreMode, tokens, onChangeTokens, user }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isLiked, setIsLiked] = useState(false);
  const [isFollowing, setIsFollowing] = useState(false);
  const [fretteEnabled, setFretteEnabled] = useState(false);
  const [boumTriggered, setBoumTriggered] = useState(false);
  const [comments, setComments] = useState<ChatComment[]>([]);
  const [input, setInput] = useState('');
  const [isSending, setIsSending] = useState(false);

  // Video Autoplay and Viewer Count
  useEffect(() => {
    if (isActive && videoRef.current) {
      videoRef.current.currentTime = 0;
      videoRef.current.play().catch(e => console.log("Autoplay blocked", e));
      
      // Increment viewer count
      const streamRef = doc(db, 'streams', stream.id);
      updateDoc(streamRef, {
        viewers: (stream.viewers || 0) + 1
      }).catch(e => console.error("Error updating viewers", e));

      return () => {
        // Decrement viewer count on unmount or when inactive
        updateDoc(streamRef, {
          viewers: Math.max(0, (stream.viewers || 1) - 1)
        }).catch(e => console.error("Error updating viewers", e));
      };
    } else if (videoRef.current) {
      videoRef.current.pause();
    }
  }, [isActive, stream.id]);

  // Real-time Chat
  useEffect(() => {
    if (!isActive) return;

    // Check if following
    const followId = `${user.uid}_${stream.streamer.id}`;
    const unsubFollow = onSnapshot(doc(db, 'follows', followId), (doc) => {
      setIsFollowing(doc.exists());
    });

    const q = query(
      collection(db, 'streams', stream.id, 'messages'),
      orderBy('createdAt', 'desc'),
      limit(15)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const newComments = snapshot.docs.map(doc => {
        const data = doc.data();
        return {
          id: doc.id,
          userId: data.uid,
          username: data.username,
          text: data.text,
          isSlang: data.isSlang,
          rotation: data.rotation || (Math.random() * 6 - 3),
          color: data.color || (Math.random() > 0.5 ? 'border-wacke-orange' : 'border-wacke-hydro'),
          xOffset: data.xOffset || (Math.floor(Math.random() * 20))
        };
      }).reverse();
      setComments(newComments);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, `streams/${stream.id}/messages`);
    });

    return () => {
      unsubscribe();
      unsubFollow();
    };
  }, [isActive, stream.id, stream.streamer.id, user.uid]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isSending) return;
    
    setIsSending(true);
    let finalText = input;

    if (sacreMode) {
      finalText = await translateToSlang(input);
    }

    try {
      await addDoc(collection(db, 'streams', stream.id, 'messages'), {
        uid: user.uid,
        username: user.displayName || 'Anonyme',
        text: finalText,
        isSlang: sacreMode,
        createdAt: serverTimestamp(),
        rotation: Math.random() * 6 - 3,
        color: 'border-wacke-pink',
        xOffset: Math.floor(Math.random() * 20)
      });
      setInput('');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `streams/${stream.id}/messages`);
    } finally {
      setIsSending(false);
    }
  };

  const toggleFollow = async () => {
    const followId = `${user.uid}_${stream.streamer.id}`;
    try {
      if (isFollowing) {
        await deleteDoc(doc(db, 'follows', followId));
      } else {
        await setDoc(doc(db, 'follows', followId), {
          followerId: user.uid,
          followedId: stream.streamer.id,
          createdAt: serverTimestamp()
        });
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `follows/${followId}`);
    }
  };

  const toggleLike = () => {
    setIsLiked(!isLiked);
    if (!isLiked) onChangeTokens(5);
  };

  const handleBoum = () => {
    if (tokens >= 50 && !boumTriggered) {
      onChangeTokens(-50);
      setBoumTriggered(true);
      setTimeout(() => setBoumTriggered(false), 800);
    }
  };

  return (
    <div className={`w-full h-[100dvh] snap-start relative flex items-center justify-center bg-wacke-void overflow-hidden ${boumTriggered ? 'animate-shake-hard' : ''}`}>
      
      {/* Video Player */}
      <div className="absolute inset-0 z-0">
        {stream.videoUrl === 'LIVE' && stream.streamer.id === user.uid ? (
          <LiveCamera className="w-full h-full object-cover" />
        ) : (
          <video
            ref={videoRef}
            src={stream.videoUrl === 'LIVE' ? 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4' : stream.videoUrl}
            className="w-full h-full object-cover"
            loop
            muted
            playsInline
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-black/90 pointer-events-none" />
      </div>

      {/* BOUM Effect Overlay */}
      {boumTriggered && (
        <div className="absolute inset-0 z-50 flex items-center justify-center pointer-events-none overflow-hidden">
          <div className="absolute inset-0 bg-wacke-orange mix-blend-overlay animate-explode"></div>
          <div className="absolute inset-0 bg-white/20 animate-pulse-fast"></div>
          <h1 className="text-9xl font-black italic text-white drop-shadow-[0_10px_20px_rgba(0,0,0,1)] animate-shake-hard rotate-[-10deg] border-8 border-black p-8 bg-wacke-orange text-shadow-neon font-graffiti transform scale-150 z-50">
            BOUM!
          </h1>
        </div>
      )}

      {/* Frette Cam Overlay */}
      {fretteEnabled && <FretteCam />}

      {/* Right Action Bar */}
      <div className="absolute right-4 bottom-28 flex flex-col items-center gap-6 z-20">
        <div className="flex flex-col items-center gap-1">
          <div 
            onClick={toggleFollow}
            className="relative cursor-pointer hover:scale-105 transition-transform"
          >
            <img 
              src={stream.streamer.avatar} 
              className={`w-12 h-12 rounded-full border-2 ${isFollowing ? 'border-wacke-pink' : 'border-white'}`}
              referrerPolicy="no-referrer"
            />
            <div className={`absolute -bottom-2 left-1/2 -translate-x-1/2 ${isFollowing ? 'bg-wacke-hydro text-black' : 'bg-wacke-pink text-white'} text-[10px] px-2 rounded-full font-bold whitespace-nowrap shadow-sm`}>
              {isFollowing ? 'SUIVI' : '+ SUIVRE'}
            </div>
          </div>
        </div>

        <button onClick={toggleLike} className="flex flex-col items-center gap-1 group">
          <div className={`p-3 rounded-full bg-black/40 backdrop-blur-sm transition-all active:scale-90 ${isLiked ? 'text-wacke-pink scale-125' : 'text-white hover:bg-black/60'}`}>
            <Heart fill={isLiked ? "currentColor" : "none"} size={32} strokeWidth={isLiked ? 0 : 2} />
          </div>
          <span className="text-xs font-bold shadow-black drop-shadow-md">{stream.viewers}</span>
        </button>

        <button 
          onClick={handleBoum} 
          disabled={tokens < 50 || boumTriggered}
          className={`flex flex-col items-center gap-1 transition-all active:scale-90 group ${tokens < 50 ? 'opacity-50 grayscale' : ''}`}
        >
          <div className={`p-3 rounded-full backdrop-blur-sm border-2 relative overflow-hidden ${boumTriggered ? 'bg-wacke-orange border-white text-black' : 'bg-black/40 border-wacke-orange text-wacke-orange group-hover:bg-wacke-orange group-hover:text-black'} shadow-[0_0_15px_rgba(255,93,0,0.5)]`}>
            <Bomb size={32} strokeWidth={2.5} className={`relative z-10 ${boumTriggered ? 'animate-ping' : ''}`} />
          </div>
          <span className="text-xs font-black text-wacke-orange shadow-black drop-shadow-md">50c</span>
        </button>

        <button onClick={() => setFretteEnabled(!fretteEnabled)} className="flex flex-col items-center gap-1">
          <div className={`p-3 rounded-full backdrop-blur-sm transition-colors active:scale-95 ${fretteEnabled ? 'bg-wacke-hydro text-black' : 'bg-black/40 text-white hover:bg-black/60'}`}>
            <Snowflake size={28} />
          </div>
          <span className="text-xs font-bold shadow-black drop-shadow-md">FRETTE</span>
        </button>

        <button className="flex flex-col items-center gap-1">
          <div className="p-3 rounded-full bg-black/40 backdrop-blur-sm text-white hover:bg-black/60 transition-colors">
            <Share2 size={28} />
          </div>
          <span className="text-xs font-bold shadow-black drop-shadow-md">SHARE</span>
        </button>
      </div>

      {/* Bottom Info & Chat */}
      <div className="absolute bottom-0 left-0 w-full z-20 p-4 pb-20 md:pb-4 flex flex-col justify-end">
        
        {/* Stream Info */}
        <div className="mb-4 max-w-[75%]">
          <h3 className="font-bold text-lg text-white drop-shadow-md mb-1 flex items-center gap-2">
            @{stream.streamer.username}
            {stream.streamer.isVerified && <span className="text-wacke-hydro" title="Verified Wacké">⚡</span>}
          </h3>
          <h4 className="text-wacke-hydro font-black italic text-xl mb-1 drop-shadow-md">{stream.title}</h4>
          <p className="text-sm text-gray-200 line-clamp-2 drop-shadow-md font-medium">{stream.description}</p>
          <div className="flex flex-wrap gap-2 mt-2">
            {stream.tags.map(tag => (
              <span key={tag} className="text-[10px] font-black uppercase text-black bg-wacke-hydro px-2 py-0.5 transform -skew-x-12 hover:bg-white transition-colors cursor-pointer">
                {tag}
              </span>
            ))}
          </div>
        </div>

        {/* Graffiti Chat */}
        <div className="relative max-h-[35vh] overflow-hidden mask-linear-fade">
          <div className="space-y-3 mb-4 pl-2 flex flex-col justify-end min-h-[150px]">
            {comments.map((comment) => (
              <div 
                key={comment.id} 
                className={`relative bg-black/80 backdrop-blur-md px-3 py-2 self-start inline-block border-2 ${comment.color} shadow-[4px_4px_0px_rgba(0,0,0,1)] max-w-[85%] hover:scale-105 transition-transform origin-left`}
                style={{ 
                  transform: `rotate(${comment.rotation}deg) translateX(${comment.xOffset}px)`,
                  borderRadius: '4px 12px 4px 8px'
                }}
              >
                <div className="flex flex-col leading-none">
                  <span className={`font-graffiti text-xs mb-1 opacity-80 ${comment.isSlang ? 'text-wacke-orange' : 'text-wacke-hydro'}`}>
                    {comment.username}
                  </span>
                  <span className={`text-sm text-white font-graffiti font-normal drop-shadow-sm`}>
                    {comment.text}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Input Area */}
        <form onSubmit={handleSendMessage} className="flex gap-2 items-center mt-2">
          <input 
            type="text" 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={sacreMode ? "Écris de quoi de sale..." : "Ajouter un commentaire..."}
            className={`flex-1 bg-black/60 backdrop-blur-md border-2 border-white/20 px-4 py-3 text-sm text-white focus:outline-none focus:border-wacke-orange placeholder-white/50 transition-all shadow-[0_0_15px_rgba(0,0,0,0.5)] ${sacreMode ? 'font-graffiti tracking-widest' : 'rounded-lg'}`}
          />
          <button 
            type="submit" 
            disabled={isSending}
            className={`p-3 border-2 border-black active:translate-y-1 transition-transform shadow-[2px_2px_0px_rgba(255,255,255,0.5)] ${sacreMode ? 'bg-wacke-orange text-black' : 'bg-wacke-hydro text-black'}`}
          >
            <Send size={20} strokeWidth={3} />
          </button>
        </form>
      </div>
    </div>
  );
};

export default StreamFeed;