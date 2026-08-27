import React from 'react';

// Basic mapping of common chords to fingering patterns for the tooltip
// Format: 6 strings (E A D G B E). x = muted, 0 = open, number = fret
const CHORD_FINGERINGS: Record<string, string[]> = {
  'A': ['x', '0', '2', '2', '2', '0'],
  'Am': ['x', '0', '2', '2', '1', '0'],
  'C': ['x', '3', '2', '0', '1', '0'],
  'D': ['x', 'x', '0', '2', '3', '2'],
  'Dm': ['x', 'x', '0', '2', '3', '1'],
  'E': ['0', '2', '2', '1', '0', '0'],
  'Em': ['0', '2', '2', '0', '0', '0'],
  'G': ['3', '2', '0', '0', '0', '3'],
  'F': ['1', '3', '3', '2', '1', '1'],
};

const UKULELE_FINGERINGS: Record<string, string[]> = {
  'A': ['2', '1', '0', '0'],
  'Am': ['2', '0', '0', '0'],
  'C': ['0', '0', '0', '3'],
  'D': ['2', '2', '2', '0'],
  'Dm': ['2', '2', '1', '0'],
  'E': ['4', '4', '4', '2'],
  'Em': ['0', '4', '3', '2'],
  'G': ['0', '2', '3', '2'],
  'F': ['2', '0', '1', '0'],
};

interface ChordDiagramProps {
  chord: string;
  instrument?: 'guitar' | 'ukulele';
}

export default function ChordDiagram({ chord, instrument = 'guitar' }: ChordDiagramProps) {
  // Strip capos/modifiers for simple lookup, or just use exact match
  const baseChord = chord.replace(/[^a-zA-Z#]/g, '');
  
  const dict = instrument === 'ukulele' ? UKULELE_FINGERINGS : CHORD_FINGERINGS;
  const fallback = instrument === 'ukulele' ? ['x','x','x','x'] : ['x','x','x','x','x','x'];
  const labels = instrument === 'ukulele' ? 'GCEA' : 'EADGBE';
  
  const pattern = dict[chord] || dict[baseChord] || fallback;
  
  return (
    <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 bg-[var(--color-stage-onyx)] border border-white/20 rounded-xl p-4 shadow-2xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 flex flex-col items-center">
      <div className="text-white font-bold text-lg mb-2">{chord}</div>
      <div className="flex gap-2 text-white/80 font-mono">
        {pattern.map((fret, i) => (
          <div key={i} className="flex flex-col items-center gap-1">
            <span className="text-[10px] text-white/40">{labels[i]}</span>
            <div className={`w-6 h-6 flex items-center justify-center rounded-full border border-white/20 ${fret === 'x' ? 'text-red-400' : fret === '0' ? 'text-white' : 'bg-white text-black font-bold'}`}>
              {fret}
            </div>
          </div>
        ))}
      </div>
      {/* Triangle pointer */}
      <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 border-8 border-transparent border-t-[var(--color-stage-onyx)]" />
    </div>
  );
}
