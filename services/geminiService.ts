import { GoogleGenAI, Type, Schema, LiveServerMessage, Modality } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// --- Helper: Extract & Deduplicate Sources ---
const extractUniqueSources = (metadata: any): { title: string; uri: string }[] => {
  const chunks = metadata?.groundingChunks || [];
  const unique = new Map<string, { title: string; uri: string }>();
  
  chunks.forEach((c: any) => {
    if (c.web?.uri && c.web?.title) {
      if (!unique.has(c.web.uri)) {
        unique.set(c.web.uri, { title: c.web.title, uri: c.web.uri });
      }
    }
  });
  
  return Array.from(unique.values());
};

// --- Disease Detection ---
export const analyzePlantDisease = async (base64Image: string, mimeType: string, userDescription?: string) => {
  const model = "gemini-2.5-flash"; // Use Flash for multimodal analysis
  
  const responseSchema: Schema = {
    type: Type.OBJECT,
    properties: {
      diagnosis: { type: Type.STRING, description: "Name of the disease or issue detected." },
      confidence: { type: Type.NUMBER, description: "Confidence score between 0 and 1." },
      symptoms: { type: Type.ARRAY, items: { type: Type.STRING }, description: "List of visible symptoms." },
      treatment: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Steps to treat the issue." },
      preventativeMeasures: { type: Type.ARRAY, items: { type: Type.STRING }, description: "How to prevent future occurrences." }
    },
    required: ["diagnosis", "confidence", "symptoms", "treatment"]
  };

  const prompt = userDescription 
    ? `Analyze this plant image for diseases. The user reports symptoms: "${userDescription}". Provide a detailed diagnosis based on the image and user context.` 
    : "Analyze this plant image for diseases, nutrient deficiencies, or pests. Provide a detailed diagnosis.";

  const response = await ai.models.generateContent({
    model,
    contents: {
      parts: [
        { inlineData: { data: base64Image, mimeType } },
        { text: prompt }
      ]
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: responseSchema,
      temperature: 0.4,
    }
  });

  return response.text ? JSON.parse(response.text) : null;
};

// --- Audio Transcription ---
export const transcribeAudio = async (base64Audio: string, mimeType: string) => {
  const model = "gemini-2.5-flash";
  try {
    const response = await ai.models.generateContent({
      model,
      contents: {
        parts: [
          { inlineData: { data: base64Audio, mimeType } },
          { text: "Transcribe the spoken language in this audio exactly into text. The audio may contain agricultural terms, crop names, or symptom descriptions. Do not add any commentary." }
        ]
      }
    });
    return response.text?.trim() || "";
  } catch (error) {
    console.error("Transcription failed", error);
    return "";
  }
};

// --- Market Prediction (High Accuracy with Search) ---
export const getMarketPrediction = async (crop: string, location: string) => {
  const model = "gemini-3-pro-preview"; // Enhanced reasoning for financial data
  
  const prompt = `
    You are an agricultural economist. 
    1. Search for the CURRENT real-time market price (Mandi price) of ${crop} in ${location} (India). Check multiple reliable sources (e.g., Agmarknet, news reports).
    2. Analyze historical trends and recent news to predict prices for the next 6 months.
    3. Return a JSON object with a "trends" array containing "month" (string) and "price" (number) objects.
    
    IMPORTANT: Return ONLY raw JSON. Do not use Markdown code blocks. Do not add explanations.
    Example format:
    { "trends": [{ "month": "Oct", "price": 2500 }, { "month": "Nov", "price": 2600 }] }
  `;

  const response = await ai.models.generateContent({
    model,
    contents: prompt,
    config: {
      tools: [{ googleSearch: {} }], // Enable grounding for accuracy
    }
  });

  // Extract all verified sources
  const sources = extractUniqueSources(response.candidates?.[0]?.groundingMetadata);

  let data = { trends: [] };
  try {
    const text = response.text || "";
    // Clean potential markdown
    const jsonStr = text.replace(/```json/g, '').replace(/```/g, '').trim();
    data = JSON.parse(jsonStr);
  } catch (e) {
    console.error("Failed to parse market prediction JSON", e);
  }

  return { trends: data.trends || [], sources };
};

