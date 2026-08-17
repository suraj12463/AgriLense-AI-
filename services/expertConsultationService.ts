import { 
  collection, 
  getDocs, 
  doc, 
  setDoc, 
  updateDoc, 
  getDoc,
  query,
  orderBy
} from 'firebase/firestore';
import { db } from './firebase';
import { 
  VerifiedExpert, 
  ConsultationTicket, 
  AgronomistPrescription, 
  ConsultationThreadMessage 
} from '../types';

export const VERIFIED_EXPERTS: VerifiedExpert[] = [
  {
    id: 'exp-1',
    name: 'Dr. R. K. Shirole',
    title: 'Principal Scientist & Chief Plant Pathologist',
    specialization: 'Plant Pathology & Epidemics',
    institution: 'ICAR - Indian Agricultural Research Institute (IARI)',
    icarRegistrationId: 'ICAR-PP-2009-8841',
    experienceYears: 24,
    solvedCasesCount: 1420,
    rating: 4.96,
    avgResponseTimeHours: 1.5,
    supportedLanguages: ['English', 'Hindi (हिंदी)', 'Marathi (मराठी)'],
    isOnline: true,
    avatarColor: 'emerald',
    bio: 'Specialist in fungal spore resistance, downy mildew epidemics, bacterial blight in high-value horticulture, and emergency chemical salvage protocols.',
    consultationFeeTier: 'Free (ICAR/Govt Subsidized)'
  },
  {
    id: 'exp-2',
    name: 'Prof. S. P. Kulkarni',
    title: 'Dean of Soil Sciences & Plant Nutrition (Retd.)',
    specialization: 'Soil Chemistry & Fertigation',
    institution: 'Mahatma Phule Krishi Vidyapeeth (MPKV), Rahuri',
    icarRegistrationId: 'SAU-MPKV-SS-1998-331',
    experienceYears: 31,
    solvedCasesCount: 2150,
    rating: 4.98,
    avgResponseTimeHours: 2.0,
    supportedLanguages: ['English', 'Marathi (मराठी)', 'Hindi (हिंदी)'],
    isOnline: true,
    avatarColor: 'amber',
    bio: 'Expert in calcareous soil remediation, electrical conductivity (EC) shock recovery, micronutrient chelation (EDTA/EDDHA), and drip fertigation balancing.',
    consultationFeeTier: 'Free (ICAR/Govt Subsidized)'
  },
  {
    id: 'exp-3',
    name: 'Dr. Meenakshi Sundaram',
    title: 'Senior Export Agronomist & MRL Quality Auditor',
    specialization: 'Horticulture & Export Quality',
    institution: 'National Research Centre for Grapes (NRCG) / APEDA Panel',
    icarRegistrationId: 'APEDA-NRCG-MRL-2014-509',
    experienceYears: 18,
    solvedCasesCount: 980,
    rating: 4.92,
    avgResponseTimeHours: 1.8,
    supportedLanguages: ['English', 'Hindi (हिंदी)', 'Telugu (తెలుగు)', 'Kannada (ಕನ್ನಡ)'],
    isOnline: true,
    avatarColor: 'indigo',
    bio: 'Specialist in EU/Gulf export residue standards, Maximum Residue Limit (MRL) clearance schedules, pre-harvest interval (PHI) timing, and berry sizing.',
    consultationFeeTier: 'Priority Fast-Track (₹199)'
  },
  {
    id: 'exp-4',
    name: 'Er. Arvind Deshmukh',
    title: 'Chief Irrigation Engineer & Hydrologist',
    specialization: 'Hydrology, Salinity & Drip',
    institution: 'Central Soil Salinity Research Institute (CSSRI)',
    icarRegistrationId: 'CSSRI-IRR-2011-742',
    experienceYears: 20,
    solvedCasesCount: 840,
    rating: 4.88,
    avgResponseTimeHours: 3.0,
    supportedLanguages: ['English', 'Marathi (मराठी)', 'Hindi (हिंदी)'],
    isOnline: false,
    avatarColor: 'sky',
    bio: 'Specializes in high sodium adsorption ratio (SAR) borewell water mitigation, sub-surface drip line unclogging, and gypsum/acid injection balancing.',
    consultationFeeTier: 'Free (ICAR/Govt Subsidized)'
  },
  {
    id: 'exp-5',
    name: 'Dr. H. B. Chauhan',
    title: 'Insect Toxicology & Bio-Control Specialist',
    specialization: 'Entomology & IPM Resistance',
    institution: 'Directorate of Plant Protection, Quarantine & Storage (DPPQS)',
    icarRegistrationId: 'DPPQS-ENT-2015-612',
    experienceYears: 16,
    solvedCasesCount: 1110,
    rating: 4.94,
    avgResponseTimeHours: 2.2,
    supportedLanguages: ['English', 'Hindi (हिंदी)', 'Gujarati', 'Marathi'],
    isOnline: true,
    avatarColor: 'rose',
    bio: 'Authority on insecticide resistance management (IRM), pink bollworm mating disruption pheromones, and high-density entomopathogenic fungal drenching.',
    consultationFeeTier: 'Priority Fast-Track (₹199)'
  }
];

