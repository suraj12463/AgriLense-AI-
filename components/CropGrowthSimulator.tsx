import React, { useState, useMemo } from 'react';
import { 
  Sprout, 
  Calendar, 
  Sun, 
  Thermometer, 
  Droplets, 
  CheckCircle2, 
  Sparkles, 
  ChevronRight, 
  AlertCircle,
  TrendingUp,
  Award,
  Layers,
  ArrowRight
} from 'lucide-react';
import AudioNarrator from './AudioNarrator';

interface GrowthStage {
  stageNumber: number;
  name: string;
  gddRequired: number; // Accumulated GDD range
  daysFromSowing: number;
  description: string;
  irrigationCriticality: 'High' | 'Medium' | 'Low';
  fertilizerAction: string;
  pestCheck: string;
  growthVisualPercent: number;
}

interface CropPhenology {
  cropName: string;
  variety: string;
  baseTemp: number; // Tbase in °C
  totalGddToMaturity: number;
  typicalDurationDays: number;
  stages: GrowthStage[];
}

const CROPS_PHENOLOGY_DATA: Record<string, CropPhenology> = {
  wheat: {
    cropName: 'Wheat (HYV)',
    variety: 'PBW-550 / HD-2967',
    baseTemp: 4.5,
    totalGddToMaturity: 1950,
    typicalDurationDays: 135,
    stages: [
      {
        stageNumber: 1,
        name: 'Germination & Emergence',
        gddRequired: 180,
        daysFromSowing: 10,
        description: 'Radicle & coleoptile pierce through soil. Seedling establishes root system.',
        irrigationCriticality: 'Medium',
        fertilizerAction: 'Basal DAP (55 kg/acre) + MOP (20 kg/acre) applied during sowing.',
        pestCheck: 'Check for termite attack or seedling blight in sandy soils.',
        growthVisualPercent: 15
      },
      {
        stageNumber: 2,
        name: 'Crown Root Initiation (CRI) & Tillering',
        gddRequired: 420,
        daysFromSowing: 24,
        description: 'Most critical stage for tillering. Crown roots develop 2cm below soil.',
        irrigationCriticality: 'High',
        fertilizerAction: '1st Top Dressing: 35 kg/acre Urea + 5 kg Zinc Sulfate (21%).',
        pestCheck: 'Scout for early phalaris minor weed infestation; apply selective herbicide.',
        growthVisualPercent: 32
      },
      {
        stageNumber: 3,
        name: 'Jointing & Stem Elongation',
        gddRequired: 850,
        daysFromSowing: 55,
        description: 'Nodes become visible above soil. Rapid vegetative elongation.',
        irrigationCriticality: 'Medium',
        fertilizerAction: '2nd Top Dressing: 30 kg/acre Urea before second irrigation.',
        pestCheck: 'Monitor leaves for early signs of Yellow/Stripe Rust (Puccinia striiformis).',
        growthVisualPercent: 55
      },
      {
        stageNumber: 4,
        name: 'Booting & Heading (Ear Emergence)',
        gddRequired: 1250,
        daysFromSowing: 82,
        description: 'Flag leaf sheath swells as ear head emerges. Maximum photosynthesis period.',
        irrigationCriticality: 'High',
        fertilizerAction: 'Foliar spray of 0:52:34 (Monopotassium Phosphate @ 1.5%) + Boron 20%.',
        pestCheck: 'Inspect spikelets for aphid colonies or powdery mildew.',
        growthVisualPercent: 75
      },
      {
        stageNumber: 5,
        name: 'Anthesis & Grain Milk/Dough Stage',
        gddRequired: 1650,
        daysFromSowing: 108,
        description: 'Pollination occurs followed by starch accumulation in kernels.',
        irrigationCriticality: 'High',
        fertilizerAction: 'Foliar spray of 13:0:45 (Potassium Nitrate @ 1%) to prevent terminal heat stress.',
        pestCheck: 'Guard against brown plant bug or armyworm damage on developing heads.',
        growthVisualPercent: 90
      },
      {
        stageNumber: 6,
        name: 'Physiological Maturity & Harvest',
        gddRequired: 1950,
        daysFromSowing: 135,
        description: 'Grains harden with moisture dropping below 14%. Peduncle turns golden yellow.',
        irrigationCriticality: 'Low',
        fertilizerAction: 'Cease all fertilizer application. Allow natural dry down.',
        pestCheck: 'Prepare clean, rodent-free storage bins and moisture meter.',
        growthVisualPercent: 100
      }
    ]
  },
  rice: {
    cropName: 'Basmati Rice',
    variety: 'Pusa Basmati 1121 / 1509',
    baseTemp: 10.0,
    totalGddToMaturity: 2200,
    typicalDurationDays: 140,
    stages: [
      {
        stageNumber: 1,
        name: 'Nursery & Seedling Emergence',
        gddRequired: 250,
        daysFromSowing: 15,
        description: 'Young seedlings develop 3-4 leaves in nursery bed before field transplantation.',
        irrigationCriticality: 'High',
        fertilizerAction: 'Nursery soil treatment with Trichoderma & 1 kg Urea/100m².',
        pestCheck: 'Scout for seedling thrips and damping-off fungus.',
        growthVisualPercent: 15
      },
      {
        stageNumber: 2,
        name: 'Transplantation & Active Tillering',
        gddRequired: 650,
        daysFromSowing: 40,
        description: 'Hill establishment with 15-20 productive tillers per clump in standing water.',
        irrigationCriticality: 'High',
        fertilizerAction: 'Apply 1st split Urea (30 kg/acre) + Zinc Sulfate (10 kg/acre).',
        pestCheck: 'Monitor for yellow stem borer (dead hearts) and leaf folder.',
        growthVisualPercent: 35
      },
      {
        stageNumber: 3,
        name: 'Panicle Initiation & Booting',
        gddRequired: 1200,
        daysFromSowing: 75,
        description: 'Young panicle differentiates at shoot base. Canopy closes completely.',
        irrigationCriticality: 'High',
        fertilizerAction: 'Apply 2nd split Urea + Muriate of Potash (15 kg/acre).',
        pestCheck: 'Watch for Bacterial Leaf Blight (BLB) and Sheath Blight lesions.',
        growthVisualPercent: 60
      },
      {
        stageNumber: 4,
        name: 'Flowering & Heading',
        gddRequired: 1600,
        daysFromSowing: 98,
        description: 'Panicles emerge fully and anthesis takes place during morning hours.',
        irrigationCriticality: 'High',
        fertilizerAction: 'Spray Nano-Urea (4ml/L) or 0:52:34 for enhanced panicle fertility.',
        pestCheck: 'Scout for Rice Gandhi Bug (Leptocorisa acuta) during milking stage.',
        growthVisualPercent: 80
      },
      {
        stageNumber: 5,
        name: 'Grain Filling & Milk Stage',
        gddRequired: 1950,
        daysFromSowing: 118,
        description: 'Starch fills the husks; grains curve downwards with increased weight.',
        irrigationCriticality: 'Medium',
        fertilizerAction: 'No soil fertilizer. Foliar Potassium Nitrate (1%) for grain aroma & weight.',
        pestCheck: 'Check for false smut balls on panicles.',
        growthVisualPercent: 92
      },
      {
        stageNumber: 6,
        name: 'Ripening & Harvest',
        gddRequired: 2200,
        daysFromSowing: 140,
        description: '85% grains turn straw golden. Moisture reaches 18-20% for combine harvest.',
        irrigationCriticality: 'Low',
        fertilizerAction: 'Drain field 10 days prior to harvest for firm ground combine operation.',
        pestCheck: 'Prevent lodging with timely harvesting.',
        growthVisualPercent: 100
      }
    ]
  },
  mustard: {
    cropName: 'Mustard / Rapeseed',
    variety: 'Giriraj / RH-749',
    baseTemp: 5.0,
    totalGddToMaturity: 1600,
    typicalDurationDays: 120,
    stages: [
      {
        stageNumber: 1,
        name: 'Germination & Rosette Stage',
        gddRequired: 220,
        daysFromSowing: 18,
        description: 'True leaves form circular rosette rosette tight against soil.',
        irrigationCriticality: 'Medium',
        fertilizerAction: 'Basal Single Super Phosphate (SSP 150 kg/acre) for vital Sulfur.',
        pestCheck: 'Scout for painted bug (Bagrada hilaris) and flea beetles.',
        growthVisualPercent: 20
      },
      {
        stageNumber: 2,
        name: 'Stem Elongation & Branching',
        gddRequired: 550,
        daysFromSowing: 42,
        description: 'Central stem bolts upward with intensive primary and secondary branches.',
        irrigationCriticality: 'High',
        fertilizerAction: 'Top dress 25 kg/acre Urea with 1st irrigation at 35 days.',
        pestCheck: 'Check upper leaves for mustard aphid (Lipaphis erysimi) colonies.',
        growthVisualPercent: 45
      },
      {
        stageNumber: 3,
        name: 'Flowering & Pod Formation (Siliqua)',
        gddRequired: 1050,
        daysFromSowing: 72,
        description: 'Vibrant yellow flowers bloom and green siliqua pods emerge.',
        irrigationCriticality: 'High',
        fertilizerAction: 'Foliar spray of 19:19:19 (1%) + Soluble Sulfur (0.2%) for oil content.',
        pestCheck: 'Crucial window for aphid management; spray bio-pesticide if threshold > 25/plant.',
        growthVisualPercent: 70
      },
      {
        stageNumber: 4,
        name: 'Seed Development & Siliqua Filling',
        gddRequired: 1350,
        daysFromSowing: 95,
        description: 'Seeds inside pods swell and synthesize high oil lipid reserves.',
        irrigationCriticality: 'Medium',
        fertilizerAction: 'Boron (20% @ 1g/L) spray to prevent empty pods.',
        pestCheck: 'Monitor for Alternaria blight spots on pods.',
        growthVisualPercent: 88
      },
      {
        stageNumber: 5,
        name: 'Maturity & Harvest',
        gddRequired: 1600,
        daysFromSowing: 120,
        description: 'Pods turn light brown; seeds rattle inside. Harvest early morning to avoid shattering.',
        irrigationCriticality: 'Low',
        fertilizerAction: 'Harvest when 75% siliquae turn golden brown.',
        pestCheck: 'Sun-dry produce to 8% moisture before bagging.',
        growthVisualPercent: 100
      }
    ]
  }
};

