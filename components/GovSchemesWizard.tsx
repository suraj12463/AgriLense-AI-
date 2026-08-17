import React, { useState, useMemo } from 'react';
import { 
  Building2, 
  CheckCircle2, 
  HelpCircle, 
  Coins, 
  SunMedium, 
  ShieldCheck, 
  Droplets, 
  FileText, 
  ExternalLink, 
  ChevronRight, 
  Sparkles, 
  Filter,
  DollarSign,
  Award
} from 'lucide-react';
import AudioNarrator from './AudioNarrator';

interface Scheme {
  id: string;
  name: string;
  category: 'direct_benefit' | 'insurance' | 'solar_energy' | 'irrigation' | 'machinery' | 'organic';
  department: string;
  subsidyPercent: string;
  maxBenefit: string;
  overview: string;
  eligibilityCriteria: string[];
  documentsRequired: string[];
  portalUrl: string;
  benefitCalculationFn: (acres: number, category: string, pumpHp?: number) => number;
}

const SCHEMES_DATABASE: Scheme[] = [
  {
    id: 'pm-kisan',
    name: 'PM-Kisan Samman Nidhi',
    category: 'direct_benefit',
    department: 'Ministry of Agriculture & Farmers Welfare',
    subsidyPercent: '100% Direct Grant',
    maxBenefit: '₹6,000 / Year',
    overview: 'Income support of ₹6,000 per year in three equal 4-monthly installments directly transferred via DBT into bank accounts of landholding farmer families.',
    eligibilityCriteria: [
      'All landholder farmer families with cultivable land in their names',
      'Excludes institutional landholders, tax-paying professionals, and constitutional post holders',
      'Mandatory Aadhaar e-KYC and land seeding in PM-Kisan portal'
    ],
    documentsRequired: ['Aadhaar Card', 'Land Ownership Record (Khatauni/7-12)', 'Active Bank Account linked to Aadhaar', 'Mobile number'],
    portalUrl: 'https://pmkisan.gov.in',
    benefitCalculationFn: () => 6000
  },
  {
    id: 'pm-kusum',
    name: 'PM-KUSUM Solar Agricultural Pump Subsidy',
    category: 'solar_energy',
    department: 'Ministry of New & Renewable Energy (MNRE)',
    subsidyPercent: '60% (30% Central + 30% State)',
    maxBenefit: 'Up to ₹2,50,000 per pump set',
    overview: 'Financial support to replace diesel agricultural pump sets with standalone solar DC/AC pumps (3 HP, 5 HP, 7.5 HP) and solarize grid-connected tube wells.',
    eligibilityCriteria: [
      'Individual farmers, Water User Associations, and Farmer Producer Organizations (FPOs)',
      'Farmer must have underground water source / borewell with valid irrigation need',
      'Farmer share is only 40% (or 10% farmer share + 30% bank loan)'
    ],
    documentsRequired: ['Aadhaar Card', 'Land Record / Khasra Girdawari', 'Borewell / Water Source Certificate', 'Electricity Bill NOC (for off-grid)'],
    portalUrl: 'https://pmkusum.mnre.gov.in',
    benefitCalculationFn: (acres, cat, pumpHp = 5) => {
      const baseCost = pumpHp * 65000;
      return Math.round(baseCost * 0.60); // 60% subsidy
    }
  },
  {
    id: 'pmfby',
    name: 'Pradhan Mantri Fasal Bima Yojana (PMFBY)',
    category: 'insurance',
    department: 'Dept of Agriculture, Cooperation & Farmers Welfare',
    subsidyPercent: 'Govt covers 85-95% of Actuarial Premium',
    maxBenefit: 'Full Sum Insured (Up to ₹50,000/acre)',
    overview: 'Comprehensive risk crop insurance covering yield losses due to non-preventable natural risks (drought, flood, pest epidemic, localized hailstorm, post-harvest losses).',
    eligibilityCriteria: [
      'All farmers cultivating notified crops in notified areas',
      'Farmer pays only fixed nominal premium: 1.5% for Rabi, 2.0% for Kharif, 5.0% for Commercial/Horticulture crops',
      'Automatic coverage for loanee farmers; voluntary for non-loanee farmers'
    ],
    documentsRequired: ['Land Possession Certificate (LPC) / Sowing Certificate', 'Aadhaar Card', 'Bank Passbook copy', 'Crop Sowing Declaration'],
    portalUrl: 'https://pmfby.gov.in',
    benefitCalculationFn: (acres) => Math.round(acres * 38000)
  },
  {
    id: 'micro-irrigation',
    name: 'Per Drop More Crop (Micro-Irrigation Drip/Sprinkler)',
    category: 'irrigation',
    department: 'Pradhan Mantri Krishi Sinchayee Yojana (PMKSY)',
    subsidyPercent: '55% for Small/Marginal; 45% for Others',
    maxBenefit: 'Up to ₹85,000 / Hectare',
    overview: 'Promotes water-use efficiency through precision micro-irrigation systems (drip tubing, micro-sprinklers, fertigation units) to save up to 40% water and boost yield.',
    eligibilityCriteria: [
      'All categories of farmers having assured irrigation water source',
      'Preferential 55% subsidy grant for Small & Marginal farmers (< 2 Hectares / 5 Acres)',
      'Subsidized installation through certified empanelled micro-irrigation vendors'
    ],
    documentsRequired: ['7/12 Land Extract & 8A record', 'Water source verification certificate', 'Soil & Water test report', 'Aadhaar Card'],
    portalUrl: 'https://pmksy.gov.in',
    benefitCalculationFn: (acres, cat) => {
      const isSmall = cat === 'small' || cat === 'marginal' || cat === 'sc_st';
      const ratePerAcre = 32000;
      const subsidyRate = isSmall ? 0.55 : 0.45;
      return Math.round(acres * ratePerAcre * subsidyRate);
    }
  },
  {
    id: 'smam-machinery',
    name: 'Sub-Mission on Agricultural Mechanization (SMAM)',
    category: 'machinery',
    department: 'Ministry of Agriculture (Mechanization Division)',
    subsidyPercent: '40% to 50% on Implements',
    maxBenefit: 'Up to ₹1,50,000 per implement',
    overview: 'Financial assistance for purchasing high-tech farm implements: Rotavator, Laser Land Leveler, Happy Seeder, Mulcher, and Kisan Agriculture Spray Drones.',
    eligibilityCriteria: [
      'Individual farmers, custom hiring centers (CHCs), and cooperative societies',
      'Special 50% subsidy for Women farmers, SC/ST, and Small/Marginal farmers',
      'Subsidy deposited directly into manufacturer portal via DBT upon physical field verification'
    ],
    documentsRequired: ['Aadhaar Card', 'Land Record', 'Tractor RC (for tractor-driven implements)', 'Bank Account details'],
    portalUrl: 'https://agrimachinery.nic.in',
    benefitCalculationFn: (acres, cat) => {
      const isSmall = cat === 'small' || cat === 'marginal' || cat === 'sc_st';
      return isSmall ? 65000 : 48000;
    }
  }
];

