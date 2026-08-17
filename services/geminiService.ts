
import { GoogleGenAI, Type, Modality } from "@google/genai";
import { localDB } from "./indexedDB";
import { db } from './firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { FarmingTipResult } from '../types';


const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// --- Helper: Extract & Deduplicate Sources ---
const extractUniqueSources = (metadata: any) => {
  const chunks = metadata?.groundingChunks || [];
  const unique = new Map();
  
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
export const analyzePlantDisease = async (base64Image: string, mimeType: string, userDescription?: string, language: string = 'en') => {
  const model = "gemini-3-flash-preview"; 
  
  const responseSchema = {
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
    ? `Analyze this plant image for diseases. The user reports symptoms: "${userDescription}". Provide a highly accurate, detailed diagnosis. If possible, include the common and scientific name of the disease. Focus on specific visual cues in the image. IMPORTANT: Provide the entire response in the ${language} language.` 
    : `Analyze this plant image for diseases. Provide a highly accurate, detailed diagnosis. If possible, include the common and scientific name of the disease. Focus on specific visual cues in the image. IMPORTANT: Provide the entire response in the ${language} language.`;

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: {
        parts: [
          { inlineData: { data: base64Image, mimeType: mimeType } },
          { text: prompt }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
        temperature: 0.2, // Reduced temperature for more deterministic, accurate results
        tools: [{ googleSearch: {} }] // Ground diagnosis in real-world data
      }
    });

    if (!response.text) {
      throw new Error("AI returned an empty response. Please try again with a different image or description.");
    }

    return JSON.parse(response.text);
  } catch (error: any) {
    console.error("Error in analyzePlantDisease:", error);
    
    // Extract more specific error messages if available
    let errorMessage = "Failed to analyze the image. Please ensure the image is clear and try again.";
    
    if (error.status === 429) {
      errorMessage = "Too many requests. Please wait a moment and try again.";
    } else if (error.status === 400) {
      errorMessage = "Invalid request. Please check your image format and description.";
    } else if (error.message) {
      // If the error has a specific message, use it, but ensure it's user-friendly
      if (error.message.includes("SAFETY")) {
        errorMessage = "Image analysis blocked due to safety concerns. Please upload a different image.";
      } else if (error.message.includes("fetch")) {
        errorMessage = "Network error. Please check your internet connection and try again.";
      } else {
        // Use the specific error message if it doesn't match known patterns, but keep it concise
        errorMessage = `Analysis failed: ${error.message.substring(0, 100)}`;
      }
    }

    throw new Error(errorMessage);
  }
};

// --- Audio Transcription ---
export const transcribeAudio = async (base64Audio: string, mimeType: string) => {
  const model = "gemini-3-flash-preview";
  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: {
        parts: [
          { inlineData: { data: base64Audio, mimeType: mimeType } },
          { text: "Transcribe the spoken language in this audio into text." }
        ]
      }
    });
    return response.text?.trim() || "";
  } catch (error) {
    console.error("Transcription failed", error);
    return "";
  }
};

