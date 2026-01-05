
import { GoogleGenAI, Type } from "@google/genai";
import { GeminiAnalysis } from "../types";

const API_KEY = process.env.API_KEY || "";

export const analyzeEmailWithGemini = async (emailText: string): Promise<GeminiAnalysis> => {
  const ai = new GoogleGenAI({ apiKey: API_KEY });
  
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Analyze the following email for spam or phishing characteristics: \n\n"${emailText}"`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          verdict: { type: Type.STRING, description: "Must be 'spam' or 'not spam'" },
          reasoning: { type: Type.STRING, description: "Brief explanation of why" },
          threatLevel: { type: Type.STRING, description: "Low, Medium, or High" },
          keyIndicators: { 
            type: Type.ARRAY, 
            items: { type: Type.STRING },
            description: "List of words or phrases that triggered the verdict"
          }
        },
        required: ["verdict", "reasoning", "threatLevel", "keyIndicators"]
      },
      systemInstruction: "You are a professional security analyst. Classify messages as 'spam' or 'not spam'. Be highly critical of unsolicited links, urgent requests for personal info, and unrealistic offers. Output ONLY the verdict as 'spam' or 'not spam' in the verdict field."
    }
  });

  return JSON.parse(response.text);
};
