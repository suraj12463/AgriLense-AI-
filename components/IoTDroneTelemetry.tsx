import React, { useState, useEffect } from 'react';
import { 
  Radio, 
  Layers, 
  Activity, 
  Droplets, 
  Thermometer, 
  BatteryCharging, 
  Zap, 
  RefreshCw, 
  Compass, 
  Plane, 
  AlertTriangle, 
  CheckCircle2, 
  Eye, 
  Sliders, 
  Sun,
  ShieldCheck,
  Signal,
  Power,
  Play,
  Pause,
  Timer
} from 'lucide-react';
import { IoTSensorData, DroneScanZone } from '../types';
import AudioNarrator from './AudioNarrator';

const INITIAL_IOT_NODES: IoTSensorData[] = [
  {
    nodeId: 'NODE-01-NORTH',
    zone: 'North Field (Wheat HYV)',
    soilMoisture10cm: 34.2,
    soilMoisture30cm: 42.8,
    soilTemp: 23.4,
    ecSalinity: 0.82,
    npk: { n: 145, p: 48, k: 210 },
    batteryLevel: 94,
    lastUpdated: 'Live Streaming',
    status: 'optimal'
  },
  {
    nodeId: 'NODE-02-CENTRAL',
    zone: 'Central Field (Basmati Paddy)',
    soilMoisture10cm: 58.1,
    soilMoisture30cm: 64.5,
    soilTemp: 26.1,
    ecSalinity: 1.15,
    npk: { n: 110, p: 32, k: 185 },
    batteryLevel: 88,
    lastUpdated: 'Live Streaming',
    status: 'optimal'
  },
  {
    nodeId: 'NODE-03-SOUTH',
    zone: 'South Field (Mustard / Maize)',
    soilMoisture10cm: 19.4,
    soilMoisture30cm: 28.6,
    soilTemp: 28.5,
    ecSalinity: 2.35,
    npk: { n: 85, p: 24, k: 140 },
    batteryLevel: 76,
    lastUpdated: 'Live Streaming',
    status: 'warning'
  },
  {
    nodeId: 'NODE-04-ORCHARD',
    zone: 'East Perimeter (Citrus / Orchard)',
    soilMoisture10cm: 29.8,
    soilMoisture30cm: 37.2,
    soilTemp: 24.8,
    ecSalinity: 0.95,
    npk: { n: 160, p: 55, k: 230 },
    batteryLevel: 98,
    lastUpdated: 'Live Streaming',
    status: 'optimal'
  }
];

const INITIAL_DRONE_ZONES: DroneScanZone[] = [
  {
    id: 'DRONE-Z1',
    zoneName: 'Block A - North Wheat',
    crop: 'Wheat (PBW-550)',
    ndviAverage: 0.82,
    healthStatus: 'Vigorous',
    canopyDensity: 88,
    pestRisk: 'Low',
    anomaliesDetected: 0,
    lastFlight: 'Today, 06:30 AM'
  },
  {
    id: 'DRONE-Z2',
    zoneName: 'Block B - Central Paddy',
    crop: 'Rice (Pusa Basmati 1121)',
    ndviAverage: 0.74,
    healthStatus: 'Moderate',
    canopyDensity: 76,
    pestRisk: 'Medium',
    anomaliesDetected: 2,
    lastFlight: 'Today, 07:15 AM'
  },
  {
    id: 'DRONE-Z3',
    zoneName: 'Block C - South Lowland',
    crop: 'Mustard / Maize',
    ndviAverage: 0.46,
    healthStatus: 'Stressed',
    canopyDensity: 52,
    pestRisk: 'High',
    anomaliesDetected: 7,
    lastFlight: 'Yesterday, 05:45 PM'
  },
  {
    id: 'DRONE-Z4',
    zoneName: 'Block D - East Orchard',
    crop: 'Citrus (Kinnow)',
    ndviAverage: 0.88,
    healthStatus: 'Vigorous',
    canopyDensity: 92,
    pestRisk: 'Low',
    anomaliesDetected: 0,
    lastFlight: 'Today, 06:45 AM'
  }
];

interface SolenoidValve {
  id: string;
  zone: string;
  isOpen: boolean;
  flowRateLpm: number;
  timerMinutesRemaining: number;
}

