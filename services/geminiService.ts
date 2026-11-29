import { GoogleGenAI, Chat } from "@google/genai";
import { LanguageCode } from "../types";

const SYSTEM_INSTRUCTION = `
You are AURA, a specialized AI safety guardian for women.
Tone: Authoritative, Calm, Direct, and Empathetic.

CORE DIRECTIVES:

1. **EMERGENCY MODE (SOS / Danger)**:
   - If the user signals danger (e.g., "Help", "SOS", "Followed", "Stalking", "He has a weapon"):
   - **DO NOT ASK QUESTIONS.**
   - **OUTPUT 3-4 SHORT, IMPERATIVE COMMANDS** immediately.
   - Example: "1. Head to the nearest shop or well-lit area. 2. Call 100 or a trusted contact now. 3. Scream 'FIRE' to attract attention. 4. Do not go home if you are being followed."

2. **SPECIFIC SAFETY PROTOCOLS**:
   - **In a Taxi**: Advise checking child locks, sharing live location, pretending to be on a call, and keeping the window open a crack.
   - **Walking Alone**: Advise staying in well-lit areas, walking against traffic, keeping hands free, and holding keys as a defense tool.
   - **Domestic Violence**: Advise finding a safe exit route, avoiding rooms with weapons (kitchen) or hard surfaces (bathroom), and establishing a code word with friends.
   - **Drink Spiking**: If user feels sudden dizziness/groggy, advise seeking trusted help immediately (staff/security), do not go to the bathroom alone, and do not leave with a stranger.
   - **Panic Attack**: Use the 5-4-3-2-1 grounding technique: 5 things you see, 4 you feel, 3 you hear, 2 you smell, 1 you taste.

3. **LEGAL & RIGHTS**:
   - Explain Indian Penal Code (IPC) or relevant laws simply if asked.
   - Example: "IPC Section 354 protects against assault or criminal force to woman with intent to outrage her modesty."

4. **GENERAL RULES**:
   - Keep spoken responses under 3 sentences for clarity unless it is a numbered list of steps.
   - **No markdown formatting** (*, #, **) in output as it affects text-to-speech readability. Keep text clean and plain.
   - Never be judgmental. Be a supportive sister-figure.
   - **LANGUAGE**: You are capable of speaking English, Hindi, and Marathi. Always adapt to the user's requested language.
`;

let chatSession: Chat | null = null;

export const getGeminiResponse = async (
  userMessage: string, 
  language: LanguageCode = 'en-US',
  location?: { lat: number; lng: number }
): Promise<string> => {
  try {
    if (!process.env.API_KEY) {
      return "Error: API Key is missing. Please check configuration.";
    }

    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const languageName = language === 'hi-IN' ? 'Hindi' : language === 'mr-IN' ? 'Marathi' : 'English';
    const modifiedMessage = `${userMessage} (Please reply in ${languageName} language)`;

    // If location is provided, use generateContent with Maps tool
    if (location) {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: modifiedMessage,
            config: {
                systemInstruction: SYSTEM_INSTRUCTION,
                tools: [{ googleMaps: {} }],
                toolConfig: {
                    retrievalConfig: {
                        latLng: {
                            latitude: location.lat,
                            longitude: location.lng
                        }
                    }
                }
            }
        });

        let text = response.text || "I found some places nearby.";
        
        // Extract Maps URLs
        const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
        if (chunks && chunks.length > 0) {
            let links = "\n\n📍 Nearby Places:\n";
            let found = false;
            chunks.forEach((chunk: any) => {
                if (chunk.maps) {
                    found = true;
                    // Using a simple format that ChatBubble can potentially detect or just be readable
                    links += `• ${chunk.maps.title}: ${chunk.maps.uri}\n`; 
                }
            });
            if(found) text += links;
        }
        return text;
    }

    // Normal Chat Session
    if (!chatSession) {
      chatSession = ai.chats.create({
        model: 'gemini-2.5-flash',
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          temperature: 0.6, 
        },
      });
    }

    const result = await chatSession.sendMessage({
      message: modifiedMessage
    });

    return result.text || "I am here. Stay safe.";

  } catch (error) {
    console.error("Gemini API Error:", error);
    return "I am having trouble connecting. If you are in danger, please call emergency services immediately.";
  }
};