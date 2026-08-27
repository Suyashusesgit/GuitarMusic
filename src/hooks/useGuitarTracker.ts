import { useState, useEffect, useRef } from 'react';
import Meyda from 'meyda';
import { yin, getClosestString } from '../core/audio/yinPitch';
import { matchChord } from '../core/audio/chordMatcher';

export function useGuitarTracker() {
  const [detectedChord, setDetectedChord] = useState<string | null>(null);
  const [isListening, setIsListening] = useState(false);
  
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyzerRef = useRef<any>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const isRunningRef = useRef<boolean>(false);

  const startTracker = async () => {
    if (isRunningRef.current) return;
    
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
      streamRef.current = stream;
      
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      const audioContext = new AudioContextClass();
      
      if (audioContext.state === 'suspended') {
        await audioContext.resume();
      }
      
      audioContextRef.current = audioContext;
      const source = audioContext.createMediaStreamSource(stream);
      
      // 1. High-Pass Filter: Cuts out low frequency vocal rumbles, mic thumps, and room noise.
      // Set to 80Hz since a Guitar's low E string is ~82.41Hz.
      const highpassFilter = audioContext.createBiquadFilter();
      highpassFilter.type = 'highpass';
      highpassFilter.frequency.value = 80; 
      
      source.connect(highpassFilter);
      
      let previousRms = 0;
      let confirmedChord: string | null = null;
      
      // State Machine for Debouncing & Transient Gates
      let chordBuffer: string[] = [];
      let isGateOpen = false;
      let gateTimer: NodeJS.Timeout;

      isRunningRef.current = true;
      setIsListening(true);
      
      analyzerRef.current = Meyda.createMeydaAnalyzer({
        audioContext: audioContext,
        source: highpassFilter, // Extract features AFTER the filter
        bufferSize: 4096, // ~93ms frames at 44.1kHz
        featureExtractors: ['chroma', 'rms'],
        windowingFunction: 'hanning', // 2. Windowing: Reduces spectral leakage for cleaner FFT
        callback: (features: any) => {
          if (!isRunningRef.current || !features) return;
          
          const rms = features.rms;
          const chroma = features.chroma as number[];
          
          // 3. Transient Detector (Attack vs Sustain)
          // Guitars have sharp attacks (RMS spikes rapidly). Vocals are continuous.
          const isTransient = rms > 0.005 && rms > previousRms * 1.4;
          previousRms = rms;

          // Open the "evaluation gate" when a strum hits, keep it open briefly
          if (isTransient) {
            isGateOpen = true;
            clearTimeout(gateTimer);
            // Gate stays open for 300ms after the strum to capture the sustain
            gateTimer = setTimeout(() => { isGateOpen = false; }, 300);
          }

          // Only process chords if the strum gate is open (rejects singing in between strums)
          if (isGateOpen && rms > 0.005) {
            const rawChord = matchChord(chroma, 0.85); // Strict 85% cosine similarity
            
            if (rawChord) {
              chordBuffer.push(rawChord);
              // Maintain buffer of last 2 frames (~185ms of audio context)
              if (chordBuffer.length > 2) chordBuffer.shift();
              
              // 4. Debounce / Confidence Threshold
              // Must be detected consistently across frames to prevent false vocal triggers
              const isConsistent = chordBuffer.length === 2 && chordBuffer[0] === chordBuffer[1];
              
              if (isConsistent && rawChord !== confirmedChord) {
                confirmedChord = rawChord;
                setDetectedChord(rawChord);
              }
            } else {
              chordBuffer = []; // Flush buffer on messy frames
            }
          }
        }
      });

      analyzerRef.current.start();
    } catch (err) {
      console.error('Failed to initialize microphone:', err);
      setIsListening(false);
      isRunningRef.current = false;
    }
  };

  useEffect(() => {
    return () => {
      isRunningRef.current = false;
      setIsListening(false);
      if (analyzerRef.current) analyzerRef.current.stop();
      if (streamRef.current) streamRef.current.getTracks().forEach(track => track.stop());
      if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
        audioContextRef.current.close();
      }
    };
  }, []);

  return { detectedChord, startTracker, isListening };
}
