import { useState, useEffect, useRef } from 'react';
import { yin, getClosestString, frequencyToCents, TuningType } from '../core/audio/yinPitch';

export interface TunerState {
  note: string;
  cents: number;
  frequency: number;
  isActive: boolean;
}

export function useProTuner(tuning: TuningType = 'standard', noiseThreshold: number = 0.01) {
  const [tunerState, setTunerState] = useState<TunerState>({
    note: '-',
    cents: 0,
    frequency: 0,
    isActive: false,
  });

  const audioContextRef = useRef<AudioContext | null>(null);
  const analyzerRef = useRef<AnalyserNode | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const animationFrameRef = useRef<number>(0);
  const isRunningRef = useRef(false);

  const startTuner = async () => {
    if (isRunningRef.current) return;
    
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      const audioContext = new AudioContextClass();
      audioContextRef.current = audioContext;
      
      if (audioContext.state === 'suspended') {
        await audioContext.resume();
      }

      const source = audioContext.createMediaStreamSource(stream);
      const analyzer = audioContext.createAnalyser();
      analyzer.fftSize = 4096; // 4096 provides high resolution for low frequencies
      source.connect(analyzer);
      analyzerRef.current = analyzer;

      isRunningRef.current = true;
      setTunerState(prev => ({ ...prev, isActive: true }));

      const bufferLength = analyzer.fftSize;
      const dataArray = new Float32Array(bufferLength);
      
      const sampleRate = audioContext.sampleRate;

      // Smoothing buffer to prevent erratic needle jumping
      let centsBuffer: number[] = [];

      const updateTuner = () => {
        if (!isRunningRef.current || !analyzerRef.current) return;

        analyzerRef.current.getFloatTimeDomainData(dataArray);

        // Calculate RMS to gate noise
        let rms = 0;
        for (let i = 0; i < bufferLength; i++) {
          rms += dataArray[i] * dataArray[i];
        }
        rms = Math.sqrt(rms / bufferLength);

        if (rms > noiseThreshold) {
          const pitch = yin(dataArray, sampleRate);
          
          if (pitch !== null) {
            const closest = getClosestString(pitch, tuning);
            const cents = frequencyToCents(pitch, closest.freq);
            
            // Apply a median filter for stability
            centsBuffer.push(cents);
            if (centsBuffer.length > 5) centsBuffer.shift();
            
            const sortedCents = [...centsBuffer].sort((a, b) => a - b);
            const medianCents = sortedCents[Math.floor(sortedCents.length / 2)];

            setTunerState({
              note: closest.note,
              cents: medianCents,
              frequency: pitch,
              isActive: true,
            });
          }
        }

        animationFrameRef.current = requestAnimationFrame(updateTuner);
      };

      updateTuner();
    } catch (err) {
      console.error('Microphone access denied or error:', err);
      isRunningRef.current = false;
      setTunerState(prev => ({ ...prev, isActive: false }));
    }
  };

  const stopTuner = () => {
    isRunningRef.current = false;
    cancelAnimationFrame(animationFrameRef.current);
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
    }
    if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
      audioContextRef.current.close();
    }
    setTunerState({ note: '-', cents: 0, frequency: 0, isActive: false });
  };

  useEffect(() => {
    return stopTuner;
  }, []);

  return { tunerState, startTuner, stopTuner };
}
