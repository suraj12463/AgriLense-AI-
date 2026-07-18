
import { GoogleGenAI, Type, Modality } from "@google/genai";
import { localDB } from "./indexedDB";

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
export const getMarketTicker = async (retries = 2) => {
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
      return JSON.parse(jsonStr);
    } catch (e) {
      if (i === retries) {
        console.error("Ticker fetch failed after retries", e);
        return [];
      }
      // Wait before retrying (1s)
      await new Promise(resolve => setTimeout(resolve, 1000));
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
