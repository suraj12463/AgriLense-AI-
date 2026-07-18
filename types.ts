
export enum AppView {
  DASHBOARD = 'DASHBOARD',
  DISEASE_DETECTION = 'DISEASE_DETECTION',
  YIELD_FORECAST = 'YIELD_FORECAST',
  MARKET_PRICES = 'MARKET_PRICES',
  COST_CALCULATOR = 'COST_CALCULATOR',
  VOICE_ASSISTANT = 'VOICE_ASSISTANT',
  HELP = 'HELP',
  SOIL_ANALYSIS = 'SOIL_ANALYSIS'
}

export interface SoilAnalysisResult {
  ph: number;
  nitrogen: string;
  phosphorus: string;
  potassium: string;
  organicMatter: string;
  soilType: string;
  healthScore: number;
  recommendations: string[];
  fertilizerPlan: {
    fertilizer: string;
    dosage: string;
    timing: string;
  }[];
  improvementSteps: string[];
  localStandardsCompliance: string;
}

export interface DiseaseAnalysisResult {
  diagnosis: string;
  confidence: number;
  symptoms: string[];
  treatment: string[];
  preventativeMeasures: string[];
  isOfflineResult?: boolean;
  matchedKeywords?: string[];
  offlineMatchScore?: number;
  keywordFrequencies?: { word: string; count: number }[];
  keywordExplanation?: string;
}

export interface MarketTrend {
  month: string;
  price: number;
}

export interface MarketPredictionResult {
  trends: MarketTrend[];
  sources: { title: string; uri: string }[];
}

export interface CostItem {
  id: string;
  category: string;
  name: string;
  amount: number;
}

export interface CostEstimationResult {
  items: CostItem[];
  sources: { title: string; uri: string }[];
}

export interface YieldPredictionResult {
  estimatedYield: string;
  confidenceScore: string;
  irrigationTips: string[];
  potentialRisks: string[];
  marketOutlook: string;
}
