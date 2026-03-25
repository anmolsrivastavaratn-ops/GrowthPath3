/// <reference types="vite/client" />
import { GoogleGenAI } from "@google/genai";

const apiKey = import.meta.env.VITE_GEMINI_API_KEY;

export const getAIResponse = async (
  message: string, 
  context: { projects: any[], skills: any[], certificates: any[] }
) => {
  if (!apiKey) {
    // Demo Mode: Return a mock response if API key is missing
    return `
### GrowthPath AI Mentor (Demo Mode)

It looks like the **Gemini API Key** is not configured. In a live environment, I would analyze your portfolio and provide strategic advice.

**Based on your current profile:**
- You have **${context.projects.length} projects** and **${context.skills.length} skills**.
- You're on a great path! Focus on building more **full-stack projects** to demonstrate end-to-end expertise.
- **Market Trend:** AI integration is becoming a standard requirement for modern web applications.
- **Next Step:** Consider learning **Next.js** or **Advanced TypeScript** to level up your frontend game.

*To enable real AI responses, please add \`GEMINI_API_KEY\` to your environment variables.*
    `;
  }

  const ai = new GoogleGenAI({ apiKey });
  
  const systemInstruction = `
    You are "GrowthPath AI", a career mentor for students. 
    Your goal is to analyze a student's portfolio and provide strategic advice.
    
    Student's Current Portfolio:
    - Projects: ${JSON.stringify(context.projects)}
    - Skills: ${JSON.stringify(context.skills)}
    - Certificates: ${JSON.stringify(context.certificates)}
    
    When answering:
    1. Analyze their current position based on their projects and skills.
    2. Suggest what they should learn next to stay competitive.
    3. Mention current market trends relevant to their field.
    4. Predict future trends they should prepare for.
    5. Be encouraging, professional, and concise.
    6. Use Markdown for formatting. Use bullet points, bold text, and clear headings to make the response highly readable. Ensure proper indentation for lists and code blocks.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: message,
      config: {
        systemInstruction,
      },
    });

    return response.text;
  } catch (error) {
    console.error("AI Service Error:", error);
    throw error;
  }
};