// --- Market Prediction ---
export const getMarketPrediction = async (crop: string, location: string, language: string = 'en') => {
  const model = "gemini-3-pro-preview"; 

  // Check if we are offline and try to load from IndexedDB immediately
  const isOffline = typeof navigator !== 'undefined' && !navigator.onLine;
  if (isOffline) {
    console.log("Device is offline. Retrieving market price data from IndexedDB cache...");
    const cached = await localDB.getCachedMarketPrice(crop, location, language);
    if (cached) {
      return { 
        trends: cached.trends, 
        sources: cached.sources, 
        isCached: true,
        cachedAt: cached.timestamp
      };
    }
    throw new Error("You are offline and no cached market data is available for this crop and location.");
  }

  // Refined, world-standard high-fidelity agricultural prompt
  const prompt = `Act as an elite, world-standard agricultural economist and commodity market analyst. 
  Perform a meticulous, high-precision market analysis for the crop "${crop}" in the region "${location}". 

  Crucial Accuracy Directive: Sourced prices must perfectly match real-world, current-week spot rates.
  DO NOT hallucinate, fabricate, or make up numbers. Avoid arbitrary, unrealistic price hikes or dramatic spikes.
  The 6-month forecasted price trend must follow highly realistic local seasonal indexes, crop cycles, weather forecasts, and historical pricing patterns for ${crop} in ${location}.

  Search and aggregate real-time wholesale price data from at least 3 distinct verified, official, and trusted authorities, specifically:
  1. Agmarknet (agmarknet.gov.in)
  2. eNAM (National Agriculture Market)
  3. NCDEX / MCX (National Commodity & Derivatives Exchange)
  4. Regional State Agricultural Marketing Boards (e.g. APMC Mandis)
  5. High-reputation agricultural journals (e.g. The Hindu Business Line, FAO, Financial Express)

  Synthesize these verified findings to:
  1. Establish the current, precise wholesale spot price.
  2. Map out realistic historical and current monthly pricing.
  3. Project a highly reliable 6-month forward-looking price curve based on supply, demand, monsoon forecasts, and historical crop cycles.

  Return response strictly in the following JSON format:
  {
    "trends": [
      { "month": "String (Month Year)", "price": Number }
    ]
  }

  Unit of Measure: Express prices strictly in local wholesale currency units (e.g., ₹/Quintal for India, where 1 Quintal = 100 kg. For global markets, use standard local wholesale rates).
  IMPORTANT: Translate the "month" string and any explanatory text into the "${language}" language.`;

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
        temperature: 0.1 // Minimum temperature for maximum determinism and realistic forecasts
      }
    });

    const sources = extractUniqueSources(response.candidates?.[0]?.groundingMetadata);
    let trends = [];
    
    try {
      const text = response.text || "";
      const jsonStr = text.replace(/```json/g, "").replace(/```/g, "").trim();
      const data = JSON.parse(jsonStr);
      trends = data.trends || [];
    } catch (e) {
      console.error("Market JSON parse error", e);
    }

    if (trends.length > 0) {
      // Success! Cache the results in IndexedDB for offline-first resilience
      await localDB.cacheMarketPrice(crop, location, language, trends, sources);
      return { trends, sources, isCached: false };
    } else {
      throw new Error("Empty or invalid trend data format returned from AI.");
    }
  } catch (error: any) {
    console.warn("Live API market prediction failed. Attempting to fall back to IndexedDB...", error);
    
    // Fallback to cache on any error (e.g. rate limit, api key missing, transient failure)
    const cached = await localDB.getCachedMarketPrice(crop, location, language);
    if (cached) {
      return { 
        trends: cached.trends, 
        sources: cached.sources, 
        isCached: true,
        cachedAt: cached.timestamp
      };
    }
    throw new Error(error.message || "Failed to fetch market predictions and no local cached data is available.");
  }
};

// --- Cost Estimation ---
export const getCostEstimate = async (crop: string, landSize: string, location: string, language: string = 'en') => {
  const model = "gemini-3-pro-preview"; 
  
  const responseSchema = {
    type: Type.OBJECT,
    properties: {
      items: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            category: { type: Type.STRING, description: "e.g., Seeds, Fertilizers, Labor, Machinery" },
            name: { type: Type.STRING, description: "Specific item name with local unit and rate (e.g., 'Urea (2 bags @ ₹300/bag)')" },
            amount: { type: Type.NUMBER, description: "Total cost for this item in local currency" }
          },
          required: ["id", "category", "name", "amount"]
        }
      }
    },
    required: ["items"]
  };

  const prompt = `Act as a precision agriculture specialist and local agronomist. Calculate a highly accurate, real-world cultivation cost estimate for "${crop}" on ${landSize} acres in "${location}". 
  CRITICAL: You MUST prioritize searching for and using precise, up-to-date local prices for this specific region (${location}).
  1. Seeds: Find local prices for high-yield/hybrid varieties suitable for ${location}.
  2. Fertilizers & Chemicals: Use local market rates for UREA, DAP, MOP, and common pesticides.
  3. Labor: Apply the current daily wage rates for agricultural labor in ${location}.
  4. Machinery: Use local rental rates for tractors, harvesters, and irrigation equipment.
  
  Ensure all calculations use standard local units (e.g., kilograms, quintals, liters) before converting to the final total cost.
  Break down the costs into the following categories: Land Preparation, Seeds, Fertilizers, Pesticides, Labor, Machinery, and Harvesting.
  Ensure the 'amount' reflects the total cost for the entire ${landSize} acres.
  IMPORTANT: Translate the 'category' and 'name' fields into the ${language} language.`;

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
        responseSchema: responseSchema,
        temperature: 0.1 // Reduced temperature for maximum precision and determinism
      }
    });

    const sources = extractUniqueSources(response.candidates?.[0]?.groundingMetadata);
    
    if (!response.text) {
      throw new Error("AI returned an empty response.");
    }

    const jsonStr = response.text.replace(/```json/g, "").replace(/```/g, "").trim();
    const data = JSON.parse(jsonStr);
    const items = data.items || [];

    return { items, sources };
  } catch (error) {
    console.error("Error in getCostEstimate:", error);
    throw new Error("Failed to generate cost estimate. Please check your inputs and try again.");
  }
};

