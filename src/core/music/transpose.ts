const NOTES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

export function transposeChord(chord: string, semitones: number): string {
  if (!chord || chord === '-') return chord;

  // Extract the root note and the modifier (e.g., "F#m" -> "F#", "m")
  const match = chord.match(/^([A-G]#?)(.*)$/);
  if (!match) return chord; // Return as-is if unparseable

  const root = match[1];
  const modifier = match[2];

  const rootIndex = NOTES.indexOf(root);
  if (rootIndex === -1) return chord;

  // Calculate new index with wrap-around
  // Adding NOTES.length ensures no negative numbers before modulo
  const newIndex = (rootIndex + semitones + NOTES.length * 10) % NOTES.length;
  
  return NOTES[newIndex] + modifier;
}