// --- Cost Estimation (High Accuracy with Search) ---
export const getCostEstimate = async (crop: string, landSize: string, location: string) => {
  const model = "gemini-3-pro-preview"; // Enhanced reasoning
  
  const prompt = `
    Calculate a detailed cost of cultivation for ${crop} on ${landSize} acres in ${location} (India).
    1. Search for CURRENT local prices of:
       - Seeds (High Yield Variety)
       - Fertilizers (Urea, DAP, etc.)
       - Pesticides/Insecticides
       - Labor rates (Sowing, Weeding, Harvesting) in this region
       - Machinery rental (Tractor, Harvester)
    2. Estimate the total quantity needed for ${landSize} acres.
    3. Return a JSON object with an "items" array. Each item must have:
       - "id": string (unique)
       - "category": string (e.g., "Seeds", "Fertilizer", "Labor", "Machinery")
       - "name": string (specific name, e.g., "Urea (3 bags)")
       - "amount": number (total cost in INR)
    
    IMPORTANT: Return ONLY raw JSON. Do not use Markdown code blocks.
    Example format:
    { "items": [{ "id": "1", "category": "Seeds", "name": "Cotton Seeds", "amount": 4000 }] }
  `;

  const response = await ai.models.generateContent({
    model,
    contents: prompt,
    config: {
      tools: [{ googleSearch: {} }], // Enable grounding for accuracy
    }
  });

  const sources = extractUniqueSources(response.candidates?.[0]?.groundingMetadata);

  let data = { items: [] };
  try {
    const text = response.text || "";
    const jsonStr = text.replace(/```json/g, '').replace(/```/g, '').trim();
    data = JSON.parse(jsonStr);
  } catch (e) {
    console.error("Failed to parse cost estimate JSON", e);
  }

  return { items: data.items || [], sources };
};

// --- Yield Advice ---
export const getYieldAdvice = async (crop: string, landSize: string, soilType: string, location: string = "") => {
  const model = "gemini-2.5-flash"; // Flash is sufficient for general advice
  const responseSchema: Schema = {
    type: Type.OBJECT,
    properties: {
      estimatedYield: { type: Type.STRING, description: "Estimated yield range with unit (e.g., '40-50 Quintals')" },
      confidenceScore: { type: Type.STRING, description: "Confidence level (High/Medium/Low)" },
      irrigationTips: { type: Type.ARRAY, items: { type: Type.STRING }, description: "3-4 actionable irrigation tips" },
      potentialRisks: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Key risks (pests, weather)" },
      marketOutlook: { type: Type.STRING, description: "Brief market value outlook" }
    }
  };

  const response = await ai.models.generateContent({
    model,
    contents: `Analyze yield potential for ${crop} on ${landSize} acres of ${soilType} soil${location ? ` in ${location}` : ''}. Provide yield estimate, irrigation plan, risks, and market outlook.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: responseSchema
    }
  });
  return response.text ? JSON.parse(response.text) : null;
};

// --- Weather Service ---
export const getCurrentWeather = async (location: string) => {
  const model = "gemini-2.5-flash";
  const contents = `Find the current weather for ${location}.
  Provide the following details in this specific format:
  Location: [City/Region Name]
  Temperature: [Number only]
  Condition: [Short description, e.g. Sunny, Rainy]
  Humidity: [Number only]
  Wind: [Number only]
  `;

  const response = await ai.models.generateContent({
    model,
    contents,
    config: {
      tools: [{ googleSearch: {} }],
    },
  });

  const sources = extractUniqueSources(response.candidates?.[0]?.groundingMetadata);

  return {
    text: response.text || "",
    sources: sources
  };
};

// --- Voice Assistant Helper Functions (Encoding/Decoding) ---

export function decodeAudio(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

export async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

export function encodeAudio(bytes: Uint8Array) {
  let binary = '';
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

export const liveClient = ai.live;