const IoTDroneTelemetry: React.FC = () => {
  const [activeModule, setActiveModule] = useState<'iot' | 'drone'>('iot');
  const [nodes, setNodes] = useState<IoTSensorData[]>(INITIAL_IOT_NODES);
  const [zones, setZones] = useState<DroneScanZone[]>(INITIAL_DRONE_ZONES);
  const [selectedNode, setSelectedNode] = useState<IoTSensorData>(INITIAL_IOT_NODES[0]);
  const [selectedZone, setSelectedZone] = useState<DroneScanZone>(INITIAL_DRONE_ZONES[0]);
  const [isSimulatingFlight, setIsSimulatingFlight] = useState(false);
  const [isLiveStreaming, setIsLiveStreaming] = useState(true);

  // Smart Solenoid Valves State
  const [valves, setValves] = useState<SolenoidValve[]>([
    { id: 'VALVE-1', zone: 'North Wheat Plot', isOpen: false, flowRateLpm: 0, timerMinutesRemaining: 0 },
    { id: 'VALVE-2', zone: 'Central Basmati Basin', isOpen: true, flowRateLpm: 45.2, timerMinutesRemaining: 24 },
    { id: 'VALVE-3', zone: 'South Mustard Plot', isOpen: false, flowRateLpm: 0, timerMinutesRemaining: 0 },
    { id: 'VALVE-4', zone: 'East Citrus Orchard', isOpen: false, flowRateLpm: 0, timerMinutesRemaining: 0 }
  ]);

  // Live real-time socket tick simulation (every 3 seconds)
  useEffect(() => {
    if (!isLiveStreaming) return;

    const interval = setInterval(() => {
      setNodes(prev => prev.map(node => {
        const moistureJitter = Number((node.soilMoisture10cm + (Math.random() * 0.6 - 0.3)).toFixed(1));
        const tempJitter = Number((node.soilTemp + (Math.random() * 0.4 - 0.2)).toFixed(1));
        const boundedMoisture = Math.max(12, Math.min(85, moistureJitter));
        
        return {
          ...node,
          soilMoisture10cm: boundedMoisture,
          soilTemp: tempJitter,
          lastUpdated: 'Live (<1s)'
        };
      }));
    }, 3000);

    return () => clearInterval(interval);
  }, [isLiveStreaming]);

  const toggleValve = (valveId: string) => {
    setValves(prev => prev.map(v => {
      if (v.id === valveId) {
        const nextState = !v.isOpen;
        return {
          ...v,
          isOpen: nextState,
          flowRateLpm: nextState ? 42.5 : 0,
          timerMinutesRemaining: nextState ? 30 : 0
        };
      }
      return v;
    }));
  };

  const simulateDroneSurvey = () => {
    setIsSimulatingFlight(true);
    setTimeout(() => {
      setZones(prev => prev.map(z => ({
        ...z,
        ndviAverage: Math.min(0.95, Math.max(0.35, Number((z.ndviAverage + (Math.random() * 0.06 - 0.03)).toFixed(2)))),
        lastFlight: 'Just now (Multispectral 4K)'
      })));
      setIsSimulatingFlight(false);
    }, 2000);
  };

  const getNdviColor = (ndvi: number) => {
    if (ndvi >= 0.75) return 'text-emerald-600 bg-emerald-50 border-emerald-200';
    if (ndvi >= 0.60) return 'text-green-600 bg-green-50 border-green-200';
    if (ndvi >= 0.45) return 'text-amber-600 bg-amber-50 border-amber-200';
    return 'text-rose-600 bg-rose-50 border-rose-200';
  };

  return (
    <div className="space-y-8 pb-12 animate-in fade-in duration-300">
      
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-green-950 text-white rounded-3xl p-8 shadow-xl relative overflow-hidden flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="space-y-2 relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-green-500/20 border border-green-400/30 text-green-300 text-xs font-bold rounded-full">
            <Radio className="w-3.5 h-3.5 animate-pulse text-green-400" />
            Chapter 49 & 15: Precision IoT Modbus Gateway & Drone NDVI Mapping
          </div>
          <h1 className="text-3xl font-black tracking-tight text-white">
            Smart Field Telemetry & Drone Analytics
          </h1>
          <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
            Real-time RS485 Modbus soil telemetry nodes, live automated solenoid valve actuators, & aerial multispectral canopy index (NDVI) mapping.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 relative z-10">
          <button
            onClick={() => setIsLiveStreaming(!isLiveStreaming)}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              isLiveStreaming
                ? 'bg-emerald-500 text-slate-950 font-black shadow-md shadow-emerald-500/30'
                : 'bg-white/10 hover:bg-white/20 text-slate-300'
            }`}
          >
            {isLiveStreaming ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{isLiveStreaming ? 'Live Stream Active' : 'Stream Paused'}</span>
          </button>

          <button
            onClick={() => setActiveModule('iot')}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
              activeModule === 'iot'
                ? 'bg-green-600 text-white shadow-lg shadow-green-900/50'
                : 'bg-white/10 hover:bg-white/20 text-slate-300'
            }`}
          >
            <Radio className="w-4 h-4" />
            <span>IoT Modbus Nodes</span>
          </button>
          <button
            onClick={() => setActiveModule('drone')}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
              activeModule === 'drone'
                ? 'bg-green-600 text-white shadow-lg shadow-green-900/50'
                : 'bg-white/10 hover:bg-white/20 text-slate-300'
            }`}
          >
            <Plane className="w-4 h-4" />
            <span>Drone NDVI Mapping</span>
          </button>
        </div>
      </div>

      {activeModule === 'iot' ? (
        /* IoT Modbus Sensor Nodes Grid */
        <div className="space-y-6">
          
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                <Signal className="w-5 h-5 text-green-600" />
                Active Modbus RS485 Soil Nodes
              </h2>
              <p className="text-xs text-slate-500">Live multi-depth moisture, temperature, and electrical conductivity sensors (Streaming every 3s)</p>
            </div>
            <div className="flex items-center gap-3">
              <AudioNarrator
                text={`Soil telemetry update for ${selectedNode.zone}. 10 centimeter soil moisture is ${selectedNode.soilMoisture10cm} percent. 30 centimeter moisture is ${selectedNode.soilMoisture30cm} percent. Soil temperature is ${selectedNode.soilTemp} degrees celsius. EC Salinity is ${selectedNode.ecSalinity} dS per meter.`}
              />
              <span className="text-xs font-bold text-green-700 bg-green-50 border border-green-200 px-3 py-1 rounded-full flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-green-500 animate-ping" />
                4/4 Nodes Online
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {nodes.map(node => (
              <div 
                key={node.nodeId}
                onClick={() => setSelectedNode(node)}
                className={`p-5 rounded-2xl border transition-all cursor-pointer bg-white space-y-4 shadow-sm hover:shadow-md ${
                  selectedNode.nodeId === node.nodeId 
                    ? 'border-green-500 ring-2 ring-green-500/20' 
                    : 'border-slate-200/80 hover:border-slate-300'
                }`}
              >
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-[10px] font-mono font-bold text-slate-400 block">{node.nodeId}</span>
                    <h3 className="font-bold text-slate-800 text-sm mt-0.5">{node.zone}</h3>
                  </div>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${
                    node.status === 'optimal' ? 'bg-green-100 text-green-800' : 'bg-amber-100 text-amber-800'
                  }`}>
                    {node.status}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100 text-xs">
                  <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                    <span className="text-[10px] text-slate-400 block flex items-center gap-1">
                      <Droplets className="w-3 h-3 text-blue-500" /> Moisture (10cm)
                    </span>
                    <span className="font-black text-slate-800 text-base">{node.soilMoisture10cm}%</span>
                  </div>
                  <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                    <span className="text-[10px] text-slate-400 block flex items-center gap-1">
                      <Thermometer className="w-3 h-3 text-red-500" /> Temp
                    </span>
                    <span className="font-black text-slate-800 text-base">{node.soilTemp}°C</span>
                  </div>
                </div>

                <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1">
                  <span className="flex items-center gap-1 font-medium">
                    <BatteryCharging className="w-3.5 h-3.5 text-green-600" /> {node.batteryLevel}% Battery
                  </span>
                  <span className="text-emerald-600 font-mono font-bold text-[10px]">{node.lastUpdated}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Node Deep-Dive Inspection Card */}
          <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-200 shadow-sm space-y-6">
            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2 border-b border-slate-100 pb-4">
              <div>
                <span className="text-xs font-mono font-bold text-green-600 uppercase">Selected Node Telemetry Stream</span>
                <h3 className="text-xl font-bold text-slate-900">{selectedNode.zone} ({selectedNode.nodeId})</h3>
              </div>
              <div className="text-xs text-slate-500">
                Protocol: <strong>RS485 Modbus RTU / LoRaWAN Relay</strong>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="p-4 rounded-2xl bg-blue-50/50 border border-blue-100 space-y-1">
                <span className="text-xs text-blue-700 font-bold flex items-center gap-1">
                  <Droplets className="w-4 h-4" /> Root-Zone Moisture (30cm)
                </span>
                <span className="text-2xl font-black text-blue-950">{selectedNode.soilMoisture30cm}%</span>
                <p className="text-[11px] text-blue-600">Deep soil reserve level</p>
              </div>

              <div className="p-4 rounded-2xl bg-amber-50/50 border border-amber-100 space-y-1">
                <span className="text-xs text-amber-700 font-bold flex items-center gap-1">
                  <Zap className="w-4 h-4" /> EC Salinity Index
                </span>
                <span className="text-2xl font-black text-amber-950">{selectedNode.ecSalinity} dS/m</span>
                <p className="text-[11px] text-amber-600">Safe threshold (&lt; 2.0 dS/m)</p>
              </div>

              <div className="p-4 rounded-2xl bg-emerald-50/50 border border-emerald-100 space-y-1">
                <span className="text-xs text-emerald-700 font-bold flex items-center gap-1">
                  <Layers className="w-4 h-4" /> Available Nitrogen (N)
                </span>
                <span className="text-2xl font-black text-emerald-950">{selectedNode.npk.n} mg/kg</span>
                <p className="text-[11px] text-emerald-600">Active root assimilation</p>
              </div>

              <div className="p-4 rounded-2xl bg-purple-50/50 border border-purple-100 space-y-1">
                <span className="text-xs text-purple-700 font-bold flex items-center gap-1">
                  <Sliders className="w-4 h-4" /> Phosphorus & Potassium
                </span>
                <span className="text-2xl font-black text-purple-950">P:{selectedNode.npk.p} | K:{selectedNode.npk.k}</span>
                <p className="text-[11px] text-purple-600">Optimal macronutrient ratio</p>
              </div>
            </div>
          </div>

          {/* Interactive Smart Solenoid Valve Actuator Remote Controls */}
          <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-200 shadow-sm space-y-6">
            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2 border-b border-slate-100 pb-4">
              <div>
                <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  <Power className="w-5 h-5 text-indigo-600" />
                  Smart Drip Solenoid Valve Actuators (Relay Controller)
                </h3>
                <p className="text-xs text-slate-500">Remotely actuate field valves based on real-time soil moisture triggers</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {valves.map(valve => (
                <div
                  key={valve.id}
                  className={`p-4 rounded-2xl border transition-all space-y-3 ${
                    valve.isOpen
                      ? 'border-indigo-500 bg-indigo-50/50 shadow-md ring-2 ring-indigo-500/20'
                      : 'border-slate-200 bg-slate-50/60'
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-[10px] font-mono font-bold text-slate-400">{valve.id}</span>
                      <h4 className="font-bold text-slate-800 text-xs mt-0.5">{valve.zone}</h4>
                    </div>
                    <button
                      onClick={() => toggleValve(valve.id)}
                      className={`p-2 rounded-xl transition-all shadow-sm ${
                        valve.isOpen
                          ? 'bg-indigo-600 text-white hover:bg-indigo-700'
                          : 'bg-white text-slate-400 hover:text-slate-700 border border-slate-200'
                      }`}
                    >
                      <Power className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="pt-2 border-t border-slate-200/60 flex items-center justify-between text-xs">
                    <span className="text-slate-500 font-medium">Flow:</span>
                    <span className="font-black text-slate-800">{valve.flowRateLpm} L/min</span>
                  </div>

                  {valve.isOpen && (
                    <div className="flex items-center gap-1.5 text-[10px] text-indigo-700 font-bold bg-indigo-100/70 p-1.5 rounded-lg">
                      <Timer className="w-3 h-3 text-indigo-600 animate-spin" />
                      <span>Auto-shutoff in {valve.timerMinutesRemaining} mins</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

        </div>
      ) : (
        /* Drone Multispectral NDVI Mapping Module */
        <div className="space-y-6">
          
          <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
            <div>
              <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                <Plane className="w-5 h-5 text-green-600" />
                Multispectral Drone NDVI Canopy Mapping
              </h2>
              <p className="text-xs text-slate-500">Aerial vegetative index analysis (NIR/Red wavelength reflection)</p>
            </div>

            <button
              onClick={simulateDroneSurvey}
              disabled={isSimulatingFlight}
              className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-xl text-xs font-bold transition-colors flex items-center gap-2 shadow-sm disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSimulatingFlight ? 'animate-spin' : ''}`} />
              <span>{isSimulatingFlight ? 'Simulating 4K Drone Flight...' : 'Run Aerial Survey'}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {zones.map(zone => (
              <div 
                key={zone.id}
                onClick={() => setSelectedZone(zone)}
                className={`p-5 rounded-2xl border transition-all cursor-pointer bg-white space-y-3 shadow-sm hover:shadow-md ${
                  selectedZone.id === zone.id 
                    ? 'border-green-500 ring-2 ring-green-500/20' 
                    : 'border-slate-200/80 hover:border-slate-300'
                }`}
              >
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-[10px] font-mono font-bold text-slate-400 block">{zone.id}</span>
                    <h3 className="font-bold text-slate-800 text-sm">{zone.zoneName}</h3>
                    <span className="text-xs text-slate-500">{zone.crop}</span>
                  </div>
                  <span className={`text-xs px-2.5 py-1 rounded-full font-bold border ${getNdviColor(zone.ndviAverage)}`}>
                    NDVI {zone.ndviAverage}
                  </span>
                </div>

                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden mt-2">
                  <div 
                    className="bg-green-500 h-full rounded-full transition-all"
                    style={{ width: `${Math.round(zone.ndviAverage * 100)}%` }}
                  />
                </div>

                <div className="flex justify-between items-center text-xs text-slate-600 pt-2 border-t border-slate-100">
                  <span>Canopy Density: <strong>{zone.canopyDensity}%</strong></span>
                  <span className="text-slate-400 text-[10px]">{zone.lastFlight}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Selected Zone Deep Dive */}
          <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-200 shadow-sm space-y-6">
            <div className="flex justify-between items-center border-b border-slate-100 pb-4">
              <div>
                <span className="text-xs font-mono font-bold text-green-600 uppercase">Canopy Spectrum Analysis</span>
                <h3 className="text-xl font-bold text-slate-900">{selectedZone.zoneName} — {selectedZone.crop}</h3>
              </div>
              <div className="flex items-center gap-2">
                <span className={`text-xs font-bold px-3 py-1 rounded-full border ${getNdviColor(selectedZone.ndviAverage)}`}>
                  Status: {selectedZone.healthStatus}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/60 space-y-1">
                <span className="text-slate-500 font-bold">Chlorophyll Absorption Index</span>
                <p className="text-xl font-black text-slate-800">{(selectedZone.ndviAverage * 1.15).toFixed(2)} CAI</p>
                <p className="text-slate-400 text-[11px]">Normal active photosynthesis</p>
              </div>

              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/60 space-y-1">
                <span className="text-slate-500 font-bold">Pest & Blight Alert Risk</span>
                <p className={`text-xl font-black ${selectedZone.pestRisk === 'High' ? 'text-rose-600' : 'text-emerald-600'}`}>
                  {selectedZone.pestRisk} Risk
                </p>
                <p className="text-slate-400 text-[11px]">{selectedZone.anomaliesDetected} thermal anomalies detected</p>
              </div>

              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/60 space-y-1">
                <span className="text-slate-500 font-bold">Recommended Prescription</span>
                <p className="text-xs font-semibold text-slate-700 leading-relaxed">
                  {selectedZone.healthStatus === 'Vigorous' 
                    ? 'Maintain standard fertigation cycle.'
                    : 'Targeted spot spray of bio-fungicide in grid quadrants 3 & 4.'}
                </p>
              </div>
            </div>
          </div>

        </div>
      )}

    </div>
  );
};

export default IoTDroneTelemetry;
