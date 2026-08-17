import React, { useState, useEffect, useRef } from 'react';
import { 
  Layers, 
  Plane, 
  Compass, 
  Eye, 
  Radio, 
  Maximize2, 
  Play, 
  Pause, 
  RotateCcw, 
  AlertTriangle, 
  CheckCircle2, 
  Droplets, 
  Zap, 
  Sun, 
  Sparkles, 
  Navigation,
  Crosshair,
  Volume2
} from 'lucide-react';
import AudioNarrator from './AudioNarrator';

interface FieldZone {
  id: string;
  name: string;
  crop: string;
  acres: number;
  ndvi: number;
  moisture: number;
  nitrogenDeficit: number; // percentage deficit
  pestRisk: 'Low' | 'Medium' | 'High';
  anomalies: string[];
  recommendedAction: string;
  polygon: { x: number; y: number }[];
}

const FIELD_ZONES: FieldZone[] = [
  {
    id: 'ZONE-A',
    name: 'Block A: North High-Yield Plot',
    crop: 'Wheat (PBW-550)',
    acres: 1.8,
    ndvi: 0.84,
    moisture: 38,
    nitrogenDeficit: 8,
    pestRisk: 'Low',
    anomalies: ['Uniform canopy density', 'Optimal leaf chlorophyll'],
    recommendedAction: 'Maintain current fertigation schedule. Next top dressing in 12 days.',
    polygon: [{ x: 50, y: 50 }, { x: 280, y: 50 }, { x: 280, y: 220 }, { x: 50, y: 220 }]
  },
  {
    id: 'ZONE-B',
    name: 'Block B: Central Lowland Basin',
    crop: 'Basmati Rice (Pusa 1121)',
    acres: 1.5,
    ndvi: 0.72,
    moisture: 62,
    nitrogenDeficit: 22,
    pestRisk: 'Medium',
    anomalies: ['Mild leaf sheath yellowing in Quadrant B-2', 'Slight nitrogen leaching detected'],
    recommendedAction: 'Apply 15 kg/acre urea top-dressing with 2% zinc sulfate spray.',
    polygon: [{ x: 300, y: 50 }, { x: 540, y: 50 }, { x: 540, y: 220 }, { x: 300, y: 220 }]
  },
  {
    id: 'ZONE-C',
    name: 'Block C: South Perimeter Terraces',
    crop: 'Mustard (Giriraj)',
    acres: 1.2,
    ndvi: 0.44,
    moisture: 21,
    nitrogenDeficit: 35,
    pestRisk: 'High',
    anomalies: ['Aphid colony clusters identified', 'Moisture deficit in root-zone (<25%)'],
    recommendedAction: 'Trigger emergency drip irrigation (2.5 hrs) and neem-based bio-pesticide spray.',
    polygon: [{ x: 50, y: 240 }, { x: 280, y: 240 }, { x: 280, y: 420 }, { x: 50, y: 420 }]
  },
  {
    id: 'ZONE-D',
    name: 'Block D: East Orchard & Intercrop',
    crop: 'Citrus (Kinnow) + Legumes',
    acres: 1.0,
    ndvi: 0.89,
    moisture: 42,
    nitrogenDeficit: 5,
    pestRisk: 'Low',
    anomalies: ['Robust root nodulation', 'Zero thermal stress detected'],
    recommendedAction: 'Pruning complete. Ready for micronutrient foliar booster next week.',
    polygon: [{ x: 300, y: 240 }, { x: 540, y: 240 }, { x: 540, y: 420 }, { x: 300, y: 420 }]
  }
];

type GISLayer = 'ndvi' | 'moisture' | 'nitrogen' | 'pest';

