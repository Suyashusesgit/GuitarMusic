import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGuitarTracker } from '../hooks/useGuitarTracker';
import { Trophy, Zap, Guitar } from 'lucide-react';
import ChordDiagram from './ChordDiagram';

const GAME_CHORDS = ['E', 'A', 'D', 'G', 'C', 'Am', 'Em', 'Dm'];

export default function GamesStage({ instrument = 'guitar' }: { instrument?: 'guitar' | 'ukulele' }) {
  const { detectedChord, startTracker, isListening } = useGuitarTracker();
  const [target, setTarget] = useState('E');
  const [streak, setStreak] = useState(0);
  const [score, setScore] = useState(0);

  const isMatch = detectedChord === target;

  useEffect(() => {
    if (isMatch) {
      setScore(s => s + 50);
      setStreak(s => s + 1);
      
      try {
        const xp = parseInt(localStorage.getItem('guitartuna_xp') || '0', 10);
        localStorage.setItem('guitartuna_xp', (xp + 50).toString());
      } catch(e) {}

      // Pick a new chord, avoiding the same one
      setTimeout(() => {
        let newTarget;
        do {
          newTarget = GAME_CHORDS[Math.floor(Math.random() * GAME_CHORDS.length)];
        } while (newTarget === target);
        setTarget(newTarget);
      }, 500);
    }
  }, [isMatch, target]);

  return (
    <div className="flex-1 flex flex-col relative h-full pt-10">
      
      {/* Game HUD */}
      <div className="px-12 flex justify-between items-center max-w-4xl mx-auto w-full mb-12">
        <div className="flex items-center space-x-3 bg-white/5 px-6 py-3 rounded-2xl border border-white/10">
          <Zap className={`w-6 h-6 ${streak > 3 ? 'text-yellow-400 fill-current animate-pulse' : 'text-white/20'}`} />
          <div>
            <div className="text-[10px] uppercase tracking-widest text-white/50">Streak</div>
            <div className="text-xl font-bold">{streak}</div>
          </div>
        </div>

        <div className="flex items-center space-x-3 bg-white/5 px-6 py-3 rounded-2xl border border-white/10">
          <Trophy className="w-6 h-6 text-[var(--color-saffron-blaze)]" />
          <div>
            <div className="text-[10px] uppercase tracking-widest text-white/50">Score</div>
            <div className="text-xl font-bold text-[var(--color-saffron-blaze)]">{score}</div>
          </div>
        </div>
      </div>

      {/* Main Play Area */}
      <div className="flex-1 flex flex-col items-center justify-center relative">
        <AnimatePresence mode="wait">
          {!isListening ? (
            <motion.div 
              key="start"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.1 }}
              className="text-center"
            >
              <Guitar className="w-24 h-24 text-[var(--color-hot-magenta)] mx-auto mb-8" />
              <h2 className="text-4xl font-black mb-4 uppercase tracking-widest">Chord Master</h2>
              <p className="text-white/50 max-w-sm mx-auto mb-8">Play the chord shown on the screen to blast it and earn XP!</p>
              <button 
                onClick={startTracker}
                className="px-12 py-4 bg-[var(--color-emerald-green)] text-black font-bold rounded-full hover:scale-105 transition-transform shadow-[0_0_40px_rgba(80,200,120,0.4)]"
              >
                START GAME
              </button>
            </motion.div>
          ) : (
            <motion.div
              key="play"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center relative w-full flex flex-col items-center justify-center"
            >
              <div className="text-white/50 uppercase tracking-widest mb-4">Play this chord</div>
              
              {/* Target Chord Card */}
              <motion.div 
                key={target}
                initial={{ y: -50, opacity: 0 }}
                animate={{ 
                  y: 0, 
                  opacity: 1,
                  scale: isMatch ? 1.1 : 1,
                  borderColor: isMatch ? 'var(--color-emerald-green)' : 'rgba(255,255,255,0.1)'
                }}
                className={`relative group w-64 h-64 flex flex-col items-center justify-center rounded-3xl border-4 transition-colors duration-300 ${isMatch ? 'bg-[var(--color-emerald-green)]/20 shadow-[0_0_100px_rgba(80,200,120,0.4)]' : 'bg-white/5 shadow-2xl'}`}
              >
                <span className={`text-8xl font-black ${isMatch ? 'text-[var(--color-emerald-green)]' : 'text-white'}`}>{target}</span>
                <div className="mt-8">
                  <ChordDiagram chord={target} instrument={instrument} />
                </div>
              </motion.div>

              {/* Detected HUD */}
              <div className="mt-16 text-center">
                <div className="text-white/20 text-sm tracking-widest mb-2 uppercase">Hearing</div>
                <div className="text-3xl font-bold font-mono text-white/80">{detectedChord || '-'}</div>
              </div>

            </motion.div>
          )}
        </AnimatePresence>
      </div>

    </div>
  );
}
