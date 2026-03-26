import { GoogleGenAI, Type } from "@google/genai";

const apiKey = process.env.API_KEY || ''; 
// Note: In a real production app, we would handle missing keys more gracefully.
// For this demo, we assume the environment is set up correctly as per instructions.

const ai = new GoogleGenAI({ apiKey });

/**
 * Transforms a boring sentence into Quebecois Slang ("Joual").
 * Used for "Sacre Mode".
 */
export const translateToSlang = async (text: string): Promise<string> => {
  if (!apiKey) return text + " (API Key Missing)";

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Transform the following French sentence into heavy, authentic Quebecois slang (Joual). Make it sound like a teenager from Montreal. Use swear words if appropriate for the intensity, but keep it fun.
      
      Input: "${text}"`,
      config: {
        maxOutputTokens: 60,
        temperature: 0.9,
      }
    });

    return response.text?.trim() || text;
  } catch (error) {
    console.error("Gemini Error:", error);
    return text;
  }
};

/**
 * Generates a "Chialage" (Rant) about a specific topic.
 */
export const generateRant = async (topic: string): Promise<string> => {
  if (!apiKey) return "Le système est brisé (No API Key)";

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `You are a frustrated Quebecois teenager waiting for the bus in -30 degree weather.
      Write a short, angry, funny rant (3-4 sentences max) about: "${topic}".
      Use heavy slang (Tabarnak, Calisse, niaiser, etc.).
      Do not translate, output only the slang text.`,
      config: {
        maxOutputTokens: 150,
        temperature: 1.0,
      }
    });

    return response.text?.trim() || "J'ai rien à dire là-dessus, mais c'est dla marde pareil.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Erreur technique, calisse.";
  }
};

/**
 * Analyzes if a message is "Wacké" enough (Sentiment analysis for fun).
 */
export const rateWackeness = async (text: string): Promise<number> => {
  if (!apiKey) return 50;
  
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Rate the "chaos level" of this message from 0 to 100 based on slang usage and energy. Return ONLY the number.
      Message: "${text}"`,
      config: {
          responseMimeType: 'application/json',
          responseSchema: {
              type: Type.OBJECT,
              properties: {
                  score: { type: Type.INTEGER }
              }
          }
      }
    });
    
    const result = JSON.parse(response.text || '{"score": 50}');
    return result.score;
  } catch (e) {
      return 50;
  }
}
