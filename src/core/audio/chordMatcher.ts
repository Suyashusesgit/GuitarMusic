export const CHORD_PROFILES: Record<string, number[]> = {
  // Major Chords (1, 3, 5)
  'C':  [1, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0],
  'C#': [0, 1, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0],
  'D':  [0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 0, 0],
  'D#': [0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 0],
  'E':  [0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1],
  'F':  [1, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0],
  'F#': [0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0],
  'G':  [0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 1],
  'G#': [1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0],
  'A':  [0, 1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0],
  'A#': [0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 1, 0],
  'B':  [0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 1],

  // Minor Chords (1, b3, 5)
  'Cm':  [1, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0],
  'C#m': [0, 1, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0],
  'Dm':  [0, 0, 1, 0, 0, 1, 0, 0, 0, 1, 0, 0],
  'D#m': [0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 1, 0],
  'Em':  [0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 1],
  'Fm':  [1, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0],
  'F#m': [0, 1, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0],
  'Gm':  [0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 1, 0],
  'G#m': [0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 1],
  'Am':  [1, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0],
  'A#m': [0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0],
  'Bm':  [0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 1]
};

// Cosine similarity
export function getSimilarity(vecA: number[], vecB: number[]) {
  let dotProduct = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < 12; i++) {
    dotProduct += vecA[i] * vecB[i];
    normA += vecA[i] * vecA[i];
    normB += vecB[i] * vecB[i];
  }
  if (normA === 0 || normB === 0) return 0;
  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}

export function matchChord(chroma: number[], threshold: number = 0.85): string | null {
  let bestMatch = null;
  let maxSimilarity = -1;

  for (const [chordName, profile] of Object.entries(CHORD_PROFILES)) {
    const similarity = getSimilarity(chroma, profile);
    if (similarity > maxSimilarity) {
      maxSimilarity = similarity;
      bestMatch = chordName;
    }
  }

  if (maxSimilarity >= threshold) {
    return bestMatch;
  }
  return null;
}
