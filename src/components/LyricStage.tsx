import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, Music, Play, Pause, ArrowLeft, Heart, Printer, Minus, Plus, Trophy } from 'lucide-react';
import { useGuitarTracker } from '../hooks/useGuitarTracker';
import { Song } from '../data/songs';
import { transposeChord } from '../core/music/transpose';
import ChordDiagram from './ChordDiagram';

interface LyricStageProps {
  song: Song;
  onBack: () => void;
  onSave?: () => void;
  isSaved?: boolean;
  instrument?: 'guitar' | 'ukulele';
}

export default function LyricStage({ song, onBack, onSave, isSaved, instrument = 'guitar' }: LyricStageProps) {
  const { detectedChord, startTracker, isListening } = useGuitarTracker();
  const [currentLineIndex, setCurrentLineIndex] = useState(0);
  const [capo, setCapo] = useState(0);
  const [isAutoScrolling, setIsAutoScrolling] = useState(false);
  const [score, setScore] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  const currentLine = song.lyrics[currentLineIndex];
  const targetChord = currentLine ? transposeChord(currentLine.targetChord, capo) : '-';
  const isMatch = detectedChord === targetChord;

  // Auto-Scrolling logic
  useEffect(() => {
    if (!isAutoScrolling) return;
    const timer = setInterval(() => {
      setCurrentLineIndex(prev => {
        if (prev >= song.lyrics.length - 1) {
          setIsAutoScrolling(false);
          return prev;
        }
        return prev + 1;
      });
    }, 4000); // 4 seconds per line
    return () => clearInterval(timer);
  }, [isAutoScrolling, song.lyrics.length]);

  // Scoring Logic (Feature 4 & 6)
  useEffect(() => {
    if (isMatch && targetChord !== '-') {
      setScore(s => s + 10);
      try {
        const currentXP = parseInt(localStorage.getItem('guitartuna_xp') || '0', 10);
        localStorage.setItem('guitartuna_xp', (currentXP + 10).toString());
      } catch(e) {}
    }
  }, [isMatch, targetChord]);

  // The State Machine automatically advances the UI when the correct chord is played
  useEffect(() => {
    if (isMatch && currentLineIndex < song.lyrics.length - 1) {
      const timer = setTimeout(() => {
        setCurrentLineIndex(prev => prev + 1);
      }, 500); // Shorter delay since the DSP engine is now highly robust
      return () => clearTimeout(timer);
    }
  }, [isMatch, currentLineIndex, song.lyrics.length]);

  // Keep the active lyric centered
  useEffect(() => {
    if (containerRef.current) {
      const activeElement = containerRef.current.querySelector('[data-active="true"]');
      if (activeElement) {
        activeElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
  }, [currentLineIndex]);

  return (
    <div className="h-screen bg-[var(--color-stage-onyx)] text-white font-sans overflow-hidden flex flex-col relative w-full">
      
      {/* Start Screen Overlay */}
      <AnimatePresence>
        {!isListening && (
          <motion.div 
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 1.1, filter: "blur(10px)" }}
            transition={{ duration: 0.8 }}
            className="absolute inset-0 z-[100] flex flex-col items-center justify-center bg-[var(--color-stage-onyx)]/95 backdrop-blur-xl"
          >
            <button onClick={onBack} className="absolute top-8 left-8 text-white/50 hover:text-white transition-colors flex items-center space-x-2">
              <ArrowLeft className="w-5 h-5" />
              <span>Back to Songs</span>
            </button>
            <motion.div 
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="text-center"
            >
              <Music className="w-24 h-24 text-[var(--color-hot-magenta)] mx-auto mb-8 animate-pulse" />
              <h1 className="text-5xl font-black tracking-widest uppercase mb-4">
                {song.title} <span className="font-light text-white/50 text-4xl">| Stage</span>
              </h1>
              <p className="text-xl text-white/60 mb-12 max-w-md mx-auto">
                Play the correct chords on your guitar to advance the lyrics automatically.
                (Vocal Rejection Enabled)
              </p>
              
              <button 
                onClick={startTracker}
                className="group relative inline-flex items-center justify-center px-10 py-5 text-xl font-bold text-[var(--color-stage-onyx)] bg-[var(--color-emerald-green)] rounded-full overflow-hidden transition-all hover:scale-105 active:scale-95 shadow-[0_0_40px_rgba(80,200,120,0.4)]"
              >
                <div className="absolute inset-0 w-full h-full bg-white/20 transform -translate-x-full group-hover:translate-x-0 transition-transform duration-300 ease-out" />
                <Play className="w-6 h-6 mr-3 fill-current" />
                Start Tuning
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top Header & Chord HUD */}
      <header className="sticky top-0 z-50 bg-[var(--color-stage-onyx)]/80 backdrop-blur-md border-b border-white/10 p-6 shadow-2xl">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <button onClick={onBack} className="text-white/50 hover:text-white transition-colors p-2 -ml-2 rounded-full hover:bg-white/10">
              <ArrowLeft className="w-6 h-6" />
            </button>
            <div>
              <h1 className="text-2xl font-bold tracking-widest uppercase hidden md:block">
                {song.title} <span className="font-light text-white/50 text-xl">| Stage</span>
              </h1>
              <p className="text-sm text-[var(--color-saffron-blaze)] hidden md:block">{song.artist}</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-8">
            {/* Capo Control */}
            <div className="hidden md:flex items-center space-x-3 bg-white/5 rounded-full px-4 py-2 border border-white/10">
              <span className="text-xs text-white/50 uppercase tracking-widest mr-2">Capo</span>
              <button onClick={() => setCapo(c => c - 1)} className="hover:text-[var(--color-hot-magenta)] transition-colors"><Minus className="w-4 h-4" /></button>
              <span className="font-bold w-6 text-center">{capo > 0 ? `+${capo}` : capo}</span>
              <button onClick={() => setCapo(c => c + 1)} className="hover:text-[var(--color-hot-magenta)] transition-colors"><Plus className="w-4 h-4" /></button>
            </div>

            {/* Auto-Scroll */}
            <button 
              onClick={() => setIsAutoScrolling(!isAutoScrolling)}
              className={`hidden md:flex items-center space-x-2 px-4 py-2 rounded-full border transition-colors ${isAutoScrolling ? 'bg-[var(--color-emerald-green)] text-black border-transparent' : 'bg-transparent text-white/50 border-white/10 hover:text-white'}`}
            >
              {isAutoScrolling ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current" />}
              <span className="text-xs font-bold uppercase tracking-widest">{isAutoScrolling ? 'Auto' : 'Scroll'}</span>
            </button>

            {/* Score */}
            <div className="hidden md:flex items-center space-x-2 bg-white/5 rounded-full px-4 py-2 border border-white/10">
              <Trophy className="w-4 h-4 text-[var(--color-saffron-blaze)]" />
              <span className="font-bold text-[var(--color-saffron-blaze)]">{score}</span>
            </div>

            {/* Utility Buttons */}
            <div className="flex items-center space-x-2 border-r border-white/10 pr-6 mr-2">
              <button onClick={() => window.print()} className="p-2 text-white/50 hover:text-white transition-colors rounded-full hover:bg-white/10" title="Print Sheet">
                <Printer className="w-5 h-5" />
              </button>
              {onSave && (
                <button onClick={onSave} className={`p-2 transition-colors rounded-full hover:bg-white/10 ${isSaved ? 'text-[var(--color-hot-magenta)]' : 'text-white/50 hover:text-white'}`} title="Save to Library">
                  <Heart className={`w-5 h-5 ${isSaved ? 'fill-current' : ''}`} />
                </button>
              )}
            </div>

            <div className="text-right">
              <p className="text-xs text-white/50 uppercase tracking-widest mb-1">Target</p>
              <p className="text-xl font-bold text-[var(--color-saffron-blaze)]">{targetChord}</p>
            </div>
            
            <motion.div 
              className="w-16 h-16 rounded-full flex items-center justify-center border-4 relative"
              animate={{ 
                borderColor: isMatch ? 'var(--color-emerald-green)' : 'rgba(255, 255, 255, 0.1)',
                backgroundColor: isMatch ? 'rgba(80, 200, 120, 0.1)' : 'rgba(80, 200, 120, 0)',
                scale: isMatch ? [1, 1.1, 1] : 1
              }}
              transition={{ duration: 0.3 }}
            >
              {detectedChord ? (
                <span className={`text-2xl font-black ${isMatch ? 'text-[var(--color-emerald-green)]' : 'text-white'}`}>
                  {detectedChord}
                </span>
              ) : (
                <Mic className={`w-6 h-6 ${isListening ? 'text-white/30 animate-pulse' : 'text-white/10'}`} />
              )}
            </motion.div>
          </div>
        </div>
      </header>

      {/* Lyrics Stage Container */}
      <main className="flex-1 overflow-y-auto relative py-20 px-6 scroll-smooth" ref={containerRef}>
        <div className="max-w-4xl mx-auto space-y-16">
          {song.lyrics.map((lyric, index) => {
            const isActive = index === currentLineIndex;
            const isPast = index < currentLineIndex;

            return (
              <motion.div
                key={lyric.id}
                data-active={isActive}
                initial={{ opacity: 0, y: 30 }}
                animate={{ 
                  opacity: isActive ? 1 : (isPast ? 0.3 : 0.1),
                  y: 0,
                  scale: isActive ? 1.05 : 1
                }}
                transition={{ duration: 0.6, ease: "easeOut" }}
                className={`flex flex-col md:flex-row md:items-center justify-between p-8 rounded-2xl ${
                  isActive ? 'bg-white/5 border border-white/10 shadow-xl' : ''
                }`}
              >
                <h2 className={`text-3xl md:text-5xl font-black tracking-tight leading-tight transition-colors duration-500 ${
                  isActive && isMatch ? 'text-[var(--color-saffron-blaze)]' : 'text-white'
                }`}>
                  {lyric.text}
                </h2>
                
                <div className={`relative group mt-6 md:mt-0 px-6 py-3 rounded-xl font-bold text-2xl transition-all duration-500 min-w-[80px] text-center flex-shrink-0 cursor-help ${
                  isActive 
                    ? isMatch 
                      ? 'bg-[var(--color-emerald-green)] text-[var(--color-stage-onyx)] shadow-[0_0_40px_rgba(80,200,120,0.6)]'
                      : 'bg-white/10 text-[var(--color-saffron-blaze)]'
                    : 'bg-transparent text-white/20'
                }`}>
                  {transposeChord(lyric.targetChord, capo)}
                  {lyric.targetChord !== '-' && <ChordDiagram chord={transposeChord(lyric.targetChord, capo)} instrument={instrument} />}
                </div>
              </motion.div>
            );
          })}
          
          {currentLineIndex >= song.lyrics.length && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.5, duration: 0.8 }}
              className="text-center py-32"
            >
              <h2 className="text-5xl md:text-7xl font-black text-[var(--color-hot-magenta)]">ENCORE!</h2>
              <p className="text-white/50 mt-6 text-2xl">Brilliant performance.</p>
              <button 
                onClick={onBack}
                className="mt-8 px-8 py-3 bg-white/10 hover:bg-white/20 rounded-full font-bold text-lg transition-colors"
              >
                Play Another Song
              </button>
            </motion.div>
          )}
        </div>
      </main>
      
      {/* Ambient background lighting */}
      <div className="fixed inset-0 pointer-events-none z-[-1]">
        <motion.div 
          animate={{ opacity: isMatch ? 0.3 : 0.1 }}
          className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-[var(--color-hot-magenta)] rounded-full blur-[150px]"
        />
        <motion.div 
          animate={{ opacity: isMatch ? 0.4 : 0.1 }}
          className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-[var(--color-saffron-blaze)] rounded-full blur-[150px]"
        />
      </div>
    </div>
  );
}
