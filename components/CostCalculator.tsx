
import React, { useState, useMemo } from 'react';
import { Plus, Trash2, Calculator, IndianRupee, PieChart as PieIcon, Sparkles, Loader2, ExternalLink, Shield } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { CostItem } from '../types';
import { getCostEstimate } from '../services/geminiService';
import { useLanguage } from '../contexts/LanguageContext';

const COLORS = ['#16a34a', '#2563eb', '#f59e0b', '#dc2626', '#9333ea', '#0891b2', '#475569'];

const CostCalculator: React.FC = () => {
  const { language } = useLanguage();
  const [items, setItems] = useState<CostItem[]>([
    { id: '1', category: 'Seeds', name: 'Wheat Seeds HYV', amount: 4500 },
    { id: '2', category: 'Fertilizer', name: 'Urea (2 bags)', amount: 600 },
    { id: '3', category: 'Labor', name: 'Sowing Labor', amount: 2000 }
  ]);
  const [newItem, setNewItem] = useState({ category: 'Seeds', name: '', amount: '' });
  
  const [estCrop, setEstCrop] = useState('');
  const [estSize, setEstSize] = useState('');
  const [estLocation, setEstLocation] = useState('');
  const [isEstimating, setIsEstimating] = useState(false);
  const [sources, setSources] = useState<{title: string, uri: string}[]>([]);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [activeLocation, setActiveLocation] = useState<string | null>(null);

  const addItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItem.name || !newItem.amount) return;
    setItems([...items, {
      id: Date.now().toString(),
      category: newItem.category,
      name: newItem.name,
      amount: parseFloat(newItem.amount)
    }]);
    setNewItem({ ...newItem, name: '', amount: '' });
  };

  const removeItem = (id: string) => setItems(items.filter(i => i.id !== id));

  const handleAiEstimate = async () => {
    if (!estCrop || !estSize || !estLocation) return;
    setIsEstimating(true);
    try {
      const result = await getCostEstimate(estCrop, estSize, estLocation, language);
      if (result.items && result.items.length > 0) {
        setItems(result.items);
        setActiveLocation(estLocation);
      }
      if (result.sources) {
        setSources(result.sources);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsEstimating(false);
    }
  };

  const total = items.reduce((sum, item) => sum + item.amount, 0);

  const categoryData = useMemo(() => {
    const data: { name: string; value: number }[] = [];
    items.forEach(item => {
      const existing = data.find(d => d.name === item.category);
      if (existing) {
        existing.value += item.amount;
      } else {
        data.push({ name: item.category, value: item.amount });
      }
    });
    return data.sort((a, b) => b.value - a.value);
  }, [items]);

  const activeCategory = useMemo(() => {
    if (activeIndex === null) return null;
    return categoryData[activeIndex]?.name;
  }, [activeIndex, categoryData]);

  const activeValue = useMemo(() => {
    if (activeIndex === null) return total;
    return categoryData[activeIndex]?.value;
  }, [activeIndex, categoryData, total]);

  const formatCurrency = (value: number) => {
    if (value >= 1000000) return (value / 100000).toFixed(1) + 'L';
    if (value >= 1000) return (value / 1000).toFixed(1) + 'k';
    return value.toLocaleString('en-IN');
  };

  const handleListHover = (category: string) => {
    const idx = categoryData.findIndex(c => c.name === category);
    if (idx !== -1) setActiveIndex(idx);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="bg-slate-900 rounded-2xl shadow-lg p-6 text-white relative overflow-hidden">
        <div className="flex items-center justify-between mb-4 relative z-10">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-yellow-400" />
            <h2 className="text-lg font-bold">AI Cost Estimator</h2>
          </div>
          <button
            type="button"
            onClick={() => {
              setEstCrop("Wheat");
              setEstSize("4");
              setEstLocation("Punjab");
            }}
            className="text-[10px] font-bold text-yellow-200 hover:text-white bg-white/10 hover:bg-white/20 px-2 py-1 rounded border border-white/20 transition-all cursor-pointer flex items-center gap-1"
            id="cost-value-fill-btn"
          >
            Value Fill
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 relative z-10">
          <input type="text" placeholder="Crop" className="p-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-green-500" value={estCrop} onChange={e => setEstCrop(e.target.value)} />
          <input type="number" placeholder="Acres" className="p-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-green-500" value={estSize} onChange={e => setEstSize(e.target.value)} />
          <input type="text" placeholder="Location" className="p-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-green-500" value={estLocation} onChange={e => setEstLocation(e.target.value)} />
          <button onClick={handleAiEstimate} disabled={isEstimating} className="bg-white text-slate-900 font-bold p-3 rounded-xl flex items-center justify-center gap-2 disabled:opacity-70 hover:bg-slate-100 transition-colors">
            {isEstimating ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Calculate'}
          </button>
        </div>
      </div>

      <div className="grid md:grid-cols-5 gap-6">
        <div className="md:col-span-3 bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="p-6 flex justify-between items-center bg-slate-50/50 border-b border-slate-100">
            <div>
              <h2 className="text-xl font-bold flex items-center gap-2 text-slate-800"><Calculator className="w-6 h-6" />Cost Breakdown</h2>
              {activeLocation && (
                <p className="text-xs text-green-600 font-medium mt-1 flex items-center gap-1">
                  <Sparkles className="w-3 h-3" /> Localized for {activeLocation} (Standard Units)
                </p>
              )}
            </div>
            <div className="text-right">
               <p className="text-3xl font-bold flex items-center text-slate-900"><IndianRupee className="w-6 h-6" />{total.toLocaleString('en-IN')}</p>
            </div>
          </div>

          <div className="p-6">
            <div className="space-y-3">
              {items.map(item => (
                <div 
                  key={item.id} 
                  onMouseEnter={() => handleListHover(item.category)}
                  onMouseLeave={() => setActiveIndex(null)}
                  className={`flex items-center justify-between p-4 rounded-xl transition-all duration-300 border ${
                    activeCategory === item.category 
                      ? 'bg-blue-50 border-blue-200 shadow-sm translate-x-1' 
                      : 'bg-white border-slate-100 hover:bg-slate-50'
                  }`}
                >
                  <div>
                    <h4 className="font-semibold text-slate-800">{item.name}</h4>
                    <p className={`text-xs transition-colors ${activeCategory === item.category ? 'text-blue-600 font-bold' : 'text-slate-500'}`}>{item.category}</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="font-bold text-slate-700">₹{item.amount.toLocaleString('en-IN')}</span>
                    <button onClick={() => removeItem(item.id)} className="text-slate-300 hover:text-red-500 transition-colors"><Trash2 className="w-4 h-4" /></button>
                  </div>
                </div>
              ))}
            </div>
            {sources.length > 0 && (
               <div className="mt-8 border-t pt-4">
                  <p className="text-xs font-bold text-slate-500 uppercase mb-3 flex items-center gap-1.5">
                    <Shield className="w-3.5 h-3.5 text-green-600" /> Verified Data Sources
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {sources.map((s, idx) => (
                      <a key={idx} href={s.uri} target="_blank" rel="noopener noreferrer" className="text-xs text-blue-700 font-medium flex items-center gap-1 bg-blue-50 border border-blue-100 px-2.5 py-1.5 rounded-md hover:bg-blue-100 transition-colors">
                        {s.title} <ExternalLink className="w-3 h-3" />
                      </a>
                    ))}
                  </div>
               </div>
            )}
          </div>
        </div>

        {items.length > 0 && (
          <div className="md:col-span-2 bg-white rounded-2xl shadow-sm border border-slate-100 p-6 flex flex-col">
            <h3 className="text-lg font-bold mb-6 flex items-center gap-2"><PieIcon className="w-5 h-5 text-blue-600" />Analysis</h3>
            <div className="flex-1 min-h-[300px] w-full relative">
                 <ResponsiveContainer width="100%" height="100%">
                   <PieChart>
                     <Pie 
                        data={categoryData} 
                        cx="50%" 
                        cy="50%" 
                        innerRadius={80} 
                        outerRadius={110} 
                        paddingAngle={5} 
                        dataKey="value" 
                        onMouseEnter={(_, idx) => setActiveIndex(idx)} 
                        onMouseLeave={() => setActiveIndex(null)}
                     >
                       {categoryData.map((entry, index) => (
                         <Cell 
                           key={`cell-${index}`} 
                           fill={COLORS[index % COLORS.length]} 
                           fillOpacity={activeIndex === null || activeIndex === index ? 1 : 0.2} 
                           stroke={activeIndex === index ? '#fff' : 'none'}
                           strokeWidth={2}
                         />
                       ))}
                     </Pie>
                     <Tooltip 
                        formatter={(value: number) => `₹${value.toLocaleString('en-IN')}`}
                        contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                     />
                     <Legend verticalAlign="bottom" height={36} iconType="circle" />
                     <text x="50%" y="50%" textAnchor="middle" dominantBaseline="middle" className="pointer-events-none">
                        <tspan x="50%" dy="-10" fontSize="12" fill="#64748b" fontWeight="500">{activeCategory || 'Total Cost'}</tspan>
                        <tspan x="50%" dy="24" fontSize="20" fontWeight="800" fill="#0f172a">₹{formatCurrency(activeValue)}</tspan>
                     </text>
                   </PieChart>
                 </ResponsiveContainer>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CostCalculator;