export const SEED_CONSULTATIONS: ConsultationTicket[] = [
  {
    id: 'case-8491',
    farmerId: 'farmer-mh-01',
    farmerName: 'Balwantrao Patil',
    farmerPhone: '+91 98223 91002',
    location: 'Pimpalgaon Baswant',
    district: 'Nashik, Maharashtra',
    crop: 'Export Table Grapes',
    variety: 'Thompson Seedless (Super Sonaka)',
    cropAgeDays: 95,
    acreageAffected: 6.5,
    totalFarmAcreage: 12.0,
    estimatedFinancialRisk: 1450000,
    stakesTier: 'Tier 2: Export & MRL Residue Compliance',
    urgency: 'EMERGENCY_2H',
    title: 'Pre-Harvest Downy Mildew + Botrytis bunch rot with 22 days left to APEDA export harvest window',
    symptomsDescription: 'Persistent morning fog for 3 consecutive days has triggered water-soaked lesions on grape rachis and premature berry cracking in block-2. Export lot is booked for Rotterdam container packing in 22 days. Need chemical formulation that stops sporulation without violating EU MRL limits.',
    pastSpraysLast15Days: 'Day -14: Azoxystrobin 23% SC @ 1ml/L. Day -7: Potassium Phosphonate @ 2.5g/L + Mancozeb @ 2g/L.',
    soilTestDataAttached: {
      ph: 7.4,
      ecSalinity: '1.2 dS/m (Normal)',
      npkStatus: 'N: Balanced, P: High, K: Adequate'
    },
    weatherContextSummary: 'Relative humidity: 91% at 06:00 AM, Night temp: 13.5°C, Dew point reached for 6.2 hours.',
    photoCount: 4,
    targetExpertId: 'exp-3',
    assignedExpert: VERIFIED_EXPERTS[2], // Dr. Meenakshi Sundaram
    status: 'PRESCRIPTION_ISSUED',
    createdAt: '2026-08-16T18:30:00Z',
    updatedAt: '2026-08-17T08:15:00Z',
    prescription: {
      id: 'rx-8491-01',
      expertId: 'exp-3',
      expertName: 'Dr. Meenakshi Sundaram',
      expertTitle: 'Senior Export Agronomist & MRL Quality Auditor',
      institution: 'NRCG / APEDA Quality Audit Council',
      registrationNumber: 'APEDA-NRCG-MRL-2014-509',
      differentialDiagnosis: 'Mixed Early Rachis Infection of Plasmopara viticola (Downy Mildew) compounded by secondary Botrytis cinerea cluster rot.',
      rootCauseAnalysis: 'Extended leaf wetness duration (>6 hours) during berry softening phase (veraison) created microclimate for spore germination. Previous Strobilurin spray (Azoxystrobin) has passed its effective protective window.',
      urgencyLevel: 'CRITICAL_48H',
      chemicalTreatments: [
        {
          tradeNameOrGeneric: 'Mandipropamid 23.4% SC',
          activeIngredient: 'Mandipropamid (Carboxylic Acid Amides - CAA group)',
          dosagePerLiter: '0.8 ml / Liter',
          totalPerAcre: '160 ml in 200L water',
          applicationMethod: 'Foliar Spray (Micro-droplet)',
          waterVolumePerAcre: '200 Liters / acre',
          optimalSprayTiming: 'Early Morning (06:30 - 08:30 AM) with zero wind drift',
          safeWithholdingPeriodDays: 14,
          tankMixSafetyNotes: 'Safe for EU MRL (Limit: 2.0 mg/kg). Do NOT tank mix with copper hydroxide or sulfur.'
        },
        {
          tradeNameOrGeneric: 'Fluopyram 200 + Tebuconazole 200 SC',
          activeIngredient: 'Fluopyram + Tebuconazole (Dual SDHI + DMI)',
          dosagePerLiter: '0.5 ml / Liter',
          totalPerAcre: '100 ml / acre',
          applicationMethod: 'Foliar Spray (Micro-droplet)',
          waterVolumePerAcre: '200 Liters / acre',
          optimalSprayTiming: 'Target directly on fruit cluster zone with hollow cone nozzle',
          safeWithholdingPeriodDays: 18,
          tankMixSafetyNotes: 'Leaves zero visible residue blotches on berry bloom. PHI strictly 18 days.'
        }
      ],
      biologicalTreatments: [
        'Apply Trichoderma harzianum or Bacillus subtilis (1x10^9 CFU/ml) @ 2ml/L 5 days after chemical spray as protective biological biofilm.',
        'Install reflective plastic mulching in row alleys to reduce ground humidity transfer.'
      ],
      fertigationAdjustment: 'Immediately suspend all Nitrate (NO3-) fertigation. Apply Potassium Silicate (2.5ml/L) to strengthen cuticle epidermal cells.',
      irrigationScheduleChange: 'Shift drip irrigation cycle from evening to early morning (07:00 AM) to prevent night canopy humidity spike.',
      withholdingPeriodDays: 18,
      precautionsAndWarnings: [
        'Strictly adhere to 18-day Pre-Harvest Interval (PHI) before initiating harvest for European export consignments.',
        'Use calibrated hollow cone nozzles at 3.5 bar pressure to avoid mechanical abrasion of grape bloom.'
      ],
      issuedAt: '2026-08-17T08:15:00Z',
      digitalSignatureHash: 'SHA256:7f8a9b2c3d4e5f6a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a',
      audioSummaryText: 'Official prescription from Doctor Meenakshi Sundaram. For your Thompson Seedless grapes, apply Mandipropamid at point eight ml per liter combined with Fluopyram at point five ml per liter. This stops both Downy Mildew and Botrytis while strictly respecting European Union export residue limits. Stop all nitrogen fertilizer immediately and maintain an eighteen-day safety withholding interval before harvest.'
    },
    threadMessages: [
      {
        id: 'msg-1',
        senderType: 'FARMER',
        senderName: 'Balwantrao Patil',
        text: 'Doctor, our export consignment packing starts in 22 days. If I spray Mandipropamid today, will there be any risk of container rejection at Rotterdam customs for MRL violation?',
        timestamp: 'Yesterday at 07:10 PM'
      },
      {
        id: 'msg-2',
        senderType: 'EXPERT',
        senderName: 'Dr. Meenakshi Sundaram',
        senderBadge: 'NRCG / APEDA Panel',
        text: 'Balwantrao ji, Mandipropamid has an official APEDA/EU Pre-Harvest Interval (PHI) of 14 days and Fluopyram has 18 days. Since your harvest begins in 22 days, you have a 4-day safety cushion. Your lot will test well below the 0.01 mg/kg default detection threshold. Ensure you do not add any unverified sticking agents.',
        timestamp: 'Today at 08:20 AM',
        isPrescriptionUpdate: false
      }
    ]
  },
  {
    id: 'case-7920',
    farmerId: 'farmer-ka-04',
    farmerName: 'Siddaramaiah Gowda',
    farmerPhone: '+91 94481 22890',
    location: 'Vijayapura (Bijapur)',
    district: 'Vijayapura, Karnataka',
    crop: 'Pomegranate (Bhagawa)',
    variety: 'Bhagawa Ruby Commercial',
    cropAgeDays: 140,
    acreageAffected: 8.0,
    totalFarmAcreage: 8.0,
    estimatedFinancialRisk: 1800000,
    stakesTier: 'Tier 1: Emergency Salvage (Rapid Yield/Tree Loss)',
    urgency: 'EMERGENCY_2H',
    title: 'Severe Oily Spot / Bacterial Blight (Xanthomonas axonopodis pv. punicae) spreading across 8-acre orchard',
    symptomsDescription: "Dark water-soaked angular black oily spots spreading across fruit rinds and stem nodal joints. Cracking of fruits with black 'L' shaped splits observed. Bacterial exudate oozing after sudden evening showers.",
    pastSpraysLast15Days: 'Day -10: Copper Oxychloride 50% WP @ 3g/L. Day -4: Streptocycline @ 0.5g/L.',
    soilTestDataAttached: {
      ph: 8.2,
      ecSalinity: '2.8 dS/m (High Salinity)',
      npkStatus: 'High Calcium, Low Zinc & Boron'
    },
    weatherContextSummary: 'Day Temp: 34°C, Night Temp: 22°C, Intermittent unseasonal drizzle with 78% average humidity.',
    photoCount: 5,
    targetExpertId: 'exp-1',
    assignedExpert: VERIFIED_EXPERTS[0], // Dr. R. K. Shirole
    status: 'PRESCRIPTION_ISSUED',
    createdAt: '2026-08-15T10:00:00Z',
    updatedAt: '2026-08-15T12:30:00Z',
    prescription: {
      id: 'rx-7920-01',
      expertId: 'exp-1',
      expertName: 'Dr. R. K. Shirole',
      expertTitle: 'Principal Scientist & Chief Plant Pathologist',
      institution: 'ICAR - Indian Agricultural Research Institute',
      registrationNumber: 'ICAR-PP-2009-8841',
      differentialDiagnosis: 'Acute Epiphytotic Outbreak of Bacterial Blight (Xanthomonas axonopodis pv. punicae) exacerbated by high soil pH and calcium lockup.',
      rootCauseAnalysis: 'Bacterial inoculum entered through stem nodal micro-cracks and lenticels during drizzle. Streptocycline alone has developed localized resistance in North Karnataka orchards.',
      urgencyLevel: 'CRITICAL_48H',
      chemicalTreatments: [
        {
          tradeNameOrGeneric: 'Copper Hydroxide 53.8% DF + 2-Bromo-2-Nitropropane-1,3-Diol (Bronopol)',
          activeIngredient: 'Copper Hydroxide @ 2g/L + Bronopol 95% @ 0.5g/L',
          dosagePerLiter: '2.0g + 0.5g / Liter water',
          totalPerAcre: '400g Copper + 100g Bronopol in 200L water',
          applicationMethod: 'Foliar Spray (Micro-droplet)',
          waterVolumePerAcre: '200 Liters / acre',
          optimalSprayTiming: 'Immediate afternoon spray covering fruit surfaces and stem crotches',
          safeWithholdingPeriodDays: 20,
          tankMixSafetyNotes: 'Ensure spray water pH is corrected to 6.5 using agricultural citric acid (0.5g/L) before mixing copper.'
        },
        {
          tradeNameOrGeneric: 'Bordeaux Paste Stem Painting (10%)',
          activeIngredient: '1kg Copper Sulphate + 1kg Slaked Lime in 10L water',
          dosagePerLiter: 'Direct stem paint application',
          totalPerAcre: 'Manual brush application on primary scaffold branches',
          applicationMethod: 'Stem Painting',
          waterVolumePerAcre: '10 Liters paste per 100 trees',
          optimalSprayTiming: 'Paint main trunk from ground level up to 1.5 feet',
          safeWithholdingPeriodDays: 0,
          tankMixSafetyNotes: 'Seals bacterial cankers and stops xylem vascular clogging.'
        }
      ],
      biologicalTreatments: [
        'Drench root zone with Pseudomonas fluorescens (2x10^8 CFU/g) @ 5g/L to induce Systemic Acquired Resistance (SAR).',
        'Prune and incinerate all infected mummified fruits and blighted twigs outside the orchard perimeter.'
      ],
      fertigationAdjustment: 'Apply elemental sulfur 90% WDG @ 3kg/acre via drip to bring root-zone pH down from 8.2 toward 7.2.',
      irrigationScheduleChange: 'Avoid overhead sprinkler or micro-jet splash. Maintain strictly sub-canopy drip lines to keep canopy dry.',
      withholdingPeriodDays: 20,
      precautionsAndWarnings: [
        'Disinfect all pruning shears in 2% sodium hypochlorite solution between every single tree to prevent cross-contamination.',
        'Never spray copper formulations in intense noon heat (>36°C) to prevent phytotoxic rind burning.'
      ],
      issuedAt: '2026-08-15T12:30:00Z',
      digitalSignatureHash: 'SHA256:3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f3a4b',
      audioSummaryText: 'Urgent prescription from Doctor Shirole for pomegranate bacterial blight. Immediately apply Copper Hydroxide at two grams per liter plus Bronopol at point five grams per liter with water acidified to pH six point five. Paint the main tree trunks with ten percent Bordeaux paste. Prune and burn all infected fruits immediately.'
    },
    threadMessages: []
  }
];

