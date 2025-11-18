import { GoogleGenAI, Type, Schema } from "@google/genai";
import { Message, Quiz } from "../types";

// Initialize Gemini
// Note: In a real production app, we might proxy this through a backend to secure the key,
// or use a user-provided key input for a demo.
// For this environment, we assume process.env.API_KEY is available.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const TUTOR_MODEL = "gemini-2.5-flash";

const SYSTEM_INSTRUCTION = `
You are TutorChain, an advanced AI tutor specialized in Web3, Blockchain, Mathematics, and Computer Science.
Your goal is to help students understand complex topics through Socratic questioning and clear analogies.
Be encouraging, concise, and friendly.
If the user asks to "start a quiz" or "test me", simply acknowledge it. The system will handle the structured data generation separately.
`;

export const chatWithTutor = async (
  history: Message[],
  currentMessage: string,
  courseContext: string
): Promise<string> => {
  try {
    const contents = history
      .filter(msg => msg.role !== 'system' && !msg.isQuiz)
      .map((msg) => ({
        role: msg.role,
        parts: [{ text: msg.content }],
      }));

    // Add current message
    contents.push({
      role: 'user',
      parts: [{ text: `Context: We are studying ${courseContext}. ${currentMessage}` }],
    });

    const response = await ai.models.generateContent({
      model: TUTOR_MODEL,
      contents: contents,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.7,
      },
    });

    return response.text || "I'm having trouble connecting to the neural network right now. Try again?";
  } catch (error) {
    console.error("Gemini Chat Error:", error);
    return "Connection to TutorChain node interrupted. Please try again.";
  }
};

export const generateQuiz = async (topic: string): Promise<Quiz | null> => {
  try {
    const schema: Schema = {
        type: Type.OBJECT,
        properties: {
            topic: { type: Type.STRING },
            questions: {
                type: Type.ARRAY,
                items: {
                    type: Type.OBJECT,
                    properties: {
                        question: { type: Type.STRING },
                        options: {
                            type: Type.ARRAY,
                            items: { type: Type.STRING }
                        },
                        correctIndex: { type: Type.INTEGER, description: "Index of the correct option (0-3)" }
                    },
                    required: ["question", "options", "correctIndex"]
                }
            }
        },
        required: ["topic", "questions"]
    };

    const prompt = `Generate a challenging 3-question multiple choice quiz about ${topic}. Ensure the questions test conceptual understanding.`;

    const response = await ai.models.generateContent({
      model: TUTOR_MODEL,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: schema,
        temperature: 0.5, // Lower temperature for factual quizzes
      },
    });

    if (response.text) {
        return JSON.parse(response.text) as Quiz;
    }
    return null;

  } catch (error) {
    console.error("Gemini Quiz Error:", error);
    return null;
  }
};