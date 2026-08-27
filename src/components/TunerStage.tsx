import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Mic, MicOff, Settings2 } from 'lucide-react';
import { useProTuner } from '../hooks/useProTuner';
import { TuningType } from '../core/audio/yinPitch';

export default function TunerStage({ instrument = 'guitar' }: { instrument?: 'guitar' | 'ukulele' }) {
  const [tuning, setTuning] = useState<TuningType>('standard');
  const [noiseThreshold, setNoiseThreshold] = useState(0.01);
  
  // Force Ukulele tuning if selected
  const activeTuning = instrument === 'ukulele' ? 'ukuleleStandard' : tuning;
  
  const { tunerState, startTuner, stopTuner } = useProTuner(activeTuning, noiseThreshold);
  const { note, cents, isActive } = tunerState;

  // Clamp cents between -50 and 50 for the dial display
  const displayCents = Math.max(-50, Math.min(50, cents));
  const isTuned = isActive && Math.abs(cents) <= 3;

  return (
    <div className="flex-1 flex flex-col items-center justify-center relative overflow-hidden">
      
      {/* HUD Details */}
      <div className="text-center mb-16 z-10">
        <motion.h1 
          className={`text-8xl font-black mb-4 transition-colors duration-300 ${isTuned ? 'text-[var(--color-emerald-green)]' : 'text-white'}`}
          animate={{ scale: isTuned ? 1.1 : 1 }}
        >
          {note}
        </motion.h1>
        
        <p className="text-2xl text-white/50 font-mono tracking-widest">
          {isActive ? `${cents > 0 ? '+' : ''}${Math.round(cents)} CENTS` : 'WAITING...'}
        </p>
      </div>

      {/* Radial Tuner Dial */}
      <div className="relative w-80 h-80 flex items-center justify-center z-10">
        {/* Background Track */}
        <div className="absolute inset-0 rounded-full border-[12px] border-white/5" />
        
        {/* Tuned Target Area (Top Center) */}
        <div className={`absolute top-0 w-4 h-8 -mt-4 rounded-full transition-colors duration-300 ${isTuned ? 'bg-[var(--color-emerald-green)] shadow-[0_0_20px_var(--color-emerald-green)]' : 'bg-white/20'}`} />

        {/* Needle */}
        <motion.div
          className="absolute inset-0"
          animate={{ rotate: displayCents * 1.5 }} // Maps -50..50 cents to -75..75 degrees
          transition={{ type: 'spring', damping: 20, stiffness: 300, mass: 0.5 }}
        >
          <div className={`absolute top-4 left-1/2 -ml-1.5 w-3 h-32 rounded-full origin-bottom transition-colors duration-300 ${isTuned ? 'bg-[var(--color-emerald-green)]' : 'bg-[var(--color-hot-magenta)]'}`} />
        </motion.div>
        
        {/* Center Hub Button */}
        <button
          onClick={isActive ? stopTuner : startTuner}
          className={`absolute w-24 h-24 rounded-full flex items-center justify-center shadow-2xl transition-all duration-300 z-20 ${isActive ? 'bg-white/10 hover:bg-white/20' : 'bg-[var(--color-emerald-green)] text-[var(--color-stage-onyx)] hover:scale-105'}`}
        >
          {isActive ? <MicOff className="w-8 h-8 text-white/50" /> : <Mic className="w-8 h-8 fill-current" />}
        </button>
      </div>

      {/* Ambient Glow */}
      <motion.div 
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full blur-[120px] pointer-events-none z-0 transition-colors duration-500"
        animate={{ 
          backgroundColor: isActive 
            ? (isTuned ? 'rgba(80, 200, 120, 0.15)' : 'rgba(255, 62, 165, 0.1)')
            : 'rgba(255, 255, 255, 0.02)'
        }}
      />

      {/* Advanced Settings Bar */}
      <div className="absolute bottom-8 left-0 right-0 px-8 flex flex-col md:flex-row items-center justify-between gap-6 z-20 max-w-4xl mx-auto">
        
        {/* Alternative Tunings (Feature 7) */}
        <div className={`flex items-center space-x-4 bg-white/5 px-6 py-3 rounded-2xl border border-white/10 backdrop-blur-md ${instrument === 'ukulele' ? 'opacity-50 pointer-events-none' : ''}`}>
          <label className="text-sm font-bold tracking-widest text-white/50 uppercase">Tuning</label>
          <select 
            value={activeTuning} 
            onChange={(e) => setTuning(e.target.value as TuningType)}
            className="bg-transparent text-white font-bold text-lg outline-none cursor-pointer"
            disabled={instrument === 'ukulele'}
          >
            {instrument === 'ukulele' ? (
              <option value="ukuleleStandard" className="bg-[#0A0A0A]">Standard (GCEA)</option>
            ) : (
              <>
                <option value="standard" className="bg-[#0A0A0A]">Standard (EADGBE)</option>
                <option value="dropD" className="bg-[#0A0A0A]">Drop D (DADGBE)</option>
                <option value="halfStepDown" className="bg-[#0A0A0A]">Half-Step Down</option>
              </>
            )}
          </select>
        </div>

        {/* Noise Gate Calibration (Feature 8) */}
        <div className="flex items-center space-x-4 bg-white/5 px-6 py-3 rounded-2xl border border-white/10 backdrop-blur-md flex-1 w-full md:w-auto max-w-sm">
          <Settings2 className="w-5 h-5 text-white/50" />
          <div className="flex-1">
            <div className="flex justify-between mb-1">
              <span className="text-xs font-bold tracking-widest text-white/50 uppercase">Noise Gate</span>
              <span className="text-xs font-mono text-[var(--color-emerald-green)]">{(noiseThreshold * 100).toFixed(1)}%</span>
            </div>
            <input 
              type="range" 
              min="0.001" 
              max="0.05" 
              step="0.001" 
              value={noiseThreshold}
              onChange={(e) => setNoiseThreshold(parseFloat(e.target.value))}
              className="w-full h-1 bg-white/20 rounded-lg appearance-none cursor-pointer accent-[var(--color-emerald-green)]"
            />
          </div>
        </div>

      </div>
    </div>
  );
}
