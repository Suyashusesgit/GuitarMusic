import { NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

// Initialize the Gemini SDK
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

export async function POST(request: Request) {
  try {
    const { query } = await request.json();

    if (!query) {
      return NextResponse.json({ error: 'Query is required' }, { status: 400 });
    }

    if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'your_api_key_here') {
      return NextResponse.json({ 
        error: 'API Key missing. Please add your GEMINI_API_KEY to .env.local and restart the server.' 
      }, { status: 500 });
    }

    const model = genAI.getGenerativeModel({ 
      model: 'gemini-3.6-flash',
      generationConfig: { responseMimeType: 'application/json' }
    });

    const prompt = `
You are a master musician and developer. The user wants the chords and lyrics for the song: "${query}".
CRITICAL INSTRUCTION: You MUST generate the FULL, ENTIRE song from the very first verse to the final outro. Do NOT truncate or shorten the lyrics under any circumstances. Every single verse, chorus, and bridge must be included.

Return ONLY a valid JSON object matching this exact TypeScript interface. Do not include markdown formatting like \`\`\`json.
Make sure the chords are accurate and placed on the correct lyric lines. 
For lines with no chord change, use "-".

interface LyricLine {
  id: number;
  text: string;
  targetChord: string;
}

interface Song {
  id: string;
  title: string;
  artist: string;
  difficulty: "Beginner" | "Intermediate" | "Pro";
  genre: "Pop" | "Rock" | "Bollywood" | "Acoustic";
  coverColor: string; // Provide a Tailwind gradient string like "from-blue-500 to-purple-800"
  lyrics: LyricLine[];
}

Return ONLY the raw JSON object.
`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    let text = response.text();
    
    // Clean up potential markdown formatting if the LLM ignores instructions
    if (text.startsWith('```json')) {
      text = text.replace(/```json\n/, '').replace(/\n```$/, '');
    }
    if (text.startsWith('```')) {
      text = text.replace(/```\n/, '').replace(/\n```$/, '');
    }

    const songData = JSON.parse(text);

    return NextResponse.json(songData);

  } catch (error: any) {
    console.error('Gemini API Error:', error);
    return NextResponse.json({ error: error.message || 'Failed to generate song' }, { status: 500 });
  }
}