// Helper to interact with Firestore with fallback to LocalStorage/State
export async function getConsultationTicketsFromFirestore(): Promise<ConsultationTicket[]> {
  try {
    const consultationsCol = collection(db, 'expert_consultations');
    const q = query(consultationsCol, orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);
    
    if (snapshot.empty) {
      // Return seeded consultations
      return SEED_CONSULTATIONS;
    }

    const firestoreTickets: ConsultationTicket[] = [];
    snapshot.forEach((docSnap) => {
      firestoreTickets.push(docSnap.data() as ConsultationTicket);
    });

    // Merge any seed tickets not in firestore
    const merged = [...firestoreTickets];
    for (const seed of SEED_CONSULTATIONS) {
      if (!merged.some(t => t.id === seed.id)) {
        merged.push(seed);
      }
    }

    return merged;
  } catch (err) {
    console.warn('Firestore fetch fallback to seed data:', err);
    // Try localStorage fallback
    const cached = localStorage.getItem('agrolens_expert_consultations');
    if (cached) {
      try {
        return JSON.parse(cached);
      } catch (e) {
        // ignore
      }
    }
    return SEED_CONSULTATIONS;
  }
}

export async function saveConsultationTicketToFirestore(ticket: ConsultationTicket): Promise<void> {
  try {
    const docRef = doc(db, 'expert_consultations', ticket.id);
    await setDoc(docRef, ticket);
  } catch (err) {
    console.warn('Firestore setDoc fallback to localStorage:', err);
  }

  // Always update local cache
  try {
    const current = await getConsultationTicketsFromFirestore();
    const updated = [ticket, ...current.filter(t => t.id !== ticket.id)];
    localStorage.setItem('agrolens_expert_consultations', JSON.stringify(updated));
  } catch (e) {
    // ignore
  }
}

export async function updateConsultationTicketInFirestore(ticketId: string, updates: Partial<ConsultationTicket>): Promise<void> {
  try {
    const docRef = doc(db, 'expert_consultations', ticketId);
    await updateDoc(docRef, updates);
  } catch (err) {
    console.warn('Firestore updateDoc fallback to localStorage:', err);
  }

  try {
    const current = await getConsultationTicketsFromFirestore();
    const updated = current.map(t => t.id === ticketId ? { ...t, ...updates } : t);
    localStorage.setItem('agrolens_expert_consultations', JSON.stringify(updated));
  } catch (e) {
    // ignore
  }
}
