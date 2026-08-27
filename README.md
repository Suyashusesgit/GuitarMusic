# GuitarTuna PRO

An advanced, browser-based, AI-powered acoustic guitar tracker and gamified chord learner. Built with Next.js, Framer Motion, and raw Web Audio DSP.

## 🚀 The Architecture

This application strictly adheres to Clean Architecture, decoupling heavy Digital Signal Processing (DSP) mathematics from the UI rendering layer.

### The DSP Engine (src/core/audio)
GuitarTuna PRO does not rely on simple volume thresholds. It utilizes a custom audio pipeline to reject vocals and background noise while accurately tracking acoustic guitar chords:

1. **High-Pass Filtering**: Web Audio `BiquadFilterNode` at 80Hz aggressively cuts vocal rumbles, mic thumps, and room noise, preserving the fundamental frequencies of standard guitar tuning.
2. **Hanning Windowing**: Spectral leakage is minimized via Hanning window functions before FFT calculation.
3. **Transient Detection**: The engine isolates the sharp attack (RMS spikes) of a guitar strum versus the continuous sustain of human vocals, opening an "evaluation gate" for a precise 300ms window.
4. **Cosine Similarity Chroma Matching**: Extracting 12-bin chromagrams and measuring them against strict target profiles (`chordMatcher.ts`).

### Project Structure
* `src/core/audio/` - Pure TS DSP mathematics, FFT, and YIN pitch detection.
* `src/core/music/` - Pure TS transposition and chord shifting logic.
* `src/hooks/` - React boundaries that interface Web Audio streams with the Core DSP.
* `src/components/` - Dumb, highly optimized Framer Motion UI components.
* `src/data/` - Typed JSON structures for the local song library.

## 🛠 Setup & Run

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Configure AI**
   Copy `.env.local.example` to `.env.local` and add your Gemini API Key.
   ```
   GEMINI_API_KEY=your_key_here
   ```

3. **Start Development Server**
   ```bash
   npm run dev
   ```

Open [http://localhost:3000](http://localhost:3000) with your browser. **Note: A microphone is required to use the Stage and Gamification features.**
