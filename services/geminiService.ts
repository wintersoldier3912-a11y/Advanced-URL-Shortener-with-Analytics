import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateSmartAliases = async (originalUrl: string): Promise<string[]> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `I am building a URL shortener. 
      Analyze this URL: "${originalUrl}".
      Suggest 3 short, catchy, and relevant custom aliases (max 15 characters, no spaces, use hyphens if needed).
      Return ONLY a JSON array of strings. Do not include markdown code blocks.`,
      config: {
        responseMimeType: 'application/json',
      }
    });

    const text = response.text;
    if (!text) return [];
    
    // Clean up potential markdown formatting if the model slips up, though JSON mode should prevent it
    const cleanText = text.replace(/```json/g, '').replace(/```/g, '').trim();
    const suggestions = JSON.parse(cleanText);
    
    if (Array.isArray(suggestions)) {
      return suggestions;
    }
    return [];
  } catch (error) {
    console.error("Failed to generate aliases:", error);
    return [];
  }
};

export const analyzeUrlContent = async (originalUrl: string): Promise<string[]> => {
  try {
     const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Generate 3 short descriptive tags (single words) for the content likely found at this URL: "${originalUrl}". Return as JSON array of strings.`,
      config: {
        responseMimeType: 'application/json',
      }
    });
    const cleanText = response.text?.replace(/```json/g, '').replace(/```/g, '').trim() || '[]';
    return JSON.parse(cleanText);
  } catch (error) {
    console.error("Failed to analyze content:", error);
    return ['link', 'general'];
  }
}
