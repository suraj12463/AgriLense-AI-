export enum AppView {
  DASHBOARD = 'DASHBOARD',
  DISEASE_DETECTION = 'DISEASE_DETECTION',
  YIELD_FORECAST = 'YIELD_FORECAST',
  MARKET_PRICES = 'MARKET_PRICES',
  COST_CALCULATOR = 'COST_CALCULATOR',
  VOICE_ASSISTANT = 'VOICE_ASSISTANT',
  HELP = 'HELP'
}

export interface DiseaseAnalysisResult {
  diagnosis: string;
  confidence: number;
  symptoms: string[];
  treatment: string[];
  preventativeMeasures: string[];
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