const FieldGISMapper: React.FC = () => {
  const [selectedZone, setSelectedZone] = useState<FieldZone>(FIELD_ZONES[0]);
  const [activeLayer, setActiveLayer] = useState<GISLayer>('ndvi');
  const [isFlightActive, setIsFlightActive] = useState(true);
  const [dronePos, setDronePos] = useState({ x: 120, y: 100 });
  const [telemetry, setTelemetry] = useState({
    altitude: 120,
    speed: 14.2,
    battery: 89,
    satellites: 18,
    heading: 42,
    gsd: 2.1,
    waypoint: 2
  });

  // Animated drone flight simulation loop
  useEffect(() => {
    if (!isFlightActive) return;

    const waypoints = [
      { x: 100, y: 100, wp: 1, head: 45 },
      { x: 250, y: 120, wp: 2, head: 90 },
      { x: 420, y: 140, wp: 3, head: 110 },
      { x: 460, y: 320, wp: 4, head: 180 },
      { x: 320, y: 350, wp: 5, head: 240 },
      { x: 140, y: 340, wp: 6, head: 270 },
      { x: 80, y: 200, wp: 7, head: 330 }
    ];

    let currentWpIndex = 0;
    const interval = setInterval(() => {
      currentWpIndex = (currentWpIndex + 1) % waypoints.length;
      const target = waypoints[currentWpIndex];
      
      setDronePos({ x: target.x, y: target.y });
      setTelemetry(prev => ({
        ...prev,
        waypoint: target.wp,
        heading: target.head,
        speed: Number((13.5 + Math.random() * 2.0).toFixed(1)),
        altitude: Number((118 + Math.random() * 4).toFixed(1)),
        battery: Math.max(15, Number((prev.battery - 0.05).toFixed(1)))
      }));
    }, 2800);

    return () => clearInterval(interval);
  }, [isFlightActive]);

  const getZoneColor = (zone: FieldZone) => {
    if (activeLayer === 'ndvi') {
      if (zone.ndvi >= 0.80) return 'rgba(34, 197, 94, 0.65)'; // Emerald 500
      if (zone.ndvi >= 0.65) return 'rgba(132, 204, 22, 0.60)'; // Lime 500
      if (zone.ndvi >= 0.50) return 'rgba(234, 179, 8, 0.60)'; // Yellow 500
      return 'rgba(239, 68, 68, 0.65)'; // Red 500
    }
    if (activeLayer === 'moisture') {
      if (zone.moisture >= 50) return 'rgba(59, 130, 246, 0.65)'; // Blue 500
      if (zone.moisture >= 30) return 'rgba(14, 165, 233, 0.55)'; // Sky 500
      return 'rgba(249, 115, 22, 0.65)'; // Orange 500 (Dry)
    }
    if (activeLayer === 'nitrogen') {
      if (zone.nitrogenDeficit > 25) return 'rgba(225, 29, 72, 0.65)'; // Rose (High deficit)
      if (zone.nitrogenDeficit > 10) return 'rgba(217, 119, 6, 0.60)'; // Amber
      return 'rgba(16, 185, 129, 0.60)'; // Emerald
    }
    // pest layer
    if (zone.pestRisk === 'High') return 'rgba(220, 38, 38, 0.70)';
    if (zone.pestRisk === 'Medium') return 'rgba(245, 158, 11, 0.60)';
    return 'rgba(16, 185, 129, 0.55)';
  };

  return (
    <div className="space-y-8 pb-12 animate-in fade-in duration-300">
      
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white rounded-3xl p-8 shadow-xl relative overflow-hidden flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="space-y-2 relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-500/20 border border-indigo-400/30 text-indigo-300 text-xs font-bold rounded-full">
            <Plane className="w-3.5 h-3.5 animate-pulse text-indigo-400" />
            Chapter 50: Precision Farm GIS & Autonomous Drone Flight HUD
          </div>
          <h1 className="text-3xl font-black tracking-tight text-white">
            Live Satellite GIS & Drone Telemetry
          </h1>
          <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
            Real-time geospatial field zoning, multispectral NDVI layer synthesis, and live simulated 4K aerial drone scouting with anomaly HUD.
          </p>
        </div>

        <div className="flex items-center gap-3 relative z-10">
          <button
            onClick={() => setIsFlightActive(!isFlightActive)}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
              isFlightActive 
                ? 'bg-amber-500 text-slate-950 font-black shadow-lg shadow-amber-500/20' 
                : 'bg-green-600 text-white shadow-lg shadow-green-900/50'
            }`}
          >
            {isFlightActive ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            <span>{isFlightActive ? 'Pause Drone Mission' : 'Resume Drone Flight'}</span>
          </button>
        </div>
      </div>

      {/* Layer Selector Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-600">
          <Layers className="w-4 h-4 text-indigo-600" />
          <span>Active GIS Spectral Layer:</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: 'ndvi', label: 'NDVI Canopy Index', icon: Sun },
            { id: 'moisture', label: 'Thermal Moisture Map', icon: Droplets },
            { id: 'nitrogen', label: 'Nitrogen (N) Deficit', icon: Zap },
            { id: 'pest', label: 'Pest & Blight Threat', icon: AlertTriangle }
          ].map(layer => (
            <button
              key={layer.id}
              onClick={() => setActiveLayer(layer.id as GISLayer)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                activeLayer === layer.id
                  ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-200'
                  : 'bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-200'
              }`}
            >
              <layer.icon className="w-3.5 h-3.5" />
              <span>{layer.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Main Interactive Map & Telemetry HUD Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Interactive GIS SVG Field Stage (2 Cols) */}
        <div className="lg:col-span-2 bg-slate-950 rounded-3xl p-6 border border-slate-800 shadow-xl relative overflow-hidden flex flex-col justify-between min-h-[480px]">
          
          {/* Top Stage Bar */}
          <div className="flex items-center justify-between text-xs text-slate-400 z-10 border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2 font-mono">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
              <span className="text-emerald-400 font-bold">RTK FIXED • 5.5 ACRE SURVEY</span>
            </div>
            <div className="font-mono text-slate-400 text-[11px]">
              GSD: <strong>{telemetry.gsd} cm/px</strong> | Lat: 30.9010° N, Lon: 75.8573° E
            </div>
          </div>

          {/* SVG Map Canvas */}
          <div className="relative my-4 flex items-center justify-center">
            <svg viewBox="0 0 600 460" className="w-full h-auto max-h-[380px] drop-shadow-2xl">
              <defs>
                <pattern id="gridPattern" width="20" height="20" patternUnits="userSpaceOnUse">
                  <path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="1" />
                </pattern>
              </defs>
              <rect width="600" height="460" fill="url(#gridPattern)" />

              {/* Field Parcels */}
              {FIELD_ZONES.map(zone => {
                const points = zone.polygon.map(p => `${p.x},${p.y}`).join(' ');
                const isSelected = selectedZone.id === zone.id;
                const fillColor = getZoneColor(zone);

                return (
                  <g key={zone.id} onClick={() => setSelectedZone(zone)} className="cursor-pointer group">
                    <polygon
                      points={points}
                      fill={fillColor}
                      stroke={isSelected ? '#38bdf8' : 'rgba(255,255,255,0.3)'}
                      strokeWidth={isSelected ? '3' : '1.5'}
                      strokeDasharray={isSelected ? 'none' : '4 2'}
                      className="transition-all duration-300 hover:opacity-90"
                    />
                    {/* Zone Label Centered */}
                    <text
                      x={zone.polygon[0].x + 15}
                      y={zone.polygon[0].y + 30}
                      fill="#ffffff"
                      fontSize="12"
                      fontWeight="bold"
                      fontFamily="monospace"
                      className="select-none pointer-events-none drop-shadow"
                    >
                      {zone.id}: {zone.crop.split(' ')[0]}
                    </text>
                    <text
                      x={zone.polygon[0].x + 15}
                      y={zone.polygon[0].y + 50}
                      fill="rgba(255,255,255,0.75)"
                      fontSize="10"
                      fontFamily="monospace"
                      className="select-none pointer-events-none"
                    >
                      {activeLayer === 'ndvi' && `NDVI: ${zone.ndvi}`}
                      {activeLayer === 'moisture' && `Moisture: ${zone.moisture}%`}
                      {activeLayer === 'nitrogen' && `N-Deficit: ${zone.nitrogenDeficit}%`}
                      {activeLayer === 'pest' && `Risk: ${zone.pestRisk}`}
                    </text>
                  </g>
                );
              })}

              {/* Flight Path Lines */}
              <polyline
                points="100,100 250,120 420,140 460,320 320,350 140,340 80,200"
                fill="none"
                stroke="rgba(99, 102, 241, 0.4)"
                strokeWidth="2"
                strokeDasharray="6 4"
              />

              {/* Real-time Drone Marker */}
              <g 
                transform={`translate(${dronePos.x}, ${dronePos.y}) rotate(${telemetry.heading})`}
                className="transition-all duration-1000 ease-out"
              >
                {/* Radar sweep circle */}
                <circle r="22" fill="rgba(99, 102, 241, 0.15)" stroke="rgba(99, 102, 241, 0.5)" strokeWidth="1" className="animate-ping" />
                <circle r="8" fill="#6366f1" stroke="#ffffff" strokeWidth="2" />
                {/* Heading Arrow */}
                <line x1="0" y1="0" x2="0" y2="-14" stroke="#38bdf8" strokeWidth="2.5" strokeLinecap="round" />
              </g>

              {/* Waypoint Markers */}
              {[
                { x: 100, y: 100, n: 1 },
                { x: 250, y: 120, n: 2 },
                { x: 420, y: 140, n: 3 },
                { x: 460, y: 320, n: 4 },
                { x: 320, y: 350, n: 5 },
                { x: 140, y: 340, n: 6 },
                { x: 80, y: 200, n: 7 }
              ].map(wp => (
                <circle
                  key={wp.n}
                  cx={wp.x}
                  cy={wp.y}
                  r="4"
                  fill={telemetry.waypoint === wp.n ? '#38bdf8' : 'rgba(255,255,255,0.4)'}
                  stroke="#ffffff"
                  strokeWidth="1"
                />
              ))}
            </svg>
          </div>

          {/* Bottom HUD Telemetry Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-3 border-t border-slate-800 text-[11px] font-mono text-slate-300">
            <div className="bg-slate-900/80 p-2 rounded-xl border border-slate-800 flex items-center justify-between">
              <span className="text-slate-500">ALT (AGL):</span>
              <span className="font-bold text-white">{telemetry.altitude} m</span>
            </div>
            <div className="bg-slate-900/80 p-2 rounded-xl border border-slate-800 flex items-center justify-between">
              <span className="text-slate-500">G-SPEED:</span>
              <span className="font-bold text-emerald-400">{telemetry.speed} m/s</span>
            </div>
            <div className="bg-slate-900/80 p-2 rounded-xl border border-slate-800 flex items-center justify-between">
              <span className="text-slate-500">BATTERY:</span>
              <span className="font-bold text-amber-400">{telemetry.battery}%</span>
            </div>
            <div className="bg-slate-900/80 p-2 rounded-xl border border-slate-800 flex items-center justify-between">
              <span className="text-slate-500">WAYPOINT:</span>
              <span className="font-bold text-indigo-400">WP #{telemetry.waypoint} / 7</span>
            </div>
          </div>

        </div>

        {/* Selected Field Inspection & AI Prescription (1 Col) */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="flex items-start justify-between border-b border-slate-100 pb-4">
              <div>
                <span className="text-[10px] font-mono font-bold text-indigo-600 uppercase tracking-wider block">
                  Interactive Parcel Diagnostics
                </span>
                <h3 className="text-lg font-black text-slate-900">{selectedZone.name}</h3>
                <span className="text-xs text-slate-500 font-medium">{selectedZone.crop} • {selectedZone.acres} Acres</span>
              </div>
              <AudioNarrator
                compact
                text={`Parcel diagnostics for ${selectedZone.name}, crop is ${selectedZone.crop}. NDVI index is ${selectedZone.ndvi}. Nitrogen deficit is ${selectedZone.nitrogenDeficit} percent. Recommended action: ${selectedZone.recommendedAction}`}
              />
            </div>

            {/* Metrics Matrix */}
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100">
                <span className="text-[10px] text-slate-500 font-bold block">Canopy NDVI</span>
                <span className="text-lg font-black text-slate-800">{selectedZone.ndvi}</span>
                <span className="text-[10px] text-emerald-600 font-medium block">
                  {selectedZone.ndvi >= 0.75 ? 'Optimal vigour' : 'Stress detected'}
                </span>
              </div>

              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100">
                <span className="text-[10px] text-slate-500 font-bold block">Soil Moisture (30cm)</span>
                <span className="text-lg font-black text-slate-800">{selectedZone.moisture}%</span>
                <span className="text-[10px] text-blue-600 font-medium block">
                  {selectedZone.moisture < 25 ? 'Irrigation urgent' : 'Adequate reserve'}
                </span>
              </div>

              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100">
                <span className="text-[10px] text-slate-500 font-bold block">Nitrogen Deficit</span>
                <span className="text-lg font-black text-rose-600">-{selectedZone.nitrogenDeficit}%</span>
                <span className="text-[10px] text-slate-400 block">Relative to benchmark</span>
              </div>

              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100">
                <span className="text-[10px] text-slate-500 font-bold block">Pest/Blight Vector</span>
                <span className={`text-base font-black ${
                  selectedZone.pestRisk === 'High' ? 'text-red-600' : selectedZone.pestRisk === 'Medium' ? 'text-amber-600' : 'text-green-600'
                }`}>
                  {selectedZone.pestRisk} Risk
                </span>
                <span className="text-[10px] text-slate-400 block">Thermal radar</span>
              </div>
            </div>

            {/* Visual Anomalies Checklist */}
            <div className="space-y-2 pt-2 border-t border-slate-100">
              <span className="text-xs font-bold text-slate-700 block">Detected Multispectral Anomalies:</span>
              <div className="space-y-1.5">
                {selectedZone.anomalies.map((anom, idx) => (
                  <div key={idx} className="flex items-center gap-2 text-xs text-slate-600 bg-slate-50 p-2 rounded-xl">
                    <CheckCircle2 className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                    <span>{anom}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Variable Rate Prescription */}
            <div className="p-4 rounded-2xl bg-indigo-50/70 border border-indigo-100 space-y-1.5">
              <span className="text-xs font-bold text-indigo-900 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                Agronomic Prescription (VRA)
              </span>
              <p className="text-xs text-indigo-950 font-medium leading-relaxed">
                {selectedZone.recommendedAction}
              </p>
            </div>
          </div>

          <div className="text-[11px] text-slate-400 pt-2 border-t border-slate-100 flex items-center justify-between">
            <span>Protocol: <strong>GeoTIFF 32-bit Sentinel-2 & Multispectral UAV</strong></span>
            <span className="text-indigo-600 font-bold cursor-pointer hover:underline">Export GeoJSON</span>
          </div>
        </div>

      </div>

    </div>
  );
};

export default FieldGISMapper;
