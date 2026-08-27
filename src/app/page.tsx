'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Music, Mic2, Guitar, AlignLeft, Search, Loader2, Globe } from 'lucide-react';
import { SONGS, Song } from '../data/songs';
import LyricStage from '../components/LyricStage';
import TunerStage from '../components/TunerStage';
import GamesStage from '../components/GamesStage';

type Tab = 'tuner' | 'songs' | 'games';

export default function AppRouter() {
  const [activeTab, setActiveTab] = useState<Tab>('tuner');
  const [selectedSong, setSelectedSong] = useState<Song | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const [savedSongs, setSavedSongs] = useState<Song[]>([]);
  const [globalXP, setGlobalXP] = useState(0);
  const [instrument, setInstrument] = useState<'guitar' | 'ukulele'>('guitar');

  useEffect(() => {
    const saved = localStorage.getItem('guitartuna_saved_songs');
    const savedInst = localStorage.getItem('guitartuna_instrument');
    if (savedInst === 'ukulele' || savedInst === 'guitar') setInstrument(savedInst);
    if (saved) {
      try {
        setSavedSongs(JSON.parse(saved));
      } catch (e) {}
    }
    
    // Poll XP occasionally since it's updated in other components
    const xpInterval = setInterval(() => {
      const xp = parseInt(localStorage.getItem('guitartuna_xp') || '0', 10);
      setGlobalXP(xp);
    }, 1000);
    return () => clearInterval(xpInterval);
  }, []);

  const handleSaveSong = (song: Song) => {
    setSavedSongs(prev => {
      const exists = prev.find(s => s.id === song.id);
      let updated;
      if (exists) {
        updated = prev.filter(s => s.id !== song.id);
      } else {
        updated = [...prev, song];
      }
      localStorage.setItem('guitartuna_saved_songs', JSON.stringify(updated));
      return updated;
    });
  };

  const ALL_SONGS = [...SONGS, ...savedSongs.filter(s => !SONGS.find(local => local.id === s.id))];

  // Categorize songs by genre for the library view
  const genres = Array.from(new Set(ALL_SONGS.map(s => s.genre)));

  const handleAISearch = async () => {
    if (!searchTerm) return;
    setIsGenerating(true);
    setErrorMsg('');
    
    try {
      const res = await fetch('/api/generate-song', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: searchTerm })
      });
      
      const data = await res.json();
      
      if (!res.ok) {
        throw new Error(data.error || 'Failed to generate song');
      }
      
      setSelectedSong(data);
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setIsGenerating(false);
    }
  };

  if (selectedSong) {
    const isSaved = savedSongs.some(s => s.id === selectedSong.id);
    return (
      <LyricStage 
        song={selectedSong} 
        onBack={() => setSelectedSong(null)} 
        onSave={() => handleSaveSong(selectedSong)}
        isSaved={isSaved}
        instrument={instrument}
      />
    );
  }

  return (
    <div className="h-screen bg-[#0A0A0A] text-white font-sans flex flex-col overflow-hidden">
      
      {/* Top Bar */}
      <header className="px-6 py-4 flex items-center justify-between border-b border-white/5 z-20 bg-[#0A0A0A]/80 backdrop-blur-md">
        <h1 className="text-2xl font-black tracking-widest uppercase flex items-center gap-2">
          Guitar<span className="text-[var(--color-emerald-green)]">Tuna</span> <span className="text-white/20 font-light ml-1 text-sm">PRO</span>
        </h1>
        <div className="flex items-center space-x-4">
          <select 
            value={instrument} 
            onChange={(e) => {
              const val = e.target.value as 'guitar' | 'ukulele';
              setInstrument(val);
              localStorage.setItem('guitartuna_instrument', val);
            }}
            className="bg-white/10 text-white text-xs font-bold px-3 py-1.5 rounded-full outline-none border border-white/20"
          >
            <option value="guitar">🎸 Guitar</option>
            <option value="ukulele">🌺 Ukulele</option>
          </select>
          <div className="flex items-center space-x-2 bg-white/5 px-4 py-2 rounded-full border border-white/10">
            <span className="text-[10px] uppercase tracking-widest text-white/50">Level {Math.floor(globalXP / 100) + 1}</span>
            <span className="font-bold text-[var(--color-saffron-blaze)]">{globalXP} XP</span>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 relative overflow-y-auto overflow-x-hidden">
        <AnimatePresence mode="wait">
          {activeTab === 'tuner' && (
            <motion.div 
              key="tuner"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.05 }}
              className="absolute inset-0 flex flex-col pt-12"
            >
              <TunerStage instrument={instrument} />
            </motion.div>
          )}

          {activeTab === 'songs' && (
            <motion.div 
              key="songs"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="absolute inset-0 p-6 md:p-12"
            >
              <div className="max-w-4xl mx-auto space-y-12 pb-24">
                
                {/* AI Search Bar */}
                <div className="relative z-10 bg-white/5 p-6 rounded-3xl border border-white/10 shadow-2xl">
                  <h2 className="text-xl font-bold mb-4 flex items-center gap-2 text-[var(--color-emerald-green)]">
                    <Globe className="w-5 h-5" /> Web Search
                  </h2>
                  <div className="flex gap-4 flex-col md:flex-row">
                    <div className="relative flex-1">
                      <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
                      <input 
                        type="text" 
                        placeholder="Search ANY song or artist on the web..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full bg-black/40 border border-white/10 rounded-xl py-4 pl-12 pr-4 text-white focus:outline-none focus:border-[var(--color-emerald-green)]"
                        onKeyDown={(e) => e.key === 'Enter' && handleAISearch()}
                      />
                    </div>
                    <button 
                      onClick={handleAISearch}
                      disabled={isGenerating || !searchTerm}
                      className="bg-[var(--color-emerald-green)] text-[#0A0A0A] font-bold px-8 py-4 rounded-xl hover:scale-105 active:scale-95 transition-all disabled:opacity-50 disabled:hover:scale-100 flex justify-center items-center gap-2"
                    >
                      {isGenerating ? <><Loader2 className="w-5 h-5 animate-spin" /> Generating...</> : 'Find Chords'}
                    </button>
                  </div>
                  {errorMsg && (
                    <div className="mt-4 p-4 bg-red-500/20 border border-red-500/50 rounded-xl text-red-200 text-sm">
                      {errorMsg}
                    </div>
                  )}
                </div>
                
                {genres.map(genre => {
                  const genreSongs = ALL_SONGS.filter(s => 
                    s.genre === genre &&
                    (s.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                     s.artist.toLowerCase().includes(searchTerm.toLowerCase()))
                  );
                  
                  if (genreSongs.length === 0) return null;

                  return (
                    <div key={genre}>
                      <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                        {genre} <span className="text-sm font-normal text-white/40 px-2 py-1 bg-white/5 rounded-full">{genreSongs.length}</span>
                      </h2>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {genreSongs.map(song => (
                          <motion.div
                            key={song.id}
                            whileHover={{ y: -5 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={() => setSelectedSong(song)}
                            className={`relative h-48 rounded-2xl p-6 cursor-pointer overflow-hidden shadow-lg group bg-gradient-to-br ${song.coverColor}`}
                          >
                            {/* Glass overlay */}
                            <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent transition-colors duration-500" />
                            
                            <div className="relative z-10 h-full flex flex-col justify-between">
                              <div>
                                <span className={`text-[10px] uppercase tracking-widest font-bold px-2 py-1 rounded-sm bg-black/40 ${
                                  song.difficulty === 'Beginner' ? 'text-green-400' : 
                                  song.difficulty === 'Intermediate' ? 'text-yellow-400' : 'text-red-400'
                                }`}>
                                  {song.difficulty}
                                </span>
                              </div>
                              <div>
                                <h3 className="text-2xl font-bold leading-tight shadow-black drop-shadow-md">{song.title}</h3>
                                <p className="text-white/80 text-sm mt-1 drop-shadow-sm">{song.artist}</p>
                              </div>
                            </div>
                            
                            {/* Play indicator */}
                            <div className="absolute bottom-6 right-6 w-10 h-10 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity transform translate-y-4 group-hover:translate-y-0 duration-300">
                              <AlignLeft className="w-5 h-5 text-white" />
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    </div>
                  );
                })}

              </div>
            </motion.div>
          )}
          {activeTab === 'games' && (
            <motion.div 
              key="games"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="absolute inset-0"
            >
              <GamesStage instrument={instrument} />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Bottom Navigation Hub */}
      <nav className="border-t border-white/5 bg-[#0A0A0A]/90 backdrop-blur-xl z-20 pb-safe relative">
        <div className="max-w-md mx-auto flex justify-around p-2">
          
          <button 
            onClick={() => setActiveTab('tuner')}
            className={`flex flex-col items-center justify-center w-24 p-3 rounded-xl transition-all duration-300 ${activeTab === 'tuner' ? 'text-[var(--color-emerald-green)]' : 'text-white/40 hover:text-white/80'}`}
          >
            <div className="relative">
              <Mic2 className="w-6 h-6 mb-1" />
              {activeTab === 'tuner' && (
                <motion.div layoutId="navIndicator" className="absolute -inset-2 bg-[var(--color-emerald-green)]/10 rounded-lg -z-10" />
              )}
            </div>
            <span className="text-xs font-bold tracking-wider">TUNER</span>
          </button>

          <button 
            onClick={() => setActiveTab('songs')}
            className={`flex flex-col items-center justify-center w-24 p-3 rounded-xl transition-all duration-300 ${activeTab === 'songs' ? 'text-[var(--color-emerald-green)]' : 'text-white/40 hover:text-white/80'}`}
          >
            <div className="relative">
              <Music className="w-6 h-6 mb-1" />
              {activeTab === 'songs' && (
                <motion.div layoutId="navIndicator" className="absolute -inset-2 bg-[var(--color-emerald-green)]/10 rounded-lg -z-10" />
              )}
            </div>
            <span className="text-xs font-bold tracking-wider">SONGS</span>
          </button>

          {/* Games Tab */}
          <button 
            onClick={() => setActiveTab('games')}
            className={`flex flex-col items-center justify-center w-24 p-3 rounded-xl transition-all duration-300 ${activeTab === 'games' ? 'text-[var(--color-emerald-green)]' : 'text-white/40 hover:text-white/80'}`}
          >
            <div className="relative">
              <Guitar className="w-6 h-6 mb-1" />
              {activeTab === 'games' && (
                <motion.div layoutId="navIndicator" className="absolute -inset-2 bg-[var(--color-emerald-green)]/10 rounded-lg -z-10" />
              )}
            </div>
            <span className="text-xs font-bold tracking-wider">GAMES</span>
          </button>

        </div>
      </nav>

    </div>
  );
}
