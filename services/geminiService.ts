import { GoogleGenAI } from "@google/genai";
import { VocabCard } from "../types";

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const MODEL_NAME = 'gemini-2.5-flash';

/**
 * Generates vocabulary based on current trending global events.
 * Uses Gemini 2.5 Flash with Google Search Grounding.
 */
export const generateTrendingVocab = async (): Promise<VocabCard[]> => {
  try {
    const prompt = `
      Task: Search for today's top trending global news and events (politics, tech, culture, sports).
      
      Role: English Tutor for an A2 Level Student.
      
      Goal: Create a vocabulary list of exactly 10 words based on these real-world events.
      
      Requirements:
      1. Search for the latest major news headlines from today.
      2. Select 10 useful English words (CEFR Level B1 or B2) found in these news contexts.
      3. For each word, write a sentence that describes the *actual* news event where the word is relevant.
      4. Provide a definition in SIMPLE English (A2 level).
      5. Do NOT use markdown formatting (like **bold**) inside the JSON strings.
      
      Output Format:
      Return ONLY a raw JSON array. Do not include markdown formatting like \`\`\`json.
      
      Format:
      [
        {
          "word": "target word",
          "sentence": "A sentence describing the specific news event using the word.",
          "definition": "Simple English definition."
        }
      ]
    `;

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }], // Essential for getting current news
        temperature: 0.4,
      }
    });

    let jsonText = response.text || '[]';
    
    // Clean up potential Markdown formatting from the response
    jsonText = jsonText.replace(/```json\n?|```/g, '').trim();
    
    // Attempt to extract the JSON array
    const start = jsonText.indexOf('[');
    const end = jsonText.lastIndexOf(']');
    
    if (start !== -1 && end !== -1) {
      jsonText = jsonText.substring(start, end + 1);
      try {
        const parsed = JSON.parse(jsonText);
        // Basic validation
        if (Array.isArray(parsed)) {
          // Clean up potentially markdown-formatted fields from the AI response and limit to 10
          return parsed.slice(0, 10).map((item: any) => ({
            word: (item.word || '').replace(/\*\*/g, '').trim(),
            sentence: (item.sentence || '').replace(/\*\*/g, '').trim(),
            definition: (item.definition || '').replace(/\*\*/g, '').trim()
          }));
        }
      } catch (parseError) {
        console.error("JSON Parse Error", parseError);
      }
    }
    
    console.warn("Failed to parse valid JSON from model response", jsonText);
    return [];

  } catch (error) {
    console.error("Error generating trending vocab:", error);
    throw new Error("Failed to retrieve trending news. Please check your API Key and internet connection.");
  }
};