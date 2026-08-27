import { useState, useEffect, useRef } from 'react';
import Meyda from 'meyda';

const CHORD_PROFILES: Record<string, number[]> = {
  'Em': [0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 1], // E (4), G (7), B (11)
  'C':  [1, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0], // C (0), E (4), G (7)
  'D':  [0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 0, 0], // D (2), F# (6), A (9)
  'G':  [0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 1], // G (7), B (11), D (2)
  'Am': [1, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0], // A (9), C (0), E (4)
  'F':  [1, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0], // F (5), A (9), C (0)
};

function cosineSimilarity(A: number[], B: number[]) {
  let dotProduct = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < A.length; i++) {
    dotProduct += A[i] * B[i];
    normA += A[i] * A[i];
    normB += B[i] * B[i];
  }
  if (normA === 0 || normB === 0) return 0;
  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}

export function useGuitarTuner() {
  const [detectedChord, setDetectedChord] = useState<string | null>(null);
  const [isListening, setIsListening] = useState(false);
  
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyzerRef = useRef<any>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const isRunningRef = useRef<boolean>(false);

  const startTuner = async () => {
    if (isRunningRef.current) return;
    
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      const audioContext = new AudioContextClass();
      
      // Ensure the AudioContext is running (browsers require user gesture)
      if (audioContext.state === 'suspended') {
        await audioContext.resume();
      }
      
      audioContextRef.current = audioContext;
      const source = audioContext.createMediaStreamSource(stream);
      
      let lastChord: string | null = null;
      let debounceTimer: NodeJS.Timeout;
      isRunningRef.current = true;
      setIsListening(true);
      
      analyzerRef.current = Meyda.createMeydaAnalyzer({
        audioContext: audioContext,
        source: source,
        bufferSize: 4096,
        featureExtractors: ['chroma'],
        callback: (features: any) => {
          if (!isRunningRef.current || !features || !features.chroma) return;
          
          const chroma = features.chroma as number[];
          const energy = chroma.reduce((acc, val) => acc + val, 0);
          
          // Lowered the energy threshold (chroma vector sum can be very small)
          if (energy < 0.01) { 
            return;
          }

          let bestMatch = null;
          let highestSimilarity = -1;

          for (const [chord, profile] of Object.entries(CHORD_PROFILES)) {
            const similarity = cosineSimilarity(chroma, profile);
            if (similarity > highestSimilarity) {
              highestSimilarity = similarity;
              bestMatch = chord;
            }
          }

          // Relaxed similarity threshold slightly to account for real-world tuning
          if (highestSimilarity > 0.75 && bestMatch) {
            if (bestMatch !== lastChord) {
              lastChord = bestMatch;
              clearTimeout(debounceTimer);
              debounceTimer = setTimeout(() => {
                if (isRunningRef.current) {
                  setDetectedChord(bestMatch);
                }
              }, 100);
            }
          }
        }
      });

      analyzerRef.current.start();
    } catch (err) {
      console.error('Failed to initialize microphone or AudioContext:', err);
      setIsListening(false);
      isRunningRef.current = false;
    }
  };

  useEffect(() => {
    return () => {
      isRunningRef.current = false;
      setIsListening(false);
      if (analyzerRef.current) {
        analyzerRef.current.stop();
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
      if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
        audioContextRef.current.close();
      }
    };
  }, []);

  return { detectedChord, startTuner, isListening };
}
