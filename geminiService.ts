
import { GoogleGenAI } from "@google/genai";

// Initialize the GoogleGenAI client using the API_KEY from environment variables
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function generateOperationalSummary(data: any, lang: string) {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Analyze the following landfill operational data and provide a professional summary in ${lang}: ${JSON.stringify(data)}`,
      config: {
        systemInstruction: "You are an expert landfill operations consultant. Provide concise, data-driven insights.",
        temperature: 0.7,
      },
    });
    // Property access for text result as per @google/genai best practices
    return response.text;
  } catch (error) {
    console.error("Gemini Error:", error);
    return "AI analysis unavailable at the moment.";
  }
}
