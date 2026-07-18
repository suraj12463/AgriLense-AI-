import React, { useState } from 'react';
import { Search, ChevronDown, ChevronUp, BookOpen, HelpCircle, Leaf, Activity, TrendingUp, Calculator, FileText, Download, Award, Target, BarChart3, Cpu, Layers, Mic, Shield, Users, Globe, Zap, Lock, WifiOff } from 'lucide-react';
import { AppView } from '../types';

interface FAQ {
  question: string;
  answer: string;
  category: string;
}

const HelpSection: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('ABOUT');
  const [openFaqQuestion, setOpenFaqQuestion] = useState<string | null>(null);

  const categories = [
    { id: 'ABOUT', label: 'Project Report', icon: FileText },
    { id: 'ALL', label: 'Help Guide', icon: BookOpen },
    { id: AppView.DISEASE_DETECTION, label: 'Disease Scanner', icon: Leaf },
    { id: AppView.YIELD_FORECAST, label: 'Yield & Plan', icon: Activity },
    { id: AppView.MARKET_PRICES, label: 'Market Prices', icon: TrendingUp },
    { id: AppView.COST_CALCULATOR, label: 'Costs', icon: Calculator },
    { id: 'VOICE', label: 'Voice Assistant', icon: Mic },
    { id: 'OFFLINE', label: 'Offline Mode', icon: WifiOff }
  ];

  const faqs: FAQ[] = [
    // Disease Detection
    {
      category: AppView.DISEASE_DETECTION,
      question: "How do I scan a plant for disease?",
      answer: "Go to the 'Disease Scanner' tab, click 'Add Photos', and select images of the affected plant parts. Click 'Analyze All' to get a diagnosis."
    },
    {
      category: AppView.DISEASE_DETECTION,
      question: "What happens if I lose internet connection while scanning?",
      answer: "The app automatically switches to Offline Mode. You can select visual symptoms (like spots, yellowing, or wilting) from a grid, and our offline heuristic database will provide a reliable preliminary diagnosis and treatment plan without needing an internet connection."
    },
    // Market Prices
    {
      category: AppView.MARKET_PRICES,
      question: "Where do the market prices come from?",
      answer: "Our AI searches real-time data from government Mandi reports, local agricultural boards, and reliable news sources using Google Search Grounding to ensure you get the most accurate and localized pricing."
    },
    {
      category: AppView.MARKET_PRICES,
      question: "Can I predict future market trends?",
      answer: "Yes! By entering your crop and location, the AI analyzes historical data and current market conditions to provide a 6-month price trend forecast, helping you decide the best time to sell."
    },
    // Cost Calculator
    {
      category: AppView.COST_CALCULATOR,
      question: "How accurate is the cost calculator?",
      answer: "The AI acts as a localized agronomist, fetching precise regional data for seeds, fertilizers, labor, and machinery. It uses standard local units to ensure the estimated breakdown is highly accurate for your specific area."
    },
    {
      category: AppView.COST_CALCULATOR,
      question: "Can I manually adjust the estimated costs?",
      answer: "Absolutely. Once the AI generates a baseline cost estimate, you can manually edit any category's amount in the breakdown list to reflect your actual expenses."
    },
    // Yield Forecast
    {
      category: AppView.YIELD_FORECAST,
      question: "How does the yield forecaster work?",
      answer: "It combines your crop details, field size, and soil type with real-time weather data and agronomic best practices to predict your total harvest volume and provide a customized crop management schedule."
    },
    // Voice Assistant
    {
      category: 'VOICE',
      question: "How do I use the Voice Assistant?",
      answer: "Tap the floating microphone icon in the bottom right corner of the screen. You can ask questions like 'What is the current price of wheat in Punjab?' or 'How do I treat leaf rust?' and the AI will respond vocally."
    },
    {
      category: 'VOICE',
      question: "What languages does the Voice Assistant support?",
      answer: "The Voice Assistant is powered by Gemini's advanced multimodal capabilities and can understand and respond in multiple languages. Just speak naturally in your preferred language."
    },
    // Offline Mode
    {
      category: 'OFFLINE',
      question: "Which features work offline?",
      answer: "The Disease Scanner has a robust offline mode using a built-in heuristic database. You can also view your previously cached disease scan results. Other features requiring real-time data (like live market prices) require an internet connection."
    },
    {
      category: 'OFFLINE',
      question: "How do I know if I'm offline?",
      answer: "A yellow 'Offline' banner will appear at the top of the screen, and offline-supported features will show specific offline indicators. The app will seamlessly sync and upgrade to AI-powered results once your connection is restored."
    }
  ];

  const filteredFaqs = faqs.filter(faq => {
    const searchLower = searchQuery.toLowerCase();
    const matchesSearch = faq.question.toLowerCase().includes(searchLower) || faq.answer.toLowerCase().includes(searchLower);
    const matchesCategory = activeCategory === 'ALL' || faq.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in duration-500 pb-12">
      <div className="text-center space-y-4 py-8">
        <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">Project Documentation</h1>
        <p className="text-slate-500 max-w-2xl mx-auto">Access the technical whitepaper and operational guides.</p>
      </div>

      <div className="flex flex-wrap gap-2 justify-center sticky top-4 z-40 bg-slate-50/80 backdrop-blur-md py-4 border-y border-slate-200 px-4">
        {categories.map(cat => (
          <button
            key={cat.id}
            onClick={() => setActiveCategory(cat.id)}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-bold transition-all ${
              activeCategory === cat.id ? 'bg-green-600 text-white shadow-lg' : 'bg-white text-slate-600 border border-slate-200'
            }`}
          >
            <cat.icon className="w-4 h-4" />
            {cat.label}
          </button>
        ))}
      </div>

      {activeCategory === 'ABOUT' && (
        <div className="space-y-10">
           <div className="bg-white rounded-[2rem] p-10 md:p-16 border border-slate-200 shadow-xl relative overflow-hidden">
              <div className="relative z-10 flex flex-col md:flex-row gap-12 items-center">
                 <div className="flex-1 space-y-6">
                    <h2 className="text-4xl md:text-5xl font-black text-slate-900 leading-tight">Empowering the <span className="text-green-600">Next Billion</span> Farmers.</h2>
                    <p className="text-lg text-slate-600 italic">"A Tri-Layered Multimodal AI Framework for Precision Agronomy."</p>
                    <button className="flex items-center gap-2 bg-slate-900 text-white px-6 py-3 rounded-xl font-bold">
                       <Download className="w-4 h-4" /> Download Full Report
                    </button>
                 </div>
                 <div className="w-full md:w-72 aspect-square bg-slate-50 rounded-3xl flex flex-col items-center justify-center text-center gap-4">
                    <Award className="text-green-600 w-12 h-12" />
                    <div className="text-2xl font-black text-slate-900">A+ Impact</div>
                 </div>
              </div>
           </div>
        </div>
      )}

      {activeCategory !== 'ABOUT' && (
        <div className="grid md:grid-cols-3 gap-8">
          <div className="md:col-span-1">
             {/* Search Bar */}
             <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm sticky top-24">
               <h3 className="font-bold text-slate-800 mb-3">Search FAQs</h3>
               <div className="relative">
                 <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                 <input 
                   type="text" 
                   placeholder="Search questions or answers..." 
                   value={searchQuery}
                   onChange={(e) => setSearchQuery(e.target.value)}
                   className="w-full pl-9 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500 transition-all"
                 />
               </div>
               {searchQuery && (
                 <p className="text-xs text-slate-500 mt-3">
                   Found {filteredFaqs.length} result{filteredFaqs.length !== 1 ? 's' : ''}
                 </p>
               )}
             </div>
          </div>
          <div className="md:col-span-2 space-y-6">
            <h2 className="text-xl font-bold flex items-center gap-2"><HelpCircle className="w-6 h-6 text-green-600" />Frequently Asked Questions</h2>
            <div className="space-y-3">
              {filteredFaqs.length > 0 ? filteredFaqs.map((faq, index) => (
                <div key={index} className="bg-white rounded-2xl border border-slate-100 overflow-hidden shadow-sm transition-all duration-200 hover:shadow-md">
                  <button onClick={() => setOpenFaqQuestion(openFaqQuestion === faq.question ? null : faq.question)} className="w-full flex items-center justify-between p-5 text-left hover:bg-slate-50 transition-colors">
                    <span className="font-bold text-slate-700 pr-4">{faq.question}</span>
                    {openFaqQuestion === faq.question ? <ChevronUp className="shrink-0 text-green-600" /> : <ChevronDown className="shrink-0 text-slate-400" />}
                  </button>
                  {openFaqQuestion === faq.question && <div className="px-5 pb-5 text-slate-600 text-sm border-t border-slate-100 pt-4 leading-relaxed">{faq.answer}</div>}
                </div>
              )) : (
                <div className="text-center py-16 bg-white rounded-2xl border border-slate-100 shadow-sm">
                   <Search className="w-10 h-10 text-slate-300 mx-auto mb-4" />
                   <p className="text-slate-600 font-bold text-lg">No FAQs found</p>
                   <p className="text-slate-500 text-sm mt-1">We couldn't find anything matching "{searchQuery}"</p>
                   <button onClick={() => setSearchQuery('')} className="text-green-600 text-sm font-bold mt-4 hover:underline">Clear Search</button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default HelpSection;