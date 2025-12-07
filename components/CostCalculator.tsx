import React, { useState, useMemo } from 'react';
import { Plus, Trash2, Calculator, IndianRupee, PieChart as PieIcon, Sparkles, Loader2, ExternalLink } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { CostItem } from '../types';
import { getCostEstimate } from '../services/geminiService';

const COLORS = ['#16a34a', '#2563eb', '#f59e0b', '#dc2626', '#9333ea', '#0891b2', '#475569'];

const CostCalculator: React.FC = () => {
  const [items, setItems] = useState<CostItem[]>([
    { id: '1', category: 'Seeds', name: 'Wheat Seeds HYV', amount: 4500 },
    { id: '2', category: 'Fertilizer', name: 'Urea (2 bags)', amount: 600 },
    { id: '3', category: 'Labor', name: 'Sowing Labor', amount: 2000 },
  ]);
  const [newItem, setNewItem] = useState({ category: 'Seeds', name: '', amount: '' });
  
  // AI Estimation State
  const [estCrop, setEstCrop] = useState('');
  const [estSize, setEstSize] = useState('');
  const [estLocation, setEstLocation] = useState('');
  const [isEstimating, setIsEstimating] = useState(false);
  const [sources, setSources] = useState<{title: string, uri: string}[]>([]);
  
  // Interaction State
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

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

  const removeItem = (id: string) => {
    setItems(items.filter(i => i.id !== id));
  };

  const handleAiEstimate = async () => {
    if (!estCrop || !estSize || !estLocation) return;
    
    setIsEstimating(true);
    setSources([]);
    try {
      const result = await getCostEstimate(estCrop, estSize, estLocation);
      if (result.items.length > 0) {
        setItems(result.items);
        setSources(result.sources);
      }
    } catch (e) {
      console.error("AI Estimation failed", e);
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

  const onPieEnter = (_: any, index: number) => {
    setActiveIndex(index);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      
      {/* AI Estimator Section */}
      <div className="bg-gradient-to-br from-indigo-900 to-slate-900 rounded-2xl shadow-lg p-6 text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none" />
        
        <div className="flex items-center gap-2 mb-4 relative z-10">
          <Sparkles className="w-5 h-5 text-yellow-400" />
          <h2 className="text-lg font-bold">AI Precision Cost Estimator</h2>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 relative z-10">
          <input 
            type="text"
            placeholder="Crop (e.g., Cotton)"
            className="p-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder:text-white/50 focus:outline-none focus:ring-2 focus:ring-white/30"
            value={estCrop}
            onChange={e => setEstCrop(e.target.value)}
          />
          <input 
            type="number"
            placeholder="Acres"
            className="p-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder:text-white/50 focus:outline-none focus:ring-2 focus:ring-white/30"
            value={estSize}
            onChange={e => setEstSize(e.target.value)}
          />
          <input 
            type="text"
            placeholder="Location (e.g. Gujarat)"
            className="p-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder:text-white/50 focus:outline-none focus:ring-2 focus:ring-white/30"
            value={estLocation}
            onChange={e => setEstLocation(e.target.value)}
          />
          <button 
            onClick={handleAiEstimate}
            disabled={isEstimating || !estCrop || !estSize}
            className="bg-white text-indigo-900 font-bold p-3 rounded-xl hover:bg-indigo-50 transition-colors flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {isEstimating ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Auto-Calculate'}
          </button>
        </div>
        <p className="text-xs text-white/60 mt-3 relative z-10">
          *Fetches real-time seed, fertilizer, and labor prices for your specific region.
        </p>
      </div>

      {/* Calculator Body */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
          <h2 className="text-xl font-bold flex items-center gap-2 text-slate-800">
            <Calculator className="w-6 h-6 text-slate-600" />
            Cost Breakdown
          </h2>
          <div className="text-right">
            <p className="text-sm text-slate-500">Total Estimated Cost</p>
            <p className="text-3xl font-bold flex items-center text-slate-900">
              <IndianRupee className="w-6 h-6" />
              {total.toLocaleString('en-IN')}
            </p>
          </div>
        </div>

        <div className="p-6">
          <form onSubmit={addItem} className="flex flex-col md:flex-row gap-3 mb-8 bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
            <select 
              className="p-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-slate-500 outline-none min-w-[140px]"
              value={newItem.category}
              onChange={e => setNewItem({...newItem, category: e.target.value})}
            >
              <option>Seeds</option>
              <option>Fertilizer</option>
              <option>Pesticides</option>
              <option>Machinery</option>
              <option>Labor</option>
              <option>Irrigation</option>
              <option>Other</option>
            </select>
            <input 
              type="text"
              placeholder="Add Item Manually..."
              className="flex-1 p-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-slate-500 outline-none"
              value={newItem.name}
              onChange={e => setNewItem({...newItem, name: e.target.value})}
            />
            <input 
              type="number"
              placeholder="Amount (₹)"
              className="w-32 p-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-slate-500 outline-none"
              value={newItem.amount}
              onChange={e => setNewItem({...newItem, amount: e.target.value})}
            />
            <button 
              type="submit"
              className="bg-green-600 text-white p-3 rounded-lg hover:bg-green-700 transition-colors flex items-center justify-center w-full md:w-auto shadow-sm"
            >
              <Plus className="w-5 h-5" />
            </button>
          </form>

          <div className="space-y-3">
            {items.map(item => (
              <div key={item.id} className="flex items-center justify-between p-4 bg-white border border-slate-100 rounded-xl hover:border-slate-300 transition-colors group">
                <div className="flex items-center gap-4">
                  <span className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 font-bold text-xs uppercase">
                    {item.category.slice(0, 2)}
                  </span>
                  <div>
                    <h4 className="font-semibold text-slate-800">{item.name}</h4>
                    <p className="text-sm text-slate-500">{item.category}</p>
                  </div>
                </div>
                <div className="flex items-center gap-6">
                  <span className="font-bold text-slate-700">₹{item.amount.toLocaleString('en-IN')}</span>
                  <button 
                    onClick={() => removeItem(item.id)}
                    className="p-2 text-red-400 hover:bg-red-50 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
            
            {items.length === 0 && (
              <div className="text-center py-12 text-slate-400">
                <p>No items added yet. Use the AI Estimator above.</p>
              </div>
            )}
          </div>
          
          {/* Sources Footnote */}
          {sources.length > 0 && (
             <div className="mt-8 pt-4 border-t border-slate-100">
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Pricing Sources ({sources.length})</p>
                <div className="flex flex-wrap gap-2 max-h-40 overflow-y-auto scrollbar-hide">
                  {sources.map((source, idx) => (
                    <a 
                      key={idx}
                      href={source.uri}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-blue-600 hover:text-blue-800 text-xs transition-colors bg-blue-50 hover:bg-blue-100 px-2 py-1 rounded-md max-w-full"
                      title={source.title}
                    >
                       <ExternalLink className="w-3 h-3 shrink-0" />
                       <span className="truncate max-w-[250px]">{source.title}</span>
                    </a>
                  ))}
                </div>
             </div>
          )}
        </div>
      </div>

      {/* Analysis Section */}
      {items.length > 0 && (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
          <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
            <PieIcon className="w-5 h-5 text-blue-600" />
            Cost Analysis
          </h3>
          
          <div className="grid md:grid-cols-2 gap-8 items-center">
            {/* Chart */}
            <div className="h-[300px] w-full relative">
               <ResponsiveContainer width="100%" height="100%">
                 <PieChart>
                   <Pie
                     data={categoryData}
                     cx="50%"
                     cy="50%"
                     innerRadius={60}
                     outerRadius={100}
                     paddingAngle={5}
                     dataKey="value"
                     onMouseEnter={onPieEnter}
                     onMouseLeave={() => setActiveIndex(null)}
                   >
                     {categoryData.map((entry, index) => (
                       <Cell 
                          key={`cell-${index}`} 
                          fill={COLORS[index % COLORS.length]} 
                          fillOpacity={activeIndex === null || activeIndex === index ? 1 : 0.3}
                          stroke={activeIndex === index ? COLORS[index % COLORS.length] : 'none'}
                          strokeWidth={2}
                          className="transition-all duration-300 outline-none"
                       />
                     ))}
                   </Pie>
                   <Tooltip 
                      formatter={(value: number) => `₹${value.toLocaleString('en-IN')}`}
                      contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}}
                   />
                   <Legend verticalAlign="bottom" height={36}/>
                 </PieChart>
               </ResponsiveContainer>
               <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                 <div className="text-center">
                    <span className="text-xs text-slate-400 font-medium">TOTAL</span>
                    <p className="font-bold text-slate-800">₹{total.toLocaleString('en-IN', { notation: 'compact' })}</p>
                 </div>
               </div>
            </div>

            {/* Breakdown List */}
            <div className="space-y-4">
              <h4 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-2">Breakdown by Category</h4>
              {categoryData.map((category, index) => (
                <div 
                  key={category.name}
                  onMouseEnter={() => setActiveIndex(index)}
                  onMouseLeave={() => setActiveIndex(null)}
                  className={`flex items-center justify-between p-3 rounded-xl border transition-all duration-300 cursor-pointer ${
                    activeIndex === index 
                      ? 'bg-white border-blue-200 shadow-md transform scale-105 z-10' 
                      : 'bg-slate-50 border-slate-100 hover:bg-slate-100'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div 
                      className="w-3 h-3 rounded-full shadow-sm" 
                      style={{ backgroundColor: COLORS[index % COLORS.length] }} 
                    />
                    <span className={`font-medium transition-colors ${activeIndex === index ? 'text-blue-700' : 'text-slate-700'}`}>
                      {category.name}
                    </span>
                  </div>
                  <div className="flex items-center gap-4">
                     <span className="text-sm text-slate-400">
                        {((category.value / total) * 100).toFixed(1)}%
                     </span>
                     <span className={`font-bold transition-colors ${activeIndex === index ? 'text-blue-700' : 'text-slate-800'}`}>
                        ₹{category.value.toLocaleString('en-IN')}
                     </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CostCalculator;