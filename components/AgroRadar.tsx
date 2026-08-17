import React, { useState, useEffect } from 'react';
import { 
  Radio, 
  AlertTriangle, 
  Wind, 
  Thermometer, 
  Droplets, 
  ShieldAlert, 
  Bug, 
  CloudRain, 
  CheckCircle, 
  Sparkles,
  Zap,
  RotateCw,
  Bell
} from 'lucide-react';
import AudioNarrator from './AudioNarrator';

interface RadarAlert {
  id: string;
  title: string;
  threatType: 'fungal_spore' | 'pest_swarm' | 'frost' | 'heat_stress' | 'cyclone_rain';
  severity: 'Critical' | 'Warning' | 'Advisory';
  radiusKm: number;
  direction: string;
  estimatedArrival: string;
  probability: number;
  recommendation: string;
  blipCoord: { r: number; angleDeg: number }; // polar coords for radar
}

const LIVE_ALERTS: RadarAlert[] = [
  {
    id: 'ALERT-01',
    title: 'Yellow/Stripe Rust Spore Concentration Spike',
    threatType: 'fungal_spore',
    severity: 'Critical',
    radiusKm: 4.2,
    direction: 'North-West (315°)',
    estimatedArrival: '18 - 24 Hours',
    probability: 88,
    recommendation: 'Prophylactic spray of Propiconazole 25% EC (@ 1ml/L) or Tebuconazole on flag leaves.',
    blipCoord: { r: 90, angleDeg: 315 }
  },
  {
    id: 'ALERT-02',
    title: 'Mustard Aphid (Lipaphis erysimi) Migration Vector',
    threatType: 'pest_swarm',
    severity: 'Warning',
    radiusKm: 7.8,
    direction: 'South-West (225°)',
    estimatedArrival: '36 Hours',
    probability: 74,
    recommendation: 'Deploy yellow sticky traps (15 traps/acre) & prepare Azadirachtin (10,000 ppm) spray.',
    blipCoord: { r: 140, angleDeg: 225 }
  },
  {
    id: 'ALERT-03',
    title: 'Ground Radiation Night Frost Risk (Dew Point < 2.5°C)',
    threatType: 'frost',
    severity: 'Warning',
    radiusKm: 1.5,
    direction: 'Local Lowland Basin',
    estimatedArrival: 'Tonight (03:00 - 06:00 AM)',
    probability: 82,
    recommendation: 'Give light evening surface irrigation to increase soil thermal capacity and buffer ground temp.',
    blipCoord: { r: 45, angleDeg: 60 }
  },
  {
    id: 'ALERT-04',
    title: 'Sudden Unseasonal Hailstorm Cloud Cluster',
    threatType: 'cyclone_rain',
    severity: 'Advisory',
    radiusKm: 12.0,
    direction: 'East-North-East (070°)',
    estimatedArrival: '48 Hours',
    probability: 61,
    recommendation: 'Clear field drainage trenches; postpone planned urea broadcast till front passes.',
    blipCoord: { r: 175, angleDeg: 70 }
  }
];

