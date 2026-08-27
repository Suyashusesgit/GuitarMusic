export type Difficulty = 'Beginner' | 'Intermediate' | 'Pro';
export type Genre = 'Bollywood' | 'Pop' | 'Rock' | 'Acoustic';

export interface LyricLine {
  id: number;
  text: string;
  targetChord: string;
}

export interface Song {
  id: string;
  title: string;
  artist: string;
  difficulty: Difficulty;
  genre: Genre;
  coverColor: string;
  lyrics: LyricLine[];
}

export const SONGS: Song[] = [
  {
    id: "wonderwall",
    title: "Wonderwall",
    artist: "Oasis",
    difficulty: "Beginner",
    genre: "Rock",
    coverColor: "from-yellow-600 to-green-900",
    lyrics: [
      { id: 1, text: "Today is gonna be the day", targetChord: "Em" },
      { id: 2, text: "That they're gonna throw it back to you", targetChord: "G" },
      { id: 3, text: "By now you should've somehow", targetChord: "D" },
      { id: 4, text: "Realized what you gotta do", targetChord: "A" },
      { id: 5, text: "I don't believe that anybody", targetChord: "C" },
      { id: 6, text: "Feels the way I do", targetChord: "D" },
      { id: 7, text: "About you now", targetChord: "A" },
      { id: 8, text: "Backbeat, the word is on the street", targetChord: "Em" },
      { id: 9, text: "That the fire in your heart is out", targetChord: "G" },
      { id: 10, text: "I'm sure you've heard it all before", targetChord: "D" },
      { id: 11, text: "But you never really had a doubt", targetChord: "A" },
      { id: 12, text: "I don't believe that anybody", targetChord: "C" },
      { id: 13, text: "Feels the way I do", targetChord: "D" },
      { id: 14, text: "About you now", targetChord: "A" },
      { id: 15, text: "And all the roads we have to walk are winding", targetChord: "C" },
      { id: 16, text: "And all the lights that lead us there are blinding", targetChord: "D" },
      { id: 17, text: "There are many things that I", targetChord: "C" },
      { id: 18, text: "Would like to say to you", targetChord: "G" },
      { id: 19, text: "But I don't know how", targetChord: "Em" },
      { id: 20, text: "Because maybe", targetChord: "C" },
      { id: 21, text: "You're gonna be the one that saves me", targetChord: "Em" },
      { id: 22, text: "And after all", targetChord: "C" },
      { id: 23, text: "You're my wonderwall", targetChord: "Em" }
    ]
  },
  {
    id: "let-it-be",
    title: "Let It Be",
    artist: "The Beatles",
    difficulty: "Beginner",
    genre: "Rock",
    coverColor: "from-purple-500 to-indigo-900",
    lyrics: [
      { id: 1, text: "When I find myself in times of trouble", targetChord: "C" },
      { id: 2, text: "Mother Mary comes to me", targetChord: "G" },
      { id: 3, text: "Speaking words of wisdom", targetChord: "Am" },
      { id: 4, text: "Let it be", targetChord: "F" },
      { id: 5, text: "And in my hour of darkness", targetChord: "C" },
      { id: 6, text: "She is standing right in front of me", targetChord: "G" },
      { id: 7, text: "Speaking words of wisdom", targetChord: "Am" },
      { id: 8, text: "Let it be", targetChord: "F" },
      { id: 9, text: "Let it be, let it be", targetChord: "Am" },
      { id: 10, text: "Let it be, let it be", targetChord: "G" },
      { id: 11, text: "Whisper words of wisdom", targetChord: "F" },
      { id: 12, text: "Let it be", targetChord: "C" },
      { id: 13, text: "And when the broken hearted people", targetChord: "C" },
      { id: 14, text: "Living in the world agree", targetChord: "G" },
      { id: 15, text: "There will be an answer", targetChord: "Am" },
      { id: 16, text: "Let it be", targetChord: "F" },
      { id: 17, text: "For though they may be parted", targetChord: "C" },
      { id: 18, text: "There is still a chance that they will see", targetChord: "G" },
      { id: 19, text: "There will be an answer", targetChord: "Am" },
      { id: 20, text: "Let it be", targetChord: "F" }
    ]
  },
  {
    id: "perfect",
    title: "Perfect",
    artist: "Ed Sheeran",
    difficulty: "Beginner",
    genre: "Pop",
    coverColor: "from-pink-500 to-rose-900",
    lyrics: [
      { id: 1, text: "I found a love for me", targetChord: "G" },
      { id: 2, text: "Darling just dive right in", targetChord: "Em" },
      { id: 3, text: "And follow my lead", targetChord: "C" },
      { id: 4, text: "Well I found a girl beautiful and sweet", targetChord: "D" },
      { id: 5, text: "I never knew you were the someone waiting for me", targetChord: "G" },
      { id: 6, text: "Cause we were just kids when we fell in love", targetChord: "G" },
      { id: 7, text: "Not knowing what it was", targetChord: "Em" },
      { id: 8, text: "I will not give you up this time", targetChord: "C" },
      { id: 9, text: "But darling, just kiss me slow", targetChord: "G" },
      { id: 10, text: "Your heart is all I own", targetChord: "Em" },
      { id: 11, text: "And in your eyes you're holding mine", targetChord: "C" },
      { id: 12, text: "Baby, I'm dancing in the dark", targetChord: "Em" },
      { id: 13, text: "With you between my arms", targetChord: "C" },
      { id: 14, text: "Barefoot on the grass", targetChord: "G" },
      { id: 15, text: "Listening to our favorite song", targetChord: "D" },
      { id: 16, text: "When you said you looked a mess", targetChord: "Em" },
      { id: 17, text: "I whispered underneath my breath", targetChord: "C" },
      { id: 18, text: "But you heard it, darling, you look perfect tonight", targetChord: "G" }
    ]
  },
  {
    id: "kabira",
    title: "Kabira",
    artist: "Tochi Raina, Rekha Bhardwaj",
    difficulty: "Beginner",
    genre: "Bollywood",
    coverColor: "from-amber-600 to-orange-900",
    lyrics: [
      { id: 1, text: "Kaisi teri khudgarzi", targetChord: "D" },
      { id: 2, text: "Na dhoop chune na chhaanv", targetChord: "G" },
      { id: 3, text: "Kaisi teri khudgarzi", targetChord: "D" },
      { id: 4, text: "Kisi thaur tike na paon", targetChord: "G" },
      { id: 5, text: "Re Kabira maan jaa", targetChord: "C" },
      { id: 6, text: "Re Fakeera yun na ja", targetChord: "F" },
      { id: 7, text: "Aaja tujhko pukaare teri parchhaaiyan", targetChord: "C" },
      { id: 8, text: "Re Kabira maan ja", targetChord: "G" },
      { id: 9, text: "Re Fakeera yun na ja", targetChord: "F" },
      { id: 10, text: "Aaja tujhko pukaare teri parchhaaiyan", targetChord: "C" },
      { id: 11, text: "Tooti chaarpai wohi", targetChord: "D" },
      { id: 12, text: "Thandi purvaai rasta dekhe", targetChord: "G" },
      { id: 13, text: "Doodhon ki malaai wohi", targetChord: "D" },
      { id: 14, text: "Mitti ki suraahi rasta dekhe", targetChord: "G" },
      { id: 15, text: "Kaisi teri khudgarzi", targetChord: "C" },
      { id: 16, text: "Lab namak rame na ghaav", targetChord: "F" },
      { id: 17, text: "Kaisi teri khudgarzi", targetChord: "C" },
      { id: 18, text: "Kisi thaur tike na paav", targetChord: "G" },
      { id: 19, text: "Re Kabira maan jaa", targetChord: "C" },
      { id: 20, text: "Re Fakeera yun na ja", targetChord: "F" }
    ]
  }
];
