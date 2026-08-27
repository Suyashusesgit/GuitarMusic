export function yin(buffer: Float32Array, sampleRate: number): number | null {
  const threshold = 0.15; // Tuned for noisy environments
  const halfBufferSize = Math.floor(buffer.length / 2);
  const yinBuffer = new Float32Array(halfBufferSize);

  // Step 1: Difference function
  for (let t = 0; t < halfBufferSize; t++) {
    yinBuffer[t] = 0;
  }
  for (let t = 1; t < halfBufferSize; t++) {
    for (let i = 0; i < halfBufferSize; i++) {
      const delta = buffer[i] - buffer[i + t];
      yinBuffer[t] += delta * delta;
    }
  }

  // Step 2: Cumulative mean normalized difference function
  let runningSum = 0;
  yinBuffer[0] = 1;
  for (let t = 1; t < halfBufferSize; t++) {
    runningSum += yinBuffer[t];
    yinBuffer[t] = yinBuffer[t] * t / runningSum;
  }

  // Step 3: Absolute threshold
  let tau = -1;
  for (let t = 2; t < halfBufferSize; t++) {
    if (yinBuffer[t] < threshold) {
      while (t + 1 < halfBufferSize && yinBuffer[t + 1] < yinBuffer[t]) {
        t++;
      }
      tau = t;
      break;
    }
  }

  if (tau === -1) {
    // If no strict pitch found under threshold, fallback to global minimum
    let minVal = Infinity;
    for (let t = 2; t < halfBufferSize; t++) {
      if (yinBuffer[t] < minVal) {
        minVal = yinBuffer[t];
        tau = t;
      }
    }
    // Reject if even the minimum is too noisy
    if (minVal > 0.5) return null; 
  }

  // Step 4: Parabolic interpolation for sub-sample precision
  let betterTau = tau;
  if (tau > 0 && tau < halfBufferSize - 1) {
    const s0 = yinBuffer[tau - 1];
    const s1 = yinBuffer[tau];
    const s2 = yinBuffer[tau + 1];
    
    // Protect against division by zero in interpolation
    const denominator = 2 * s1 - s2 - s0;
    if (denominator !== 0) {
      const adjustment = 0.5 * (s2 - s0) / denominator;
      betterTau = tau + adjustment;
    }
  }

  const pitchInHz = sampleRate / betterTau;
  
  // Sanity check for guitar range (E2 is ~82Hz, High E is ~330Hz, let's allow up to 1000Hz for harmonics)
  if (pitchInHz < 60 || pitchInHz > 1000) return null;

  return pitchInHz;
}

export function frequencyToCents(frequency: number, targetFrequency: number): number {
  return 1200 * Math.log2(frequency / targetFrequency);
}

export const TUNINGS = {
  standard: [
    { note: 'E2', freq: 82.41 },
    { note: 'A2', freq: 110.00 },
    { note: 'D3', freq: 146.83 },
    { note: 'G3', freq: 196.00 },
    { note: 'B3', freq: 246.94 },
    { note: 'E4', freq: 329.63 },
  ],
  dropD: [
    { note: 'D2', freq: 73.42 },
    { note: 'A2', freq: 110.00 },
    { note: 'D3', freq: 146.83 },
    { note: 'G3', freq: 196.00 },
    { note: 'B3', freq: 246.94 },
    { note: 'E4', freq: 329.63 },
  ],
  halfStepDown: [
    { note: 'D#2', freq: 77.78 },
    { note: 'G#2', freq: 103.83 },
    { note: 'C#3', freq: 138.59 },
    { note: 'F#3', freq: 185.00 },
    { note: 'A#3', freq: 233.08 },
    { note: 'D#4', freq: 311.13 },
  ],
  ukuleleStandard: [
    { note: 'G4', freq: 392.00 },
    { note: 'C4', freq: 261.63 },
    { note: 'E4', freq: 329.63 },
    { note: 'A4', freq: 440.00 },
  ]
};

export type TuningType = keyof typeof TUNINGS;

export function getClosestString(freq: number, tuning: TuningType = 'standard') {
  const strings = TUNINGS[tuning];
  let closest = strings[0];
  let minDiff = Math.abs(frequencyToCents(freq, strings[0].freq));
  
  for (let i = 1; i < strings.length; i++) {
    const diff = Math.abs(frequencyToCents(freq, strings[i].freq));
    if (diff < minDiff) {
      minDiff = diff;
      closest = strings[i];
    }
  }
  return closest;
}
