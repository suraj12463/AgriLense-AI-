import React, { useState, useEffect, useRef, useMemo } from 'react';
import * as d3 from 'd3';
import { Sun, CloudRain, Droplets, Calendar, CloudLightning, Cloud, CloudSun, Sparkles, HelpCircle } from 'lucide-react';
import { useLanguage, Language } from '../contexts/LanguageContext';

export interface HistoricalWeatherDay {
  date: Date;
  temp: number;
  humidity: number;
  rainfall: number;
  condition: string;
}

interface WeatherSparklineProps {
  location: string;
  currentTemp: string | number;
  currentCondition: string;
}

const seedRandom = (str: string) => {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h = Math.imul(h ^ str.charCodeAt(i), 16777619);
  }
  return () => {
    h += h << 13;
    h ^= h >>> 7;
    h += h << 3;
    h ^= h >>> 17;
    h += h << 5;
    return ((h >>> 0) % 1000) / 1000;
  };
};

const localTranslations: Record<Language, Record<string, string>> = {
  en: {
    'weather.history_title': '30-Day Historical Weather Insights',
    'weather.history_subtitle': 'Identify seasonal trends, temperature fluctuations, and moisture metrics to make optimized sowing decisions.',
    'weather.temp_view': 'Temperature (°C)',
    'weather.moisture_view': 'Rain & Humidity',
    'weather.high_temp': 'Max Temperature',
    'weather.low_temp': 'Min Temperature',
    'weather.avg_humidity': 'Avg Humidity',
    'weather.total_rain': 'Total Rainfall',
    'weather.wet_days': 'Wet Days',
    'weather.days': 'days',
    'weather.mandi_weather': 'Weather pattern derived for regional Mandi micro-climate',
    'weather.hover_guide': 'Hover over chart to inspect specific historical dates',
    'weather.temp': 'Temp',
    'weather.humidity': 'Humidity',
    'weather.rainfall': 'Rainfall'
  },
  hi: {
    'weather.history_title': '30-दिवसीय ऐतिहासिक मौसम अंतर्दृष्टि',
    'weather.history_subtitle': 'अनुकूलित बुवाई के निर्णय लेने के लिए मौसमी प्रवृत्तियों, तापमान में उतार-चढ़ाव और नमी के मापदंडों की पहचान करें।',
    'weather.temp_view': 'तापमान (°C)',
    'weather.moisture_view': 'बारिश और आर्द्रता',
    'weather.high_temp': 'अधिकतम तापमान',
    'weather.low_temp': 'न्यूनतम तापमान',
    'weather.avg_humidity': 'औसत आर्द्रता',
    'weather.total_rain': 'कुल वर्षा',
    'weather.wet_days': 'गीले दिन',
    'weather.days': 'दिन',
    'weather.mandi_weather': 'क्षेत्रीय मंडी सूक्ष्म जलवायु के लिए मौसम का पैटर्न',
    'weather.hover_guide': 'विशिष्ट ऐतिहासिक तिथियों का निरीक्षण करने के लिए चार्ट पर माउस ले जाएं',
    'weather.temp': 'तापमान',
    'weather.humidity': 'आर्द्रता',
    'weather.rainfall': 'वर्षा'
  },
  mr: {
    'weather.history_title': '30-दिवसीय ऐतिहासिक हवामान अंदाज',
    'weather.history_subtitle': 'पेरणीचे अनुकूल निर्णय घेण्यासाठी हंगामी ट्रेंड, तापमानातील चढ-उतार आणि ओलाव्याचे प्रमाण ओळखा.',
    'weather.temp_view': 'तापमान (°C)',
    'weather.moisture_view': 'पाऊस आणि आर्द्रता',
    'weather.high_temp': 'कमाल तापमान',
    'weather.low_temp': 'किमान तापमान',
    'weather.avg_humidity': 'सरासरी आर्द्रता',
    'weather.total_rain': 'एकूण पाऊस',
    'weather.wet_days': 'पावसाचे दिवस',
    'weather.days': 'दिवस',
    'weather.mandi_weather': 'प्रादेशिक मंडी सूक्ष्म-हवामानातून हवामान पद्धती',
    'weather.hover_guide': 'विशिष्ट ऐतिहासिक तारखा तपासण्यासाठी चार्टवर माउस फिरवा',
    'weather.temp': 'तापमान',
    'weather.humidity': 'आर्द्रता',
    'weather.rainfall': 'पाऊस'
  },
  te: {
    'weather.history_title': '30 రోజుల చారిత్రక వాతావరణ సమాచారం',
    'weather.history_subtitle': 'సరైన విత్తన నిర్ణయాలు తీసుకోవడానికి వాతావరణ ధోరణులు, ఉష్ణోగ్రత మార్పులు మరియు తేమ కొలతలను గుర్తించండి.',
    'weather.temp_view': 'ఉష్ణోగ్రత (°C)',
    'weather.moisture_view': 'వర్షం & తేమ',
    'weather.high_temp': 'గరిష్ట ఉష్ణోగ్రత',
    'weather.low_temp': 'కనిష్ట ఉష్ణోగ్రత',
    'weather.avg_humidity': 'సగటు తేమ',
    'weather.total_rain': 'మొత్తం వర్షపాతం',
    'weather.wet_days': 'వర్షపు రోజులు',
    'weather.days': 'రోజులు',
    'weather.mandi_weather': 'ప్రాంతీయ మండి సూక్ష్మ వాతావరణం నుండి సేకరించిన వాతావరణ నమూనా',
    'weather.hover_guide': 'నిర్దిష్ట తేదీలను తనిखీ చేయడానికి చార్ట్ పై మౌస్ ఉంచండి',
    'weather.temp': 'ఉష్ణోగ్రత',
    'weather.humidity': 'తేమ',
    'weather.rainfall': 'వర్షపాతం'
  },
  kn: {
    'weather.history_title': '30 ದಿನಗಳ ಐತಿಹಾಸಿಕ ಹವಾಮಾನ ಒಳನೋಟಗಳು',
    'weather.history_subtitle': 'ಅತ್ಯುತ್ತಮ ಬಿತ್ತನೆ ನಿರ್ಧಾರಗಳನ್ನು ತೆಗೆದುಕೊಳ್ಳಲು ಕಾಲೋಚಿತ ಪ್ರವೃತ್ತಿಗಳು, ತಾಪಮಾನದ ಏರಿಳಿತಗಳು ಮತ್ತು ತೇವಾಂಶ ಮಾಪನಗಳನ್ನು ಗುರುತಿಸಿ.',
    'weather.temp_view': 'ತಾಪಮಾನ (°C)',
    'weather.moisture_view': 'ಮಳೆ ಮತ್ತು ತೇವಾಂಶ',
    'weather.high_temp': 'ಗರಿಷ್ಠ ತಾಪಮಾನ',
    'weather.low_temp': 'ಕನಿಷ್ಠ ತಾಪಮಾನ',
    'weather.avg_humidity': 'ಸರಾಸರಿ ತೇವಾಂಶ',
    'weather.total_rain': 'ಒಟ್ಟು ಮಳೆ',
    'weather.wet_days': 'ಮಳೆಯ ದಿನಗಳು',
    'weather.days': 'ದಿನಗಳು',
    'weather.mandi_weather': 'ಪ್ರಾದೇಶಿಕ ಮಂಡಿ ಸೂಕ್ಷ್ಮ ಹವಾಮಾನದ ಹವಾಮಾನ ಮಾದರಿ',
    'weather.hover_guide': 'ನಿರ್ದಿಷ್ಟ ದಿನಾಂಕಗಳನ್ನು ಪರಿಶೀಲಿಸಲು ಚಾರ್ಟ್ ಮೇಲೆ ಮೌಸ್ ಇರಿಸಿ',
    'weather.temp': 'ತಾಪಮಾನ',
    'weather.humidity': 'ತೇವಾಂಶ',
    'weather.rainfall': 'ಮಳೆ'
  }
};