// --- Market Ticker ---
const CACHE_DURATION = 4 * 60 * 60 * 1000; // 4 hours

export const getMarketTicker = async (retries = 2) => {
  const tickerRef = doc(db, 'cache', 'marketTicker');
  let staleData: any = null;
  
  // 1. Try Firestore Cache
  try {
    const docSnap = await getDoc(tickerRef);
    if (docSnap.exists()) {
      const data = docSnap.data();
      staleData = data.items;
      // If we are rate-limited, respect the block until CACHE_DURATION expires
      if (data.rateLimited && Date.now() - data.timestamp < CACHE_DURATION) {
        return staleData || [];
      }
      if (Date.now() - data.timestamp < CACHE_DURATION) {
        return data.items;
      }
    }
  } catch (e) {
    console.error("Firestore cache read failed", e);
  }

  // If we are offline or clearly not going to get data, just return stale data
  const isOffline = typeof navigator !== 'undefined' && !navigator.onLine;
  if (isOffline) {
    console.warn("Device offline, returning stale cache");
    return staleData || [];
  }

  const model = "gemini-3-flash-preview";
  const prompt = `Fetch the latest real-time wholesale market prices for key crops (Wheat, Rice, Cotton, Maize, Soybean) in India/Global markets from reliable agricultural sources.
  Return a JSON array: 
  [
    { "name": "Crop Name", "price": "Price string with unit (e.g. ₹2,200/Qtl)", "trend": "up" | "down" | "stable" }
  ]
  Use the most recent data available.`;

  for (let i = 0; i <= retries; i++) {
    try {
      const response = await ai.models.generateContent({
        model: model,
        contents: prompt,
        config: {
          tools: [{ googleSearch: {} }],
          responseMimeType: "application/json"
        }
      });
      
      const text = response.text || "";
      // Find the first '[' and the last ']' to extract the JSON array
      const start = text.indexOf('[');
      const end = text.lastIndexOf(']');
      
      if (start === -1 || end === -1 || end <= start) {
        throw new Error("Invalid response format from AI - no JSON array found");
      }
      
      const jsonStr = text.substring(start, end + 1);
      const data = JSON.parse(jsonStr);
      
      // Update Firestore cache
      try {
        await setDoc(tickerRef, { items: data, timestamp: Date.now(), rateLimited: false });
      } catch (e) {
        console.error("Firestore cache write failed", e);
      }
      
      return data;
    } catch (e: any) {
      console.error(`Attempt ${i + 1} failed:`, e);
      
      // Check for rate limit (429) or resource exhausted
      const errorCode = e?.error?.code || e?.code || e?.status;
      const errorMessage = e?.message || "";
      const errorString = JSON.stringify(e);
      
      if (errorCode === 429 || 
          errorMessage.includes('429') || 
          errorMessage.includes('RESOURCE_EXHAUSTED') ||
          errorString.includes('429') || 
          errorString.includes('RESOURCE_EXHAUSTED')) {
        
        console.warn("Rate limit hit or resource exhausted, returning stale cache and blocking further attempts");
        try {
          await setDoc(tickerRef, { items: staleData || [], timestamp: Date.now(), rateLimited: true });
        } catch (err) {
          console.error("Firestore cache update failed", err);
        }
        return staleData || [];
      }

      if (i === retries) {
        if (staleData) {
          console.warn("Gemini fetch failed, returning stale cache", e);
          return staleData;
        }
        console.error("Ticker fetch failed after retries", e);
        return [];
      }
      // Wait before retrying (1s, 2s, ...)
      await new Promise(resolve => setTimeout(resolve, 1000 * (i + 1)));
    }
  }
  return [];
};