const AgroRadar: React.FC = () => {
  const [radarRotation, setRadarRotation] = useState<number>(0);
  const [selectedAlert, setSelectedAlert] = useState<RadarAlert>(LIVE_ALERTS[0]);
  const [isLiveScanning, setIsLiveScanning] = useState<boolean>(true);

  // Radar continuous rotation animation
  useEffect(() => {
    if (!isLiveScanning) return;
    const interval = setInterval(() => {
      setRadarRotation(prev => (prev + 3) % 360);
    }, 40);
    return () => clearInterval(interval);
  }, [isLiveScanning]);

  const getPolarToCartesian = (r: number, angleDeg: number, center = 200) => {
    const rad = ((angleDeg - 90) * Math.PI) / 180;
    return {
      x: center + r * Math.cos(rad),
      y: center + r * Math.sin(rad)
    };
  };

  return (
    <div className="space-y-8 pb-12 animate-in fade-in duration-300">
      
      {/* Header */}
      <div className="bg-gradient-to-r from-rose-950 via-slate-900 to-indigo-950 text-white rounded-3xl p-8 shadow-xl relative overflow-hidden flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="space-y-2 relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-rose-500/20 border border-rose-400/30 text-rose-300 text-xs font-bold rounded-full">
            <Radio className="w-3.5 h-3.5 animate-pulse text-rose-400" />
            Chapter 53: Live Agro-Meteorological & Spore Threat Early Warning Radar
          </div>
          <h1 className="text-3xl font-black tracking-tight text-white">
            Pest & Spore Early Warning Radar
          </h1>
          <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
            Real-time radar sweeps for fungal spore dispersal, vector swarms, and nocturnal frost inversions within a 15-kilometer farm radius.
          </p>
        </div>

        <div className="flex items-center gap-3 relative z-10">
          <AudioNarrator
            text={`Agro-Pest early warning radar. Active alert is ${selectedAlert.title} with ${selectedAlert.severity} severity at ${selectedAlert.radiusKm} kilometers distance. Recommended action: ${selectedAlert.recommendation}`}
          />
        </div>
      </div>

      {/* Radar Canvas & Threat Feeds */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Real-time Radar Screen (SVG) */}
        <div className="bg-slate-950 rounded-3xl p-6 border border-slate-800 shadow-xl flex flex-col items-center justify-between min-h-[460px] relative overflow-hidden">
          
          <div className="w-full flex items-center justify-between text-[11px] font-mono text-slate-400 z-10 border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
              <span className="text-rose-400 font-bold">RADAR FREQ: 9.4 GHz X-BAND</span>
            </div>
            <span>RANGE: <strong>15 KM</strong></span>
          </div>

          {/* SVG Circular Radar Screen */}
          <div className="relative my-4 flex items-center justify-center">
            <svg viewBox="0 0 400 400" className="w-[320px] h-[320px] drop-shadow-2xl">
              <defs>
                <radialGradient id="radarGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="rgba(244, 63, 94, 0.05)" />
                  <stop offset="100%" stopColor="rgba(244, 63, 94, 0.2)" />
                </radialGradient>
              </defs>

              {/* Background circle */}
              <circle cx="200" cy="200" r="180" fill="url(#radarGlow)" stroke="#334155" strokeWidth="1.5" />
              
              {/* Range rings */}
              <circle cx="200" cy="200" r="135" fill="none" stroke="#1e293b" strokeWidth="1" strokeDasharray="4 4" />
              <circle cx="200" cy="200" r="90" fill="none" stroke="#1e293b" strokeWidth="1" strokeDasharray="4 4" />
              <circle cx="200" cy="200" r="45" fill="none" stroke="#1e293b" strokeWidth="1" strokeDasharray="4 4" />
              
              {/* Crosshairs */}
              <line x1="20" y1="200" x2="380" y2="200" stroke="#1e293b" strokeWidth="1" />
              <line x1="200" y1="20" x2="200" y2="380" stroke="#1e293b" strokeWidth="1" />

              {/* Center point (Farm Headquarters) */}
              <circle cx="200" cy="200" r="5" fill="#38bdf8" stroke="#ffffff" strokeWidth="1.5" />
              <text x="208" y="196" fill="#38bdf8" fontSize="10" fontFamily="monospace" fontWeight="bold">HQ</text>

              {/* Rotating Radar Sweep Line */}
              <g transform={`rotate(${radarRotation}, 200, 200)`}>
                <line x1="200" y1="200" x2="200" y2="20" stroke="rgba(244, 63, 94, 0.9)" strokeWidth="2.5" />
                <path d="M 200 200 L 200 20 A 180 180 0 0 0 140 35 Z" fill="rgba(244, 63, 94, 0.15)" />
              </g>

              {/* Threat Blips */}
              {LIVE_ALERTS.map(alert => {
                const pos = getPolarToCartesian(alert.blipCoord.r, alert.blipCoord.angleDeg);
                const isSelected = selectedAlert.id === alert.id;

                return (
                  <g 
                    key={alert.id} 
                    transform={`translate(${pos.x}, ${pos.y})`}
                    onClick={() => setSelectedAlert(alert)}
                    className="cursor-pointer"
                  >
                    <circle 
                      r={isSelected ? "14" : "9"} 
                      fill={alert.severity === 'Critical' ? 'rgba(239, 68, 68, 0.3)' : 'rgba(245, 158, 11, 0.3)'} 
                      className="animate-ping"
                    />
                    <circle 
                      r={isSelected ? "7" : "5"} 
                      fill={alert.severity === 'Critical' ? '#ef4444' : '#f59e0b'} 
                      stroke="#ffffff" 
                      strokeWidth="1.5" 
                    />
                    <text 
                      x="10" 
                      y="4" 
                      fill="#ffffff" 
                      fontSize="9" 
                      fontFamily="monospace" 
                      fontWeight="bold"
                      className="drop-shadow"
                    >
                      {alert.id}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Bottom State */}
          <div className="w-full flex items-center justify-between text-[11px] font-mono text-slate-400 z-10 pt-2 border-t border-slate-800">
            <span className="text-slate-500">BEARING: <strong>{radarRotation}°</strong></span>
            <button 
              onClick={() => setIsLiveScanning(!isLiveScanning)}
              className="text-indigo-400 font-bold hover:underline"
            >
              {isLiveScanning ? 'Pause Sweep' : 'Resume Sweep'}
            </button>
          </div>

        </div>

        {/* Threat Alerts Feed & Prescription Panel (2 Cols) */}
        <div className="lg:col-span-2 space-y-4">
          
          <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-200 shadow-sm space-y-6">
            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 border-b border-slate-100 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className={`text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full uppercase ${
                    selectedAlert.severity === 'Critical'
                      ? 'bg-rose-100 text-rose-700'
                      : selectedAlert.severity === 'Warning'
                      ? 'bg-amber-100 text-amber-700'
                      : 'bg-blue-100 text-blue-700'
                  }`}>
                    {selectedAlert.severity} Alert • {selectedAlert.id}
                  </span>
                  <span className="text-xs text-slate-400 font-mono">Distance: {selectedAlert.radiusKm} km</span>
                </div>
                <h3 className="text-xl font-black text-slate-900 mt-1">{selectedAlert.title}</h3>
              </div>
            </div>

            {/* Metric Matrix */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
              <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100">
                <span className="text-[10px] text-slate-400 font-bold block">Arrival Vector</span>
                <span className="text-sm font-black text-slate-800">{selectedAlert.direction}</span>
              </div>
              <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100">
                <span className="text-[10px] text-slate-400 font-bold block">Estimated Arrival</span>
                <span className="text-sm font-black text-slate-800">{selectedAlert.estimatedArrival}</span>
              </div>
              <div className="p-3 bg-rose-50 rounded-2xl border border-rose-100 col-span-2 sm:col-span-1">
                <span className="text-[10px] text-rose-700 font-bold block">Epidemic Probability</span>
                <span className="text-base font-black text-rose-900">{selectedAlert.probability}%</span>
              </div>
            </div>

            {/* Prescriptive Containment Strategy */}
            <div className="p-4 rounded-2xl bg-rose-50/70 border border-rose-200/80 space-y-2">
              <span className="text-xs font-bold text-rose-900 flex items-center gap-1.5">
                <ShieldAlert className="w-4 h-4 text-rose-600" />
                Immediate Curative & Prophylactic Action:
              </span>
              <p className="text-xs text-rose-950 font-medium leading-relaxed">
                {selectedAlert.recommendation}
              </p>
            </div>
          </div>

          {/* Alert Cards Feed */}
          <div className="space-y-2">
            <span className="text-xs font-bold text-slate-600 uppercase tracking-wider block px-1">
              Active Radar Vectors ({LIVE_ALERTS.length})
            </span>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {LIVE_ALERTS.map(alert => {
                const isSelected = selectedAlert.id === alert.id;
                return (
                  <div
                    key={alert.id}
                    onClick={() => setSelectedAlert(alert)}
                    className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                      isSelected
                        ? 'border-rose-500 bg-rose-50/40 shadow-sm ring-2 ring-rose-500/20'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-[10px] font-mono font-bold text-slate-500">{alert.id}</span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        alert.severity === 'Critical' ? 'bg-rose-100 text-rose-700' : 'bg-amber-100 text-amber-700'
                      }`}>
                        {alert.severity}
                      </span>
                    </div>
                    <h4 className="text-xs font-bold text-slate-900 line-clamp-1">{alert.title}</h4>
                    <p className="text-[11px] text-slate-500 mt-1">{alert.direction} • {alert.radiusKm} km</p>
                  </div>
                );
              })}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};

export default AgroRadar;
