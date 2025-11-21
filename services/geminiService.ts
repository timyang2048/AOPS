import { GoogleGenAI, Type, Modality } from "@google/genai";
import { TopicContent, Language } from "../types";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

// Helper to decode base64 to Uint8Array
function decode(base64: string): Uint8Array {
  try {
    const binaryString = atob(base64);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes;
  } catch (e) {
    console.error("Base64 decode failed", e);
    return new Uint8Array(0);
  }
}

// Helper to decode PCM raw data from Gemini TTS to AudioBuffer
export async function decodeAudioData(
  base64String: string,
  audioContext: AudioContext
): Promise<AudioBuffer> {
  const pcmData = decode(base64String);
  const sampleRate = 24000;
  const numChannels = 1;
  
  if (pcmData.byteLength === 0) {
    throw new Error("Empty audio data");
  }

  const dataInt16 = new Int16Array(pcmData.buffer);
  const frameCount = dataInt16.length / numChannels;
  
  const buffer = audioContext.createBuffer(numChannels, frameCount, sampleRate);
  
  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

export const generateTopicContent = async (chapterTitle: string, lang: Language): Promise<TopicContent> => {
  const model = "gemini-2.5-flash"; 

  const prompt = `
    Generate a comprehensive, structured math lesson for Prealgebra students.
    Topic: "${chapterTitle}".
    Language: ${lang === 'en' ? 'English' : 'Chinese (Simplified)'}.
    
    Requirements:
    1. Break down the chapter into ALL essential key points (sub-topics). Do not just give a general summary.
    2. For EACH key point:
       - Provide a clear, concise explanation (max 60 words).
       - Provide ONE distinct, step-by-step example with solution (max 50 words).
    3. Create a multiple-choice quiz with one question corresponding to EACH key point to test mastery.
       - The quiz should cover all the key points identified.
       - 4 options per question.
    4. Add a brief overall Introduction (max 40 words) and one Real World Application (max 30 words).

    Output must be valid JSON matching the schema.
  `;

  const maxRetries = 2;
  let lastError = null;

  for (let i = 0; i <= maxRetries; i++) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          maxOutputTokens: 8192, 
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              intro: { type: Type.STRING },
              keyPoints: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING, description: "Subtopic Title" },
                    explanation: { type: Type.STRING },
                    example: {
                      type: Type.OBJECT,
                      properties: {
                        title: { type: Type.STRING },
                        content: { type: Type.STRING }
                      },
                      required: ["title", "content"]
                    }
                  },
                  required: ["title", "explanation", "example"]
                }
              },
              realWorldApplication: { type: Type.STRING },
              quiz: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    question: { type: Type.STRING },
                    options: { type: Type.ARRAY, items: { type: Type.STRING } },
                    correctIndex: { type: Type.INTEGER }
                  },
                  required: ["question", "options", "correctIndex"]
                }
              }
            },
            required: ["intro", "keyPoints", "realWorldApplication", "quiz"]
          }
        }
      });

      if (!response.text) throw new Error("No content generated");
      
      let jsonStr = response.text.trim();
      // Clean up potential markdown formatting
      jsonStr = jsonStr.replace(/^```json\s*/, '').replace(/^```\s*/, '').replace(/\s*```$/, '');

      const parsed = JSON.parse(jsonStr);
      
      // Validate essential fields
      if (!parsed.quiz || !Array.isArray(parsed.quiz) || parsed.quiz.length === 0) {
          throw new Error("Quiz array is missing or empty in response");
      }
      if (!parsed.keyPoints || !Array.isArray(parsed.keyPoints) || parsed.keyPoints.length === 0) {
          throw new Error("Key points array is missing");
      }

      const sanitizedContent: TopicContent = {
        intro: parsed.intro || (lang === 'en' ? "Welcome to this chapter." : "欢迎来到本章。"),
        keyPoints: parsed.keyPoints,
        realWorldApplication: parsed.realWorldApplication || "",
        quiz: parsed.quiz.map((q: any) => ({
          question: q.question || "Question",
          options: Array.isArray(q.options) && q.options.length >= 2 ? q.options : ["Yes", "No"],
          correctIndex: typeof q.correctIndex === 'number' ? q.correctIndex : 0
        }))
      };
      
      if (sanitizedContent.quiz.length < 1) {
          throw new Error("Quiz generation failed during sanitization");
      }

      return sanitizedContent;
    } catch (error: any) {
      console.warn(`Attempt ${i + 1} failed:`, error.message);
      lastError = error;
    }
  }

  console.error("Final failure:", lastError);
  throw new Error("Oops! The AI is busy. Please click 'Try Again'.");
};

export const generateTTS = async (text: string, lang: Language): Promise<string> => {
  // Truncate to avoid strict limits if needed, but usually chunks are fine.
  const shortText = text.length > 800 ? text.slice(0, 800) + "..." : text;
  const model = "gemini-2.5-flash-preview-tts";
  
  try {
    const response = await ai.models.generateContent({
      model,
      contents: [{ parts: [{ text: shortText }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: lang === 'en' ? 'Puck' : 'Kore' }, 
          },
        },
      },
    });

    const audioData = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!audioData) throw new Error("No audio generated");
    return audioData;
  } catch (error) {
    console.error("TTS generation failed", error);
    throw error;
  }
};

export const askAssistant = async (history: {role: string, parts: {text: string}[]}[], question: string, lang: Language) => {
  const model = "gemini-2.5-flash";
  const chat = ai.chats.create({
    model,
    history: [
      {
        role: 'user',
        parts: [{ text: "You are a friendly, encouraging math tutor for Prealgebra students. Keep answers concise and simple." }]
      },
      ...history
    ]
  });

  const response = await chat.sendMessage({ message: question });
  return response.text;
}