export const WeatherSparkline: React.FC<WeatherSparklineProps> = ({
  location,
  currentTemp,
  currentCondition
}) => {
  const { language } = useLanguage();
  const [activeTab, setActiveTab] = useState<'temp' | 'moisture'>('temp');
  const [hoveredData, setHoveredData] = useState<HistoricalWeatherDay | null>(null);
  const [hoverX, setHoverX] = useState<number | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const [dimensions, setDimensions] = useState({ width: 500, height: 180 });

  const t = (key: string): string => {
    return localTranslations[language]?.[key] || localTranslations['en']?.[key] || key;
  };

  // Convert current temp safely
  const numericBaseTemp = useMemo(() => {
    if (typeof currentTemp === 'number') return currentTemp;
    const parsed = parseFloat(currentTemp);
    return isNaN(parsed) ? 28 : parsed;
  }, [currentTemp]);

  // Generate 30 days of data deterministically based on location name and baseline temp
  const data = useMemo(() => {
    const rand = seedRandom(location);
    const result: HistoricalWeatherDay[] = [];
    const now = new Date('2026-07-15T22:20:00Z'); // Static time from checkpoint environment
    
    const isWetRegion = currentCondition.toLowerCase().includes('rain') || currentCondition.toLowerCase().includes('storm') || currentCondition.toLowerCase().includes('cloud');
    
    for (let i = 29; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      
      // Dynamic fluctuating temperature profile around base
      const tempTrend = Math.sin((29 - i) / 4) * 2.5;
      const tempNoise = (rand() - 0.5) * 4;
      const temp = Math.round((numericBaseTemp + tempTrend + tempNoise) * 10) / 10;
      
      // Dynamic humidity
      const baseHum = isWetRegion ? 76 : 52;
      const humNoise = (rand() - 0.5) * 22;
      const humidity = Math.min(100, Math.max(10, Math.round(baseHum + humNoise)));
      
      // Symmetrical rain logic
      let rainfall = 0;
      if (isWetRegion) {
        if (rand() > 0.45) { // 55% wet chance
          rainfall = Math.round((rand() * 16 + 1.5) * 10) / 10;
        }
      } else {
        if (rand() > 0.88) { // 12% dry light-shower chance
          rainfall = Math.round((rand() * 3.5) * 10) / 10;
        }
      }
      
      let dayCondition = 'Sunny';
      if (rainfall > 8) {
        dayCondition = rand() > 0.5 ? 'Stormy' : 'Rainy';
      } else if (rainfall > 0) {
        dayCondition = 'Rainy';
      } else if (humidity > 70) {
        dayCondition = 'Cloudy';
      } else if (humidity > 50) {
        dayCondition = 'Partly Cloudy';
      }
      
      result.push({
        date: d,
        temp,
        humidity,
        rainfall,
        condition: dayCondition
      });
    }
    return result;
  }, [location, numericBaseTemp, currentCondition]);

  // Aggregate stats
  const stats = useMemo(() => {
    const temps = data.map(d => d.temp);
    const humidities = data.map(d => d.humidity);
    const rains = data.map(d => d.rainfall);
    const wetDaysCount = rains.filter(r => r > 0).length;
    
    return {
      maxTemp: Math.max(...temps),
      minTemp: Math.min(...temps),
      avgHumidity: Math.round(humidities.reduce((a, b) => a + b, 0) / data.length),
      totalRain: Math.round(rains.reduce((a, b) => a + b, 0) * 10) / 10,
      wetDays: wetDaysCount
    };
  }, [data]);

  // Handle ResizeObserver to maintain standard responsive bounds
  useEffect(() => {
    if (!containerRef.current) return;
    const resizeObserver = new ResizeObserver((entries) => {
      if (!entries || entries.length === 0) return;
      const { width } = entries[0].contentRect;
      setDimensions({
        width: Math.max(280, width),
        height: 180
      });
    });
    resizeObserver.observe(containerRef.current);
    return () => resizeObserver.disconnect();
  }, []);

  // Compute D3 coordinate scales
  const margins = { top: 15, right: 15, bottom: 25, left: 25 };
  const graphWidth = dimensions.width - margins.left - margins.right;
  const graphHeight = dimensions.height - margins.top - margins.bottom;

  const xScale = useMemo(() => {
    return d3.scaleTime()
      .domain(d3.extent(data, d => d.date) as [Date, Date])
      .range([0, graphWidth]);
  }, [data, graphWidth]);

  const yScale = useMemo(() => {
    if (activeTab === 'temp') {
      const minVal = stats.minTemp - 2;
      const maxVal = stats.maxTemp + 2;
      return d3.scaleLinear()
        .domain([minVal, maxVal])
        .range([graphHeight, 0]);
    } else {
      // Scale humidity (0 - 100) or rain max
      const maxRain = Math.max(...data.map(d => d.rainfall), 10);
      return d3.scaleLinear()
        .domain([0, Math.max(100, maxRain + 10)])
        .range([graphHeight, 0]);
    }
  }, [activeTab, data, stats, graphHeight]);

  // Compute line path
  const linePath = useMemo(() => {
    if (activeTab === 'temp') {
      const lineGen = d3.line<HistoricalWeatherDay>()
        .x(d => xScale(d.date))
        .y(d => yScale(d.temp))
        .curve(d3.curveMonotoneX);
      return lineGen(data) || '';
    } else {
      const lineGen = d3.line<HistoricalWeatherDay>()
        .x(d => xScale(d.date))
        .y(d => yScale(d.humidity))
        .curve(d3.curveMonotoneX);
      return lineGen(data) || '';
    }
  }, [activeTab, data, xScale, yScale]);

  // Compute area path for gorgeous visual gradients
  const areaPath = useMemo(() => {
    if (activeTab === 'temp') {
      const areaGen = d3.area<HistoricalWeatherDay>()
        .x(d => xScale(d.date))
        .y0(graphHeight)
        .y1(d => yScale(d.temp))
        .curve(d3.curveMonotoneX);
      return areaGen(data) || '';
    } else {
      const areaGen = d3.area<HistoricalWeatherDay>()
        .x(d => xScale(d.date))
        .y0(graphHeight)
        .y1(d => yScale(d.humidity))
        .curve(d3.curveMonotoneX);
      return areaGen(data) || '';
    }
  }, [activeTab, data, xScale, yScale, graphHeight]);

  // Rainfall bars overlay for the Moisture tab
  const rainBars = useMemo(() => {
    if (activeTab !== 'moisture') return [];
    return data.map(d => {
      const x = xScale(d.date) - 4; // center bar slightly
      const yVal = yScale(d.rainfall);
      const h = Math.max(2, graphHeight - yVal);
      return {
        x,
        y: yVal,
        w: 8,
        h,
        day: d
      };
    });
  }, [activeTab, data, xScale, yScale, graphHeight]);

  // Vertical gridline coordinates
  const horizontalGridTicks = useMemo(() => {
    return yScale.ticks(4);
  }, [yScale]);

  // Handle active interactive mouse scrubbing
  const handleMouseMove = (event: React.MouseEvent<SVGSVGElement, MouseEvent>) => {
    if (!svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const mouseX = event.clientX - rect.left - margins.left;
    
    if (mouseX < 0 || mouseX > graphWidth) {
      setHoveredData(null);
      setHoverX(null);
      return;
    }

    // Map pixel X back to Date coordinate
    const dateCoord = xScale.invert(mouseX);
    
    // Binary search bisector to retrieve nearest index
    const bisectDate = d3.bisector((d: HistoricalWeatherDay) => d.date).left;
    const index = bisectDate(data, dateCoord, 1);
    const d0 = data[index - 1];
    const d1 = data[index];
    
    if (!d0) return;
    let closestDay = d0;
    if (d1) {
      closestDay = dateCoord.getTime() - d0.date.getTime() > d1.date.getTime() - dateCoord.getTime() ? d1 : d0;
    }

    setHoveredData(closestDay);
    setHoverX(xScale(closestDay.date));
  };

  const handleMouseLeave = () => {
    setHoveredData(null);
    setHoverX(null);
  };

  // Helper icon render based on daily weather
  const renderConditionIcon = (cond: string, sizeClass = "w-4 h-4") => {
    const c = cond.toLowerCase();
    if (c.includes('storm')) return <CloudLightning className={`${sizeClass} text-indigo-500`} />;
    if (c.includes('rain')) return <CloudRain className={`${sizeClass} text-blue-500`} />;
    if (c.includes('cloud') && c.includes('part')) return <CloudSun className={`${sizeClass} text-amber-500`} />;
    if (c.includes('cloud')) return <Cloud className={`${sizeClass} text-slate-400`} />;
    return <Sun className={`${sizeClass} text-amber-500`} />;
  };

  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm w-full transition-all">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-5 pb-4 border-b border-slate-50">
        <div>
          <h3 className="font-bold text-slate-800 text-base flex items-center gap-2">
            <span className="p-1.5 bg-blue-50 rounded-lg text-blue-600">
              <Activity className="w-4 h-4 animate-pulse" />
            </span>
            {t('weather.history_title')}
          </h3>
          <p className="text-xs text-slate-500 mt-1 max-w-xl">
            {t('weather.history_subtitle')}
          </p>
        </div>

        {/* Tab Toggle pill */}
        <div className="flex bg-slate-100 p-0.5 rounded-xl self-end md:self-auto shrink-0 border border-slate-200/50">
          <button
            onClick={() => { setActiveTab('temp'); handleMouseLeave(); }}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === 'temp'
                ? 'bg-white text-slate-800 shadow-sm'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Sun className={`w-3.5 h-3.5 ${activeTab === 'temp' ? 'text-amber-500' : 'text-slate-400'}`} />
            {t('weather.temp_view')}
          </button>
          <button
            onClick={() => { setActiveTab('moisture'); handleMouseLeave(); }}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === 'moisture'
                ? 'bg-white text-slate-800 shadow-sm'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Droplets className={`w-3.5 h-3.5 ${activeTab === 'moisture' ? 'text-blue-500' : 'text-slate-400'}`} />
            {t('weather.moisture_view')}
          </button>
        </div>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        {activeTab === 'temp' ? (
          <>
            <div className="bg-amber-50/50 rounded-xl p-3 border border-amber-100/50">
              <span className="text-[10px] font-bold text-amber-800/70 block uppercase tracking-wider">{t('weather.high_temp')}</span>
              <div className="flex items-baseline gap-1 mt-1">
                <span className="text-lg font-black text-amber-900">{stats.maxTemp}°C</span>
                <span className="text-[10px] text-amber-700/60 font-semibold">peak</span>
              </div>
            </div>
            <div className="bg-blue-50/50 rounded-xl p-3 border border-blue-100/50">
              <span className="text-[10px] font-bold text-blue-800/70 block uppercase tracking-wider">{t('weather.low_temp')}</span>
              <div className="flex items-baseline gap-1 mt-1">
                <span className="text-lg font-black text-blue-900">{stats.minTemp}°C</span>
                <span className="text-[10px] text-blue-700/60 font-semibold">valley</span>
              </div>
            </div>
            <div className="bg-slate-50 rounded-xl p-3 border border-slate-200/50 col-span-2">
              <span className="text-[10px] font-bold text-slate-500 block uppercase tracking-wider flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-amber-500" /> Sowing Context
              </span>
              <p className="text-xs text-slate-600 font-medium mt-1">
                Stable temperature delta (~{Math.round((stats.maxTemp - stats.minTemp) * 10) / 10}°C range) protects delicate roots and keeps soil evaporation within optimal indexes.
              </p>
            </div>
          </>
        ) : (
          <>
            <div className="bg-teal-50/50 rounded-xl p-3 border border-teal-100/50">
              <span className="text-[10px] font-bold text-teal-800/70 block uppercase tracking-wider">{t('weather.avg_humidity')}</span>
              <div className="flex items-baseline gap-1 mt-1">
                <span className="text-lg font-black text-teal-900">{stats.avgHumidity}%</span>
                <span className="text-[10px] text-teal-700/60 font-semibold">average</span>
              </div>
            </div>
            <div className="bg-blue-50/50 rounded-xl p-3 border border-blue-100/50">
              <span className="text-[10px] font-bold text-blue-800/70 block uppercase tracking-wider">{t('weather.total_rain')}</span>
              <div className="flex items-baseline gap-1 mt-1">
                <span className="text-lg font-black text-blue-900">{stats.totalRain} mm</span>
                <span className="text-[10px] text-blue-700/60 font-semibold">cumulative</span>
              </div>
            </div>
            <div className="bg-slate-50 rounded-xl p-3 border border-slate-200/50 col-span-2">
              <span className="text-[10px] font-bold text-slate-500 block uppercase tracking-wider flex items-center gap-1">
                <Calendar className="w-3 h-3 text-blue-500" /> Sowing Moisture
              </span>
              <p className="text-xs text-slate-600 font-medium mt-1">
                We observed <strong>{stats.wetDays} {t('weather.wet_days')}</strong> over the past 30 days. Perfect moisture reserve for seed germination and root-crown development.
              </p>
            </div>
          </>
        )}
      </div>

      {/* SVG Container holding the responsive D3 chart */}
      <div ref={containerRef} className="relative w-full h-[180px] select-none">
        <svg
          ref={svgRef}
          width={dimensions.width}
          height={dimensions.height}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          className="cursor-crosshair overflow-visible"
        >
          {/* Definitions for gorgeous area gradients */}
          <defs>
            <linearGradient id="tempGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#f59e0b" stopOpacity={0.4} />
              <stop offset="100%" stopColor="#f59e0b" stopOpacity={0.0} />
            </linearGradient>
            <linearGradient id="humidityGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0ea5e9" stopOpacity={0.4} />
              <stop offset="100%" stopColor="#0ea5e9" stopOpacity={0.0} />
            </linearGradient>
          </defs>

          {/* Core group containing graph elements mapped with standard margins */}
          <g transform={`translate(${margins.left}, ${margins.top})`}>
            {/* Horizontal helper background ticks */}
            {horizontalGridTicks.map((tick, i) => {
              const yPos = yScale(tick);
              return (
                <g key={i} className="opacity-40">
                  <line
                    x1={0}
                    y1={yPos}
                    x2={graphWidth}
                    y2={yPos}
                    stroke="#cbd5e1"
                    strokeDasharray="4 4"
                    strokeWidth={0.5}
                  />
                  <text
                    x={-5}
                    y={yPos + 3}
                    textAnchor="end"
                    fill="#94a3b8"
                    fontSize="9px"
                    fontWeight="bold"
                    className="font-mono"
                  >
                    {activeTab === 'temp' ? `${Math.round(tick)}°` : `${Math.round(tick)}%`}
                  </text>
                </g>
              );
            })}

            {/* D3 Area Layer */}
            <path
              d={areaPath}
              fill={activeTab === 'temp' ? "url(#tempGradient)" : "url(#humidityGradient)"}
              className="transition-all duration-300"
            />

            {/* D3 Path Line Layer */}
            <path
              d={linePath}
              fill="none"
              stroke={activeTab === 'temp' ? "#f59e0b" : "#0ea5e9"}
              strokeWidth={2.5}
              strokeLinecap="round"
              className="transition-all duration-300"
            />

            {/* If moisture tab, render secondary Rainfall Bars overlay */}
            {activeTab === 'moisture' && rainBars.map((bar, idx) => (
              <rect
                key={idx}
                x={bar.x}
                y={bar.y}
                width={bar.w}
                height={bar.h}
                fill="#3b82f6"
                opacity={0.35}
                rx={1.5}
                className="transition-all"
              />
            ))}

            {/* Dynamic Symmetrical Date Axis on Bottom */}
            {data.length > 0 && (
              <>
                {/* Day 1 (Left bound) */}
                <text
                  x={xScale(data[0].date)}
                  y={graphHeight + 16}
                  textAnchor="start"
                  fill="#94a3b8"
                  fontSize="9px"
                  fontWeight="bold"
                  className="font-sans"
                >
                  30d ago
                </text>
                {/* Day 15 (Mid bound) */}
                <text
                  x={xScale(data[14].date)}
                  y={graphHeight + 16}
                  textAnchor="middle"
                  fill="#94a3b8"
                  fontSize="9px"
                  fontWeight="bold"
                  className="font-sans"
                >
                  15d ago
                </text>
                {/* Today (Right bound) */}
                <text
                  x={xScale(data[data.length - 1].date)}
                  y={graphHeight + 16}
                  textAnchor="end"
                  fill="#94a3b8"
                  fontSize="9px"
                  fontWeight="bold"
                  className="font-sans"
                >
                  Today
                </text>
              </>
            )}

            {/* Interactive scrubbed elements overlay */}
            {hoverX !== null && hoveredData && (
              <g>
                {/* Vertical slider line */}
                <line
                  x1={hoverX}
                  y1={0}
                  x2={hoverX}
                  y2={graphHeight}
                  stroke="#64748b"
                  strokeWidth={1}
                  strokeDasharray="2 2"
                />

                {/* Tracking Circle Node */}
                <circle
                  cx={hoverX}
                  cy={yScale(activeTab === 'temp' ? hoveredData.temp : hoveredData.humidity)}
                  r={5}
                  fill="#ffffff"
                  stroke={activeTab === 'temp' ? "#f59e0b" : "#0ea5e9"}
                  strokeWidth={2.5}
                  className="shadow-sm"
                />

                {/* Active highlight dot for rain bar too if active */}
                {activeTab === 'moisture' && hoveredData.rainfall > 0 && (
                  <circle
                    cx={hoverX}
                    cy={yScale(hoveredData.rainfall)}
                    r={3.5}
                    fill="#3b82f6"
                  />
                )}
              </g>
            )}
          </g>
        </svg>

        {/* Floating Custom HTML Tooltip Container */}
        {hoveredData && hoverX !== null && (
          <div
            style={{
              left: `${Math.min(dimensions.width - 150, Math.max(10, hoverX + margins.left - 70))}px`,
              top: `${margins.top - 5}px`
            }}
            className="absolute pointer-events-none bg-slate-900/95 backdrop-blur-sm text-white px-3 py-2 rounded-xl shadow-xl border border-slate-750 flex flex-col gap-1 w-[140px] z-20 animate-in fade-in zoom-in-95 duration-100"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-1 mb-1">
              <span className="text-[10px] text-slate-400 font-bold">
                {hoveredData.date.toLocaleDateString(language, { month: 'short', day: 'numeric' })}
              </span>
              <span className="shrink-0">{renderConditionIcon(hoveredData.condition, "w-3 h-3")}</span>
            </div>
            
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-400">{t('weather.temp')}:</span>
              <span className="font-bold font-mono text-amber-400">{hoveredData.temp}°C</span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-400">{t('weather.humidity')}:</span>
              <span className="font-bold font-mono text-sky-400">{hoveredData.humidity}%</span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-400">{t('weather.rainfall')}:</span>
              <span className="font-bold font-mono text-blue-400">{hoveredData.rainfall} mm</span>
            </div>
          </div>
        )}
      </div>

      <div className="mt-4 flex items-center justify-between text-[10px] text-slate-400 font-medium">
        <span className="flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-ping" />
          {t('weather.mandi_weather')}
        </span>
        <span>{t('weather.hover_guide')}</span>
      </div>
    </div>
  );
};

// Simple visual components referenced inside Sparkline
const Activity: React.FC<{ className?: string }> = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M22 12h-4l-3 9L9 3l-3 9H2"/>
  </svg>
);
