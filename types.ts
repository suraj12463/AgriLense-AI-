
export enum AppView {
  DASHBOARD = 'DASHBOARD',
  DISEASE_DETECTION = 'DISEASE_DETECTION',
  SOIL_ANALYSIS = 'SOIL_ANALYSIS',
  YIELD_FORECAST = 'YIELD_FORECAST',
  MARKET_PRICES = 'MARKET_PRICES',
  COST_CALCULATOR = 'COST_CALCULATOR',
  COMMUNITY_HUB = 'COMMUNITY_HUB',
  EXPERT_CONSULTATION = 'EXPERT_CONSULTATION',
  IOT_DRONE = 'IOT_DRONE',
  GIS_MAPPER = 'GIS_MAPPER',
  GROWTH_SIMULATOR = 'GROWTH_SIMULATOR',
  GOV_SCHEMES = 'GOV_SCHEMES',
  AGRO_RADAR = 'AGRO_RADAR',
  REPORT = 'REPORT',
  VOICE_ASSISTANT = 'VOICE_ASSISTANT',
  HELP = 'HELP'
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
  alternativeMatches?: { diagnosis: string; score: number }[];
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

export interface FarmingTipAdviceItem {
  title: string;
  description: string;
  category: 'crop' | 'irrigation' | 'pest' | 'soil' | 'harvest';
}

export interface FarmingTipResult {
  headline: string;
  season: string;
  location: string;
  summary: string;
  seasonalAdvice: FarmingTipAdviceItem[];
  todayChecklist: string[];
  pestWarning?: string;
  sources?: { title: string; uri: string }[];
  isCached?: boolean;
}

export interface FarmerProfile {
  id?: string;
  name: string;
  email: string;
  farmName: string;
  location: string;
  acres: number;
  soilType: string;
  primaryCrops: string[];
  irrigationType: string;
  phone?: string;
}

export interface IoTSensorData {
  nodeId: string;
  zone: string;
  soilMoisture10cm: number;
  soilMoisture30cm: number;
  soilTemp: number;
  ecSalinity: number; // dS/m
  npk: { n: number; p: number; k: number };
  batteryLevel: number;
  lastUpdated: string;
  status: 'optimal' | 'warning' | 'critical';
}

export interface DroneScanZone {
  id: string;
  zoneName: string;
  crop: string;
  ndviAverage: number;
  healthStatus: 'Vigorous' | 'Moderate' | 'Stressed' | 'Waterlogged';
  canopyDensity: number; // percentage
  pestRisk: 'Low' | 'Medium' | 'High';
  anomaliesDetected: number;
  lastFlight: string;
}

export interface EquipmentListing {
  id: string;
  name: string;
  category: 'Tractor' | 'Harvester' | 'Drone Sprayer' | 'Rotavator' | 'Seeder/Planter' | 'Solar Pump' | 'Thresher';
  ownerName: string;
  phone: string;
  village: string;
  district: string;
  distanceKm: number;
  ratePerHour: number;
  ratePerAcre: number;
  specs: string;
  isAvailable: boolean;
  rating: number;
  reviewCount: number;
  verified: boolean;
}

export interface CommunityBroadcastAlert {
  id: string;
  title: string;
  category: 'Weather Emergency' | 'Pest Outbreak' | 'Govt Subsidy & PACS' | 'Mandi Procurement' | 'Disease Alert';
  severity: 'CRITICAL' | 'WARNING' | 'ADVISORY';
  district: string;
  timestamp: string;
  affectedCrops: string[];
  description: string;
  actionRequired: string;
  whatsappMessage: string;
  smsMessage: string;
  audioVoiceText: string;
  broadcastsCount: number;
}

export interface FarmerCommunityPost {
  id: string;
  authorName: string;
  authorBadge: 'Verified Agronomist' | 'Master Farmer' | 'Organic Specialist' | 'Progressive Farmer';
  location: string;
  crop: string;
  title: string;
  question: string;
  timestamp: string;
  likes: number;
  isSolved: boolean;
  replies: {
    id: string;
    authorName: string;
    isExpert: boolean;
    text: string;
    timestamp: string;
    upvotes: number;
  }[];
}

export interface FPOCollectivePool {
  id: string;
  title: string;
  fpoName: string;
  type: 'Input Buying (Fertilizer/Seed)' | 'Output Selling (Grain Pooling)';
  item: string;
  targetQuantity: string;
  currentCommitted: string;
  percentFulfilled: number;
  retailMarketRate: string;
  discountedFpoRate: string;
  savingsPerFarmer: string;
  deadline: string;
  location: string;
}

export type StakesTier = 
  | 'Tier 1: Emergency Salvage (Rapid Yield/Tree Loss)' 
  | 'Tier 2: Export & MRL Residue Compliance' 
  | 'Tier 3: Soil Salinity, Toxicity & Fertigation Shock' 
  | 'Tier 4: High-Value Capital & Orchard Investment';

export type ConsultationStatus = 
  | 'SUBMITTED' 
  | 'TRIAGED_TO_SPECIALIST' 
  | 'UNDER_CLINICAL_REVIEW' 
  | 'PRESCRIPTION_ISSUED' 
  | 'RESOLVED';

export interface VerifiedExpert {
  id: string;
  name: string;
  title: string;
  specialization: 'Plant Pathology & Epidemics' | 'Soil Chemistry & Fertigation' | 'Horticulture & Export Quality' | 'Hydrology, Salinity & Drip' | 'Entomology & IPM Resistance';
  institution: string;
  icarRegistrationId: string;
  experienceYears: number;
  solvedCasesCount: number;
  rating: number;
  avgResponseTimeHours: number;
  supportedLanguages: string[];
  isOnline: boolean;
  avatarColor: string;
  bio: string;
  consultationFeeTier: 'Free (ICAR/Govt Subsidized)' | 'Priority Fast-Track (₹199)' | 'On-Field Video Visit (₹499)';
}

export interface ChemicalPrescriptionItem {
  tradeNameOrGeneric: string;
  activeIngredient: string;
  dosagePerLiter: string;
  totalPerAcre: string;
  applicationMethod: 'Foliar Spray (Micro-droplet)' | 'Drip Fertigation / Drenching' | 'Soil Incorporation' | 'Stem Painting';
  waterVolumePerAcre: string;
  optimalSprayTiming: string;
  safeWithholdingPeriodDays: number;
  tankMixSafetyNotes: string;
}

export interface AgronomistPrescription {
  id: string;
  expertId: string;
  expertName: string;
  expertTitle: string;
  institution: string;
  registrationNumber: string;
  differentialDiagnosis: string;
  rootCauseAnalysis: string;
  urgencyLevel: 'CRITICAL_48H' | 'HIGH_ALERT' | 'STANDARD_ROUTINE';
  chemicalTreatments: ChemicalPrescriptionItem[];
  biologicalTreatments: string[];
  fertigationAdjustment: string;
  irrigationScheduleChange: string;
  withholdingPeriodDays: number;
  precautionsAndWarnings: string[];
  issuedAt: string;
  digitalSignatureHash: string;
  audioSummaryText: string;
}

export interface ConsultationThreadMessage {
  id: string;
  senderType: 'FARMER' | 'EXPERT' | 'SYSTEM_TRIAGE';
  senderName: string;
  senderBadge?: string;
  text: string;
  timestamp: string;
  isPrescriptionUpdate?: boolean;
}

export interface ConsultationTicket {
  id: string;
  farmerId: string;
  farmerName: string;
  farmerPhone: string;
  location: string;
  district: string;
  crop: string;
  variety: string;
  cropAgeDays: number;
  acreageAffected: number;
  totalFarmAcreage: number;
  estimatedFinancialRisk: number;
  stakesTier: StakesTier;
  urgency: 'EMERGENCY_2H' | 'FAST_TRACK_12H' | 'STANDARD_24H';
  title: string;
  symptomsDescription: string;
  pastSpraysLast15Days: string;
  soilTestDataAttached?: {
    ph: number;
    ecSalinity: string;
    npkStatus: string;
  };
  weatherContextSummary?: string;
  photoCount: number;
  targetExpertId: string;
  assignedExpert?: VerifiedExpert;
  status: ConsultationStatus;
  createdAt: string;
  updatedAt: string;
  prescription?: AgronomistPrescription;
  threadMessages: ConsultationThreadMessage[];
  secondOpinionRequested?: boolean;
  secondOpinionExpertName?: string;
  secondOpinionPrescription?: string;
}