const CropGrowthSimulator: React.FC = () => {
  const [selectedCropKey, setSelectedCropKey] = useState<string>('wheat');
  const [daysSinceSowing, setDaysSinceSowing] = useState<number>(45);
  const [avgDailyTemp, setAvgDailyTemp] = useState<number>(24);

  const crop = CROPS_PHENOLOGY_DATA[selectedCropKey] || CROPS_PHENOLOGY_DATA.wheat;

  // Calculate accumulated GDD based on days and daily effective thermal units
  const calculatedGdd = useMemo(() => {
    const dailyGdd = Math.max(0, avgDailyTemp - crop.baseTemp);
    return Math.min(crop.totalGddToMaturity, Math.round(dailyGdd * daysSinceSowing));
  }, [daysSinceSowing, avgDailyTemp, crop]);

  // Determine current active stage
  const currentStage = useMemo(() => {
    for (const stage of crop.stages) {
      if (calculatedGdd <= stage.gddRequired) {
        return stage;
      }
    }
    return crop.stages[crop.stages.length - 1];
  }, [calculatedGdd, crop]);

  const progressPercent = Math.min(100, Math.round((calculatedGdd / crop.totalGddToMaturity) * 100));

  return (
    <div className="space-y-8 pb-12 animate-in fade-in duration-300">
      
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-emerald-900 via-teal-900 to-slate-900 text-white rounded-3xl p-8 shadow-xl relative overflow-hidden flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="space-y-2 relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-xs font-bold rounded-full">
            <Sprout className="w-3.5 h-3.5 text-emerald-400" />
            Chapter 51: Live Crop Phenology & Thermal Unit (GDD) Calendar
          </div>
          <h1 className="text-3xl font-black tracking-tight text-white">
            Crop Growth Phenology & GDD Engine
          </h1>
          <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
            Correlate daily thermal units (Growing Degree Days = ((Tmax+Tmin)/2 - Tbase)) with physiological growth stages for precision fertilizer and irrigation timings.
          </p>
        </div>

        <div className="flex items-center gap-3 relative z-10">
          <AudioNarrator
            text={`Current growth stage for ${crop.cropName} is ${currentStage.name} at ${daysSinceSowing} days from sowing. Accumulated GDD is ${calculatedGdd}. Recommended fertilizer action: ${currentStage.fertilizerAction}. Irrigation criticality is ${currentStage.irrigationCriticality}.`}
          />
        </div>
      </div>

      {/* Crop Selector & Parameter Sliders */}
      <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-200 shadow-sm space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Layers className="w-5 h-5 text-emerald-600" />
              Select Cultivated Crop & Phenology Profile
            </h2>
            <p className="text-xs text-slate-500">Each crop variety calibrates distinct base temperatures (Tbase) and thermal requirements</p>
          </div>

          <div className="flex items-center gap-2">
            {Object.keys(CROPS_PHENOLOGY_DATA).map(key => (
              <button
                key={key}
                onClick={() => setSelectedCropKey(key)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                  selectedCropKey === key
                    ? 'bg-emerald-600 text-white shadow-md shadow-emerald-200'
                    : 'bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-200'
                }`}
              >
                {CROPS_PHENOLOGY_DATA[key].cropName.split(' ')[0]}
              </button>
            ))}
          </div>
        </div>

        {/* Sliders Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-3">
            <div className="flex justify-between items-center text-xs font-bold text-slate-700">
              <span className="flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-emerald-600" /> Days Since Sowing (DAS)
              </span>
              <span className="text-emerald-700 font-black text-base">{daysSinceSowing} Days</span>
            </div>
            <input
              type="range"
              min="1"
              max={crop.typicalDurationDays}
              value={daysSinceSowing}
              onChange={(e) => setDaysSinceSowing(Number(e.target.value))}
              className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-emerald-600"
            />
            <div className="flex justify-between text-[10px] text-slate-400 font-mono">
              <span>Day 1 (Sowing)</span>
              <span>Typical Harvest: Day {crop.typicalDurationDays}</span>
            </div>
          </div>

          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-3">
            <div className="flex justify-between items-center text-xs font-bold text-slate-700">
              <span className="flex items-center gap-1.5">
                <Thermometer className="w-4 h-4 text-amber-600" /> Mean Daily Field Temp (°C)
              </span>
              <span className="text-amber-700 font-black text-base">{avgDailyTemp}°C</span>
            </div>
            <input
              type="range"
              min="10"
              max="42"
              value={avgDailyTemp}
              onChange={(e) => setAvgDailyTemp(Number(e.target.value))}
              className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-amber-600"
            />
            <div className="flex justify-between text-[10px] text-slate-400 font-mono">
              <span>Tbase = {crop.baseTemp}°C</span>
              <span>Effective Daily GDD = {Math.max(0, avgDailyTemp - crop.baseTemp).toFixed(1)} GDD/day</span>
            </div>
          </div>
        </div>

        {/* Global Progress Bar */}
        <div className="space-y-2 pt-2">
          <div className="flex justify-between text-xs font-bold text-slate-700">
            <span>Overall Phenological Progression: <strong>{progressPercent}% Complete</strong></span>
            <span className="font-mono text-emerald-700">Accumulated GDD: <strong>{calculatedGdd}</strong> / {crop.totalGddToMaturity} GDD</span>
          </div>
          <div className="w-full bg-slate-100 h-3.5 rounded-full overflow-hidden p-0.5 border border-slate-200">
            <div
              className="bg-gradient-to-r from-emerald-500 via-teal-500 to-green-600 h-full rounded-full transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* Stage-by-Stage Phenology Timeline Visualizer */}
      <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-200 shadow-sm space-y-6">
        <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
          <Award className="w-5 h-5 text-emerald-600" />
          Physiological Growth Stage Matrix ({crop.cropName} — {crop.variety})
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {crop.stages.map((stage) => {
            const isCurrent = currentStage.stageNumber === stage.stageNumber;
            const isCompleted = calculatedGdd > stage.gddRequired;

            return (
              <div
                key={stage.stageNumber}
                className={`p-5 rounded-2xl border transition-all flex flex-col justify-between space-y-4 ${
                  isCurrent
                    ? 'border-emerald-500 bg-emerald-50/40 ring-2 ring-emerald-500/20 shadow-md'
                    : isCompleted
                    ? 'border-slate-200 bg-slate-50/50 opacity-90'
                    : 'border-slate-200 bg-white opacity-70'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full ${
                      isCurrent
                        ? 'bg-emerald-600 text-white'
                        : isCompleted
                        ? 'bg-slate-200 text-slate-700'
                        : 'bg-slate-100 text-slate-400'
                    }`}>
                      Stage #{stage.stageNumber} • ~{stage.daysFromSowing} DAS
                    </span>
                    {isCurrent && (
                      <span className="text-[10px] uppercase font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-ping" />
                        Active Now
                      </span>
                    )}
                  </div>

                  <h4 className="font-bold text-slate-800 text-sm">{stage.name}</h4>
                  <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">{stage.description}</p>
                </div>

                <div className="space-y-2 pt-2 border-t border-slate-100 text-xs">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-slate-500">Irrigation Priority:</span>
                    <span className={`font-bold px-2 py-0.5 rounded ${
                      stage.irrigationCriticality === 'High' ? 'bg-rose-100 text-rose-700' : 'bg-blue-100 text-blue-700'
                    }`}>
                      {stage.irrigationCriticality} Criticality
                    </span>
                  </div>

                  <div className="p-2.5 bg-white rounded-xl border border-slate-200/80 text-[11px] space-y-1">
                    <span className="font-bold text-emerald-800 block flex items-center gap-1">
                      <Sparkles className="w-3 h-3 text-emerald-600" /> Fertilizer & Bio-Stimulant Action:
                    </span>
                    <p className="text-slate-700">{stage.fertilizerAction}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Active Stage Deep Dive & Operational Checklist */}
      <div className="bg-gradient-to-br from-emerald-900 to-slate-900 text-white rounded-3xl p-6 md:p-8 shadow-xl space-y-6">
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 border-b border-emerald-800 pb-4">
          <div>
            <span className="text-xs font-mono font-bold text-emerald-400 uppercase">
              Current Active Window Action Plan
            </span>
            <h3 className="text-xl font-bold text-white mt-0.5">
              {currentStage.name} (Accumulated GDD: {calculatedGdd})
            </h3>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs px-3 py-1 bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 font-bold rounded-full">
              Irrigation: {currentStage.irrigationCriticality} Criticality
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="p-4 bg-white/10 backdrop-blur-sm rounded-2xl border border-white/10 space-y-2">
            <span className="text-emerald-300 font-bold flex items-center gap-1.5">
              <Droplets className="w-4 h-4" /> Fertigation & Split Nutrition Protocol
            </span>
            <p className="text-slate-200 leading-relaxed font-medium">
              {currentStage.fertilizerAction}
            </p>
          </div>

          <div className="p-4 bg-white/10 backdrop-blur-sm rounded-2xl border border-white/10 space-y-2">
            <span className="text-amber-300 font-bold flex items-center gap-1.5">
              <AlertCircle className="w-4 h-4" /> Integrated Pest & Pathology Scouting
            </span>
            <p className="text-slate-200 leading-relaxed font-medium">
              {currentStage.pestCheck}
            </p>
          </div>
        </div>
      </div>

    </div>
  );
};

export default CropGrowthSimulator;