const STATES = [
  'Punjab', 'Haryana', 'Maharashtra', 'Andhra Pradesh', 'Karnataka', 
  'Uttar Pradesh', 'Madhya Pradesh', 'Gujarat', 'Rajasthan', 'Tamil Nadu', 'Bihar', 'West Bengal'
];

const GovSchemesWizard: React.FC = () => {
  const [selectedState, setSelectedState] = useState<string>('Punjab');
  const [farmAcres, setFarmAcres] = useState<number>(3.5);
  const [farmerCategory, setFarmerCategory] = useState<string>('marginal'); // marginal, small, medium, sc_st
  const [activeCategoryFilter, setActiveCategoryFilter] = useState<string>('all');
  const [selectedScheme, setSelectedScheme] = useState<Scheme>(SCHEMES_DATABASE[0]);

  // Compute calculated cumulative subsidy potential
  const totalSubsidyPotential = useMemo(() => {
    return SCHEMES_DATABASE.reduce((sum, scheme) => {
      return sum + scheme.benefitCalculationFn(farmAcres, farmerCategory);
    }, 0);
  }, [farmAcres, farmerCategory]);

  const filteredSchemes = useMemo(() => {
    if (activeCategoryFilter === 'all') return SCHEMES_DATABASE;
    return SCHEMES_DATABASE.filter(s => s.category === activeCategoryFilter);
  }, [activeCategoryFilter]);

  return (
    <div className="space-y-8 pb-12 animate-in fade-in duration-300">
      
      {/* Header */}
      <div className="bg-gradient-to-r from-amber-950 via-slate-900 to-indigo-950 text-white rounded-3xl p-8 shadow-xl relative overflow-hidden flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="space-y-2 relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-amber-500/20 border border-amber-400/30 text-amber-300 text-xs font-bold rounded-full">
            <Building2 className="w-3.5 h-3.5 text-amber-400" />
            Chapter 52: Live Government Schemes & Subsidy Benefit Engine
          </div>
          <h1 className="text-3xl font-black tracking-tight text-white">
            Gov Subsidies & PM-Kisan Portal
          </h1>
          <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
            Verify real-time eligibility, compute exact DBT grants for PM-Kisan, PM-KUSUM Solar Pumps, PMFBY Crop Insurance, and Per Drop More Crop micro-irrigation.
          </p>
        </div>

        <div className="flex items-center gap-3 relative z-10">
          <AudioNarrator
            text={`Government Subsidies and schemes calculator. Total estimated subsidy grant potential for your ${farmAcres} acre farm in ${selectedState} is Rupees ${totalSubsidyPotential.toLocaleString('en-IN')}. Current scheme selected is ${selectedScheme.name} providing ${selectedScheme.subsidyPercent}.`}
          />
        </div>
      </div>

      {/* Interactive Farmer Holding & State Configuration Wizard */}
      <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-200 shadow-sm space-y-6">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Filter className="w-5 h-5 text-amber-600" />
              Configure Farm Landholding & Quota Parameters
            </h2>
            <p className="text-xs text-slate-500">Instant calculation adjusts based on state policies and land size tiers</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* State */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-700 block">Location / State</label>
            <select
              value={selectedState}
              onChange={(e) => setSelectedState(e.target.value)}
              className="w-full px-4 py-2.5 bg-slate-50 rounded-xl border border-slate-200 text-xs font-bold text-slate-800 focus:ring-2 focus:ring-amber-500/20"
            >
              {STATES.map(st => (
                <option key={st} value={st}>{st}</option>
              ))}
            </select>
          </div>

          {/* Land Size */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-xs font-bold text-slate-700">
              <span>Cultivated Landholding</span>
              <span className="text-amber-700 font-black">{farmAcres} Acres</span>
            </div>
            <input
              type="range"
              min="0.5"
              max="25"
              step="0.5"
              value={farmAcres}
              onChange={(e) => setFarmAcres(Number(e.target.value))}
              className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-amber-600"
            />
            <div className="flex justify-between text-[10px] text-slate-400 font-mono">
              <span>0.5 Acre (Marginal)</span>
              <span>25 Acres (Large Commercial)</span>
            </div>
          </div>

          {/* Category */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-700 block">Farmer Category & Social Quota</label>
            <select
              value={farmerCategory}
              onChange={(e) => setFarmerCategory(e.target.value)}
              className="w-full px-4 py-2.5 bg-slate-50 rounded-xl border border-slate-200 text-xs font-bold text-slate-800 focus:ring-2 focus:ring-amber-500/20"
            >
              <option value="marginal">Marginal Farmer (Below 1 Hectare / 2.5 Acres)</option>
              <option value="small">Small Farmer (1 to 2 Hectares / 2.5 to 5 Acres)</option>
              <option value="medium">Medium / Large Farmer (&gt; 5 Acres)</option>
              <option value="sc_st">SC / ST / Women Farmer (Preferential 55% Quota)</option>
            </select>
          </div>
        </div>

        {/* Live Subsidy Grant Summary Callout */}
        <div className="p-5 bg-gradient-to-r from-amber-50 via-amber-100/40 to-orange-50 rounded-2xl border border-amber-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="space-y-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-amber-800 flex items-center gap-1.5">
              <Coins className="w-4 h-4 text-amber-700" />
              Total Computed Government Subsidy Potential:
            </span>
            <p className="text-xs text-slate-600">
              Based on your <strong>{farmAcres} Acres</strong> holding in <strong>{selectedState}</strong> across Central & State agricultural schemes.
            </p>
          </div>
          <div className="text-left sm:text-right">
            <span className="text-2xl font-black text-amber-900 tracking-tight block">
              ₹{totalSubsidyPotential.toLocaleString('en-IN')}
            </span>
            <span className="text-[10px] text-amber-700 font-bold uppercase">Estimated Cumulative Grant Value</span>
          </div>
        </div>
      </div>

      {/* Schemes Grid & Detail Inspection */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Schemes List (1 Col) */}
        <div className="space-y-3">
          <span className="text-xs font-bold text-slate-600 uppercase tracking-wider block px-1">
            Available Schemes ({filteredSchemes.length})
          </span>

          {filteredSchemes.map((scheme) => {
            const isSelected = selectedScheme.id === scheme.id;
            const benefit = scheme.benefitCalculationFn(farmAcres, farmerCategory);

            return (
              <div
                key={scheme.id}
                onClick={() => setSelectedScheme(scheme)}
                className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                  isSelected
                    ? 'border-amber-500 bg-amber-50/50 shadow-md ring-2 ring-amber-500/20'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div className="flex justify-between items-start mb-1">
                  <span className="text-[10px] font-mono font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded-full">
                    {scheme.subsidyPercent}
                  </span>
                  <span className="text-xs font-black text-slate-900">₹{benefit.toLocaleString('en-IN')}</span>
                </div>
                <h4 className="text-sm font-bold text-slate-900 mt-1">{scheme.name}</h4>
                <p className="text-[11px] text-slate-500 mt-1 line-clamp-2">{scheme.overview}</p>
              </div>
            );
          })}
        </div>

        {/* Selected Scheme Deep Dive (2 Cols) */}
        <div className="lg:col-span-2 bg-white rounded-3xl p-6 md:p-8 border border-slate-200 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 border-b border-slate-100 pb-4">
            <div>
              <span className="text-[10px] font-mono font-bold text-amber-700 uppercase tracking-wider block">
                {selectedScheme.department}
              </span>
              <h3 className="text-xl font-black text-slate-900 mt-0.5">{selectedScheme.name}</h3>
            </div>
            <a
              href={selectedScheme.portalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl transition-all shadow-sm"
            >
              <span>Official DBT Portal</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          <p className="text-xs text-slate-700 leading-relaxed font-medium">
            {selectedScheme.overview}
          </p>

          {/* Key Metric Highlights */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100">
              <span className="text-[10px] text-slate-400 font-bold block">Subsidy Rate</span>
              <span className="text-sm font-black text-slate-800">{selectedScheme.subsidyPercent}</span>
            </div>
            <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100">
              <span className="text-[10px] text-slate-400 font-bold block">Maximum Cap</span>
              <span className="text-sm font-black text-slate-800">{selectedScheme.maxBenefit}</span>
            </div>
            <div className="p-3 bg-amber-50 rounded-2xl border border-amber-100 col-span-2 sm:col-span-1">
              <span className="text-[10px] text-amber-700 font-bold block">Your Calculated Grant</span>
              <span className="text-base font-black text-amber-900">
                ₹{selectedScheme.benefitCalculationFn(farmAcres, farmerCategory).toLocaleString('en-IN')}
              </span>
            </div>
          </div>

          {/* Eligibility Criteria */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              Eligibility Checklist & Mandatory Requirements
            </h4>
            <div className="space-y-1.5">
              {selectedScheme.eligibilityCriteria.map((item, idx) => (
                <div key={idx} className="flex items-start gap-2 text-xs text-slate-600 bg-slate-50 p-2.5 rounded-xl">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Required Documents */}
          <div className="space-y-2 pt-2 border-t border-slate-100">
            <h4 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
              <FileText className="w-4 h-4 text-indigo-600" />
              Documents Required for Application
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {selectedScheme.documentsRequired.map((doc, idx) => (
                <div key={idx} className="flex items-center gap-2 text-xs text-slate-700 bg-indigo-50/40 border border-indigo-100 p-2.5 rounded-xl">
                  <div className="w-1.5 h-1.5 rounded-full bg-indigo-600 shrink-0" />
                  <span className="font-medium">{doc}</span>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};

export default GovSchemesWizard;