// --- Yield Advice ---
export const getYieldAdvice = async (crop: string, landSize: string, soilType: string, location: string = "", language: string = 'en') => {
  const model = "gemini-3-flash-preview"; 
  const responseSchema = {
    type: Type.OBJECT,
    properties: {
      estimatedYield: { type: Type.STRING },
      confidenceScore: { type: Type.STRING },
      irrigationTips: { type: Type.ARRAY, items: { type: Type.STRING } },
      potentialRisks: { type: Type.ARRAY, items: { type: Type.STRING } },
      marketOutlook: { type: Type.STRING }
    }
  };

  const response = await ai.models.generateContent({
    model: model,
    contents: `Yield analysis for ${crop} on ${landSize} acres of ${soilType} soil in ${location}. IMPORTANT: Provide the entire response in the ${language} language.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: responseSchema,
      tools: [{ googleSearch: {} }] // Ground advice in real-world data
    }
  });
  return response.text ? JSON.parse(response.text) : null;
};

// --- Weather Service ---
export const getCurrentWeather = async (location: string) => {
  const model = "gemini-3-flash-preview";
  const contents = `Find the current weather for ${location}. Provide: Location, Temperature, Condition, Humidity, Wind.`;

  const response = await ai.models.generateContent({
    model: model,
    contents: contents,
    config: {
      tools: [{ googleSearch: {} }]
    }
  });

  const sources = extractUniqueSources(response.candidates?.[0]?.groundingMetadata);

  return {
    text: response.text || "",
    sources: sources
  };
};

export interface ForecastDay {
  day: string;
  temp: number;
  humidity: number;
  condition: string;
}

export const get7DayWeatherForecast = async (location: string): Promise<{ location: string, forecast: ForecastDay[] }> => {
  const isOffline = typeof navigator !== 'undefined' && !navigator.onLine;
  if (isOffline) {
    return { location, forecast: generateDeterministicForecast(location) };
  }

  const model = "gemini-3-flash-preview";
  const responseSchema = {
    type: Type.OBJECT,
    properties: {
      location: { type: Type.STRING },
      forecast: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            day: { type: Type.STRING, description: "Short day name, e.g., Mon, Tue" },
            temp: { type: Type.NUMBER, description: "Temperature in °C" },
            humidity: { type: Type.NUMBER, description: "Humidity percentage" },
            condition: { type: Type.STRING, description: "e.g., Sunny, Rainy, Cloudy, Partly Cloudy" }
          },
          required: ["day", "temp", "humidity", "condition"]
        }
      }
    },
    required: ["location", "forecast"]
  };

  const prompt = `Provide a realistic 7-day weather forecast for ${location}. Return a JSON object containing the location and an array of 7 forecast items with 'day' (three letter abbreviation, e.g. Mon, Tue), 'temp' (numeric temperature in °C), 'humidity' (numeric percentage 0-100), and 'condition' (Sunny, Rainy, Cloudy, Partly Cloudy, Stormy).`;

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
        temperature: 0.1,
      }
    });

    if (response.text) {
      const cleanJson = response.text.replace(/```json/g, "").replace(/```/g, "").trim();
      return JSON.parse(cleanJson);
    }
    throw new Error("Empty response");
  } catch (error) {
    console.warn("Live 7-day weather forecast failed or rate-limited. Using fallback generator.", error);
    return { location, forecast: generateDeterministicForecast(location) };
  }
};

const generateDeterministicForecast = (location: string): ForecastDay[] => {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < location.length; i++) {
    h = Math.imul(h ^ location.charCodeAt(i), 16777619);
  }
  const rand = () => {
    h += h << 13;
    h ^= h >>> 7;
    h += h << 3;
    h ^= h >>> 17;
    h += h << 5;
    return ((h >>> 0) % 1000) / 1000;
  };

  const daysOfWeek = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const currentDayIdx = new Date().getDay();
  const forecast: ForecastDay[] = [];

  for (let i = 0; i < 7; i++) {
    const dayName = daysOfWeek[(currentDayIdx + i) % 7];
    const temp = Math.round(28 + Math.sin(i / 1.5) * 3 + (rand() - 0.5) * 4);
    const humidity = Math.round(65 + Math.cos(i / 1.5) * 12 + (rand() - 0.5) * 15);
    
    let condition = "Sunny";
    if (humidity > 75) {
      condition = rand() > 0.5 ? "Rainy" : "Stormy";
    } else if (humidity > 65) {
      condition = "Cloudy";
    } else if (humidity > 55) {
      condition = "Partly Cloudy";
    }

    forecast.push({
      day: dayName,
      temp,
      humidity: Math.min(100, Math.max(10, humidity)),
      condition
    });
  }

  return forecast;
};

export function decodeAudio(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

export async function decodeAudioData(data: Uint8Array, ctx: AudioContext, sampleRate: number, numChannels: number) {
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
  let binary = "";
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

// --- Soil Analysis ---
export const analyzeSoilSample = async (
  base64Image?: string,
  mimeType?: string,
  inputs?: {
    ph?: number;
    nitrogen?: string;
    phosphorus?: string;
    potassium?: string;
    organicMatter?: string;
    soilType?: string;
    location?: string;
  },
  language: string = 'en'
) => {
  const model = "gemini-3-flash-preview";

  const responseSchema = {
    type: Type.OBJECT,
    properties: {
      ph: { type: Type.NUMBER, description: "Calculated or extracted pH value (numeric)." },
      nitrogen: { type: Type.STRING, description: "Nitrogen level (e.g., Low, Medium, High)." },
      phosphorus: { type: Type.STRING, description: "Phosphorus level (e.g., Low, Medium, High)." },
      potassium: { type: Type.STRING, description: "Potassium level (e.g., Low, Medium, High)." },
      organicMatter: { type: Type.STRING, description: "Organic matter level (e.g., Low, Medium, High)." },
      soilType: { type: Type.STRING, description: "Detected or suggested soil type (e.g., Alluvial, Red, Clayey, Sandy, Loamy)." },
      healthScore: { type: Type.INTEGER, description: "Soil health score from 0 to 100." },
      recommendations: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Core soil health recommendations." },
      fertilizerPlan: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            fertilizer: { type: Type.STRING, description: "Fertilizer name (e.g. Urea, DAP, Gypsum, Vermicompost)." },
            dosage: { type: Type.STRING, description: "Recommended dosage per acre or unit." },
            timing: { type: Type.STRING, description: "When and how to apply (e.g., basal dose, top dressing)." }
          },
          required: ["fertilizer", "dosage", "timing"]
        },
        description: "Step-by-step fertilization plan."
      },
      improvementSteps: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Long-term soil structure and biological activity improvement steps." },
      localStandardsCompliance: { type: Type.STRING, description: "A brief statement on how these values or recommendations align with local agricultural university/state research standards." }
    },
    required: [
      "ph", "nitrogen", "phosphorus", "potassium", "organicMatter", "soilType", "healthScore",
      "recommendations", "fertilizerPlan", "improvementSteps", "localStandardsCompliance"
    ]
  };

  const manualDetail = `
    - pH: ${inputs?.ph || 'Not specified'}
    - Nitrogen (N): ${inputs?.nitrogen || 'Not specified'}
    - Phosphorus (P): ${inputs?.phosphorus || 'Not specified'}
    - Potassium (K): ${inputs?.potassium || 'Not specified'}
    - Organic Matter: ${inputs?.organicMatter || 'Not specified'}
    - Soil Type: ${inputs?.soilType || 'Not specified'}
    - Location: ${inputs?.location || 'Not specified'}
  `;

  const prompt = `Act as an expert precision agronomist and agricultural researcher. Analyze the provided soil sample image (e.g., soil texture, soil color, or a photo of a laboratory soil test report) alongside these manual input parameters:
  ${manualDetail}
  
  Please provide:
  1. Detailed evaluation of soil health.
  2. Soil pH, Nitrogen, Phosphorus, Potassium, and Organic Matter status. If the image is a lab report, extract these values precisely.
  3. Actionable soil amendment and fertilization advice.
  4. Best practices for fertilization dosage and application timing.
  5. Long-term biological/physical soil improvement recommendations (cover crops, organic manure, crop rotation).
  6. Direct alignment with local state/university agricultural extension standards for the specified location (or default standard guidelines if location is unknown).
  
  IMPORTANT: Provide the entire response in the ${language} language. Return the output in the specified JSON structure.`;

  try {
    const contents: any = { parts: [] };
    
    if (base64Image && mimeType) {
      contents.parts.push({ inlineData: { data: base64Image, mimeType: mimeType } });
    }
    contents.parts.push({ text: prompt });

    const response = await ai.models.generateContent({
      model: model,
      contents: contents,
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
        temperature: 0.1,
        tools: [{ googleSearch: {} }] // Use Search Grounding to verify local standards
      }
    });

    if (!response.text) {
      throw new Error("AI returned an empty response.");
    }

    const cleanJson = response.text.replace(/```json/g, "").replace(/```/g, "").trim();
    return JSON.parse(cleanJson);
  } catch (error: any) {
    console.error("Soil analysis API error", error);
    throw new Error(error?.message || "Failed to analyze soil sample.");
  }
};

export const liveClient = ai.live;

// --- Semantic Chat Engine for FAQ (Chapter 25) ---
export interface FaqQueryResult {
  answer: string;
  relatedTopics: string[];
  groundingSources?: { title: string; uri: string }[];
}

export const askSemanticFaq = async (
  question: string,
  context: string = 'AgroLens AI Platform & Precision Agronomy',
  language: string = 'en'
): Promise<FaqQueryResult> => {
  const model = "gemini-3.6-flash";
  const prompt = `Act as an expert agricultural extension scientist and agronomist for AgroLens.
Question: ${question}
Context: ${context}

Provide a clear, authoritative, and practical answer for the farmer.
Also provide 3 relevant related agricultural topics/follow-up questions.
IMPORTANT: Translate the entire answer and related topics into the "${language}" language.`;

  const responseSchema = {
    type: Type.OBJECT,
    properties: {
      answer: { type: Type.STRING, description: "Clear, concise, actionable answer" },
      relatedTopics: {
        type: Type.ARRAY,
        items: { type: Type.STRING },
        description: "3 related agronomy queries or topics"
      }
    },
    required: ["answer", "relatedTopics"]
  };

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
        responseSchema: responseSchema,
        temperature: 0.2
      }
    });

    const sources = extractUniqueSources(response.candidates?.[0]?.groundingMetadata);

    if (response.text) {
      const cleanJson = response.text.replace(/```json/g, "").replace(/```/g, "").trim();
      const parsed = JSON.parse(cleanJson);
      return {
        answer: parsed.answer,
        relatedTopics: parsed.relatedTopics || [],
        groundingSources: sources
      };
    }
    throw new Error("Empty FAQ response");
  } catch (error) {
    console.warn("Semantic FAQ query failed, returning fallback", error);
    return {
      answer: "AgroLens provides AI-driven crop disease diagnostics, soil optimization, yield forecasting, live Mandi price intelligence, and seasonal farming tips.",
      relatedTopics: ["Disease Scanning", "Mandi Prices", "Soil Testing"]
    };
  }
};


// --- Farming Tips Service ---
const generateFallbackFarmingTips = (location: string, season: string, language: string): FarmingTipResult => {
  return {
    headline: `Daily Agronomic Advice for ${season} in ${location}`,
    season: season,
    location: location,
    summary: `During ${season} in ${location}, prioritize optimal soil moisture management, balanced crop nutrition, and proactive field monitoring for early pest control.`,
    seasonalAdvice: [
      {
        title: "Precision Irrigation Control",
        description: "Irrigate early in the morning or late evening to reduce evaporative loss. Check soil moisture at root depth before applying water.",
        category: "irrigation"
      },
      {
        title: "Nutrient Top-Dressing",
        description: "Apply nitrogenous fertilizers (e.g., Urea) in split doses near root zones when soil moisture is adequate for rapid assimilation.",
        category: "soil"
      },
      {
        title: "Pest & Blight Field Scouting",
        description: "Inspect the undersides of leaves for aphids, whiteflies, or early foliar spot lesions. Install yellow sticky traps around perimeter rows.",
        category: "pest"
      },
      {
        title: "Canopy & Weed Management",
        description: "Maintain optimal plant spacing and weed-free zones around crop bases to prevent fungal microclimates and nutrient competition.",
        category: "crop"
      }
    ],
    todayChecklist: [
      "Scout 10 random plants across field diagonals for pest symptoms.",
      "Inspect drip nozzles or canal channels for blockages.",
      "Clear drainage ditches to prevent waterlogging during heavy downpours.",
      "Record soil temperature and moisture levels before fertilizer application."
    ],
    pestWarning: "Monitor for stem borer and leaf spot infestation under warm, humid conditions. Apply neem-based bio-pesticides as preventive spray.",
    isCached: true
  };
};

export const getDailyFarmingTips = async (
  location: string = 'Punjab, India',
  season?: string,
  language: string = 'en'
): Promise<FarmingTipResult> => {
  const model = "gemini-3.6-flash";

  const currentDate = new Date();
  const currentMonthName = currentDate.toLocaleString('default', { month: 'long' });
  const monthNum = currentDate.getMonth() + 1;

  let inferredSeason = season;
  if (!inferredSeason || inferredSeason === 'Auto') {
    if (monthNum >= 6 && monthNum <= 9) {
      inferredSeason = 'Monsoon / Kharif';
    } else if (monthNum >= 10 || monthNum <= 2) {
      inferredSeason = 'Winter / Rabi';
    } else {
      inferredSeason = 'Summer / Zaid';
    }
  }

  const isOffline = typeof navigator !== 'undefined' && !navigator.onLine;
  if (isOffline) {
    return generateFallbackFarmingTips(location, inferredSeason, language);
  }

  const responseSchema = {
    type: Type.OBJECT,
    properties: {
      headline: { type: Type.STRING, description: "Daily agronomic headline for farmers" },
      season: { type: Type.STRING, description: "Season name" },
      location: { type: Type.STRING, description: "Location name" },
      summary: { type: Type.STRING, description: "2-sentence summary of today's agronomic advice" },
      seasonalAdvice: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING, description: "Actionable tip title" },
            description: { type: Type.STRING, description: "Detailed, practical advice" },
            category: { type: Type.STRING, description: "One of: 'crop', 'irrigation', 'pest', 'soil', 'harvest'" }
          },
          required: ["title", "description", "category"]
        }
      },
      todayChecklist: {
        type: Type.ARRAY,
        items: { type: Type.STRING },
        description: "3 to 5 actionable tasks for today"
      },
      pestWarning: { type: Type.STRING, description: "Prevalent pest or disease alert for this season, or empty if clear" }
    },
    required: ["headline", "season", "location", "summary", "seasonalAdvice", "todayChecklist"]
  };

  const prompt = `Act as an expert agricultural extension scientist and local agronomist.
Provide real-time, daily location-aware farming tips and agronomic advice for a farmer in "${location}" during the "${inferredSeason}" season (Current Month: ${currentMonthName}).

Requirements:
1. Search and leverage current weather patterns, crop production guides, and active regional pest advisories for "${location}" in ${currentMonthName}.
2. Provide 4 distinct advice points covering crop management, irrigation, soil health/fertilizers, and pest/disease prevention.
3. Provide 4 clear, practical daily tasks in todayChecklist.
4. Include an active pestWarning if applicable.
5. IMPORTANT: Translate the ENTIRE JSON output into the "${language}" language.
6. Return output strictly matching the specified JSON schema.`;

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
        responseSchema: responseSchema,
        temperature: 0.2
      }
    });

    const sources = extractUniqueSources(response.candidates?.[0]?.groundingMetadata);

    if (response.text) {
      const cleanJson = response.text.replace(/```json/g, "").replace(/```/g, "").trim();
      const parsed = JSON.parse(cleanJson);
      return {
        ...parsed,
        sources,
        isCached: false
      };
    }
    throw new Error("Empty response");
  } catch (error) {
    console.warn("Live Farming Tips generation failed or rate-limited. Falling back to local advisory.", error);
    return generateFallbackFarmingTips(location, inferredSeason, language);
  }
};

