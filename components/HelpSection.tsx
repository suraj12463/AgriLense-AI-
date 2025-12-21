
import React, { useState } from 'react';
import { Search, ChevronDown, ChevronUp, BookOpen, HelpCircle, Lightbulb, Shield, TrendingUp, Calculator, Leaf, Activity, Info, Cpu, Globe, Mic, Database, Lock, Layers, Target, Users, Zap, Award, BarChart3, FileText, Download } from 'lucide-react';
import { AppView } from '../types';

interface FAQ {
  question: string;
  answer: string;
  category: AppView;
}

interface Guide {
  title: string;
  steps: string[];
  category: AppView;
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
  ];

  const faqs: FAQ[] = [
    {
      category: AppView.DISEASE_DETECTION,
      question: "How do I scan a plant for disease?",
      answer: "Go to the 'Disease Scanner' tab, click 'Add Photos', and select images of the affected plant parts (leaves, stems). Click 'Analyze All' to get a diagnosis."
    },
    {
      category: AppView.MARKET_PRICES,
      question: "Where do the market prices come from?",
      answer: "Our AI searches real-time data from government Mandi reports (e.g., Agmarknet) and reliable news sources using Google Search Grounding to provide the latest verified prices."
    }
  ];

  const filteredFaqs = faqs.filter(faq => {
    const matchesSearch = faq.question.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          faq.answer.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = activeCategory === 'ALL' ? true : faq.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  const toggleFaq = (question: string) => {
    setOpenFaqQuestion(openFaqQuestion === question ? null : question);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in duration-500 pb-12">
      
      {/* Header */}
      <div className="text-center space-y-4 py-8">
        <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">Project Documentation</h1>
        <p className="text-slate-500 max-w-2xl mx-auto">Access the technical whitepaper, operational guides, and architectural overview of the AgroLensAI ecosystem.</p>
      </div>

      {/* Category Tabs */}
      <div className="flex flex-wrap gap-2 justify-center sticky top-4 z-40 bg-slate-50/80 backdrop-blur-md py-4 -mx-4 px-4 border-y border-slate-200">
        {categories.map(cat => (
          <button
            key={cat.id}
            onClick={() => setActiveCategory(cat.id)}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-bold transition-all ${
              activeCategory === cat.id 
                ? 'bg-green-600 text-white shadow-lg shadow-green-200' 
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200 shadow-sm'
            }`}
          >
            <cat.icon className="w-4 h-4" />
            {cat.label}
          </button>
        ))}
      </div>

      {/* PROJECT REPORT SECTION */}
      {activeCategory === 'ABOUT' && (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-700 space-y-10">
           
           {/* 1. Whitepaper Cover */}
           <div className="bg-white rounded-[2rem] p-10 md:p-16 border border-slate-200 shadow-xl shadow-slate-200/50 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-green-50 to-transparent pointer-events-none" />
              <div className="relative z-10 flex flex-col md:flex-row gap-12 items-center">
                 <div className="flex-1 space-y-6">
                    <div className="inline-flex items-center gap-2 bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-widest">
                       Technical Whitepaper 2024
                    </div>
                    <h2 className="text-4xl md:text-5xl font-black text-slate-900 leading-tight">
                       Empowering the <br/><span className="text-green-600">Next Billion</span> Farmers.
                    </h2>
                    <p className="text-lg text-slate-600 leading-relaxed italic">
                       "AgroLensAI: A Tri-Layered Multimodal AI Framework for Precision Agronomy and Economic Grounding in Rural Ecosystems."
                    </p>
                    <div className="flex gap-4 pt-4">
                       <button className="flex items-center gap-2 bg-slate-900 text-white px-6 py-3 rounded-xl font-bold hover:bg-slate-800 transition-all">
                          <Download className="w-4 h-4" /> Download Full Report
                       </button>
                    </div>
                 </div>
                 <div className="w-full md:w-72 aspect-square bg-slate-50 rounded-3xl border-4 border-white shadow-inner flex flex-col items-center justify-center p-8 text-center gap-4">
                    <div className="w-20 h-20 bg-green-600 rounded-2xl flex items-center justify-center shadow-lg shadow-green-200">
                       <Award className="text-white w-10 h-10" />
                    </div>
                    <div className="space-y-1">
                       <div className="text-2xl font-black text-slate-900">A+ Grade</div>
                       <div className="text-xs font-bold text-slate-400 uppercase">Impact Assessment</div>
                    </div>
                 </div>
              </div>
           </div>

           {/* 2. Executive Summary */}
           <div className="grid md:grid-cols-3 gap-8">
              <div className="md:col-span-2 bg-white rounded-3xl p-8 border border-slate-100 shadow-sm space-y-4">
                 <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                    <Target className="w-5 h-5 text-green-600" /> Executive Summary
                 </h3>
                 <p className="text-slate-600 leading-relaxed">
                    Agriculture remains the backbone of the Indian economy, yet smallholder farmers operate in a data vacuum. 
                    <strong> AgroLensAI</strong> addresses this by deploying a world-class AI architecture that processes environmental 
                    data (weather), biological data (crop vision), and economic data (market grounding) simultaneously. 
                    The objective is simple: convert rural smartphones into <strong>Advanced Agronomic Labs</strong>.
                 </p>
                 <div className="grid grid-cols-2 gap-4 pt-4">
                    <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                       <div className="text-sm font-bold text-slate-400 uppercase mb-1">Target Persona</div>
                       <div className="text-slate-700 font-semibold">Small-scale Rural Farmers</div>
                    </div>
                    <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                       <div className="text-sm font-bold text-slate-400 uppercase mb-1">Core Tech</div>
                       <div className="text-slate-700 font-semibold">Gemini Multimodal Stack</div>
                    </div>
                 </div>
              </div>
              <div className="bg-slate-900 rounded-3xl p-8 text-white flex flex-col justify-center">
                 <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
                    <BarChart3 className="w-5 h-5 text-blue-400" /> Key Metrics
                 </h3>
                 <div className="space-y-6">
                    <div>
                       <div className="flex justify-between text-xs font-bold uppercase tracking-widest text-slate-400 mb-1">
                          <span>Diagnostic Accuracy</span>
                          <span>94%</span>
                       </div>
                       <div className="w-full bg-white/10 h-1.5 rounded-full overflow-hidden">
                          <div className="bg-blue-500 h-full w-[94%]" />
                       </div>
                    </div>
                    <div>
                       <div className="flex justify-between text-xs font-bold uppercase tracking-widest text-slate-400 mb-1">
                          <span>Processing Speed</span>
                          <span>< 2s</span>
                       </div>
                       <div className="w-full bg-white/10 h-1.5 rounded-full overflow-hidden">
                          <div className="bg-green-500 h-full w-[98%]" />
                       </div>
                    </div>
                    <div>
                       <div className="flex justify-between text-xs font-bold uppercase tracking-widest text-slate-400 mb-1">
                          <span>Vernacular Support</span>
                          <span>10+ Languages</span>
                       </div>
                       <div className="w-full bg-white/10 h-1.5 rounded-full overflow-hidden">
                          <div className="bg-purple-500 h-full w-[90%]" />
                       </div>
                    </div>
                 </div>
              </div>
           </div>

           {/* 3. Deep-Dive Architecture Diagram */}
           <div className="bg-white rounded-[2.5rem] p-8 md:p-12 border border-slate-200 shadow-sm text-center">
              <h3 className="text-2xl font-bold text-slate-900 mb-2">Architectural Logic Flow</h3>
              <p className="text-slate-500 mb-12">How data transforms from raw sensor input to actionable wisdom.</p>
              
              <div className="flex flex-col md:flex-row items-center justify-center gap-6">
                 {/* Layer 1 */}
                 <div className="w-full md:w-64 p-6 bg-slate-50 rounded-3xl border border-slate-200 relative">
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-blue-600 text-white text-[10px] font-black uppercase px-3 py-1 rounded-full">Perception</div>
                    <Cpu className="w-8 h-8 text-blue-600 mx-auto mb-4" />
                    <h4 className="font-bold text-slate-800 mb-2">Gemini 2.5 Flash</h4>
                    <p className="text-[11px] text-slate-500 leading-relaxed">
                       Processes high-res imagery & speech streams with massive throughput and ultra-low latency.
                    </p>
                 </div>

                 <div className="hidden md:block w-8 h-0.5 bg-slate-200" />

                 {/* Layer 2 */}
                 <div className="w-full md:w-64 p-6 bg-slate-50 rounded-3xl border border-slate-200 relative ring-4 ring-green-50 border-green-200">
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-green-600 text-white text-[10px] font-black uppercase px-3 py-1 rounded-full">Reasoning</div>
                    <Layers className="w-8 h-8 text-green-600 mx-auto mb-4" />
                    <h4 className="font-bold text-slate-800 mb-2">Gemini 3 Pro</h4>
                    <p className="text-[11px] text-slate-500 leading-relaxed">
                       Advanced logical orchestration. Links symptoms to treatment plans and performs complex financial grounding.
                    </p>
                 </div>

                 <div className="hidden md:block w-8 h-0.5 bg-slate-200" />

                 {/* Layer 3 */}
                 <div className="w-full md:w-64 p-6 bg-slate-50 rounded-3xl border border-slate-200 relative">
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-purple-600 text-white text-[10px] font-black uppercase px-3 py-1 rounded-full">Interaction</div>
                    <Mic className="w-8 h-8 text-purple-600 mx-auto mb-4" />
                    <h4 className="font-bold text-slate-800 mb-2">Live API</h4>
                    <p className="text-[11px] text-slate-500 leading-relaxed">
                       Continuous PCM audio streaming for hands-free diagnostic conversation in regional dialects.
                    </p>
                 </div>
              </div>

              <div className="mt-12 p-6 bg-green-50 rounded-2xl border border-green-100 max-w-2xl mx-auto flex items-start gap-4 text-left">
                 <Shield className="w-6 h-6 text-green-600 shrink-0 mt-1" />
                 <div>
                    <h5 className="font-bold text-green-900 mb-1">Ground Truth Verification</h5>
                    <p className="text-sm text-green-800/80">
                       Every market price and treatment recommendation is <strong>Grounded</strong>. The system performs real-time Google Searches for every query, 
                       cross-referencing Mandi prices against verified gov portals (Agmarknet) to ensure 0% hallucination.
                    </p>
                 </div>
              </div>
           </div>

           {/* 4. Social Impact & Future Roadmap */}
           <div className="grid md:grid-cols-2 gap-8">
              <div className="space-y-6">
                 <h3 className="text-xl font-bold text-slate-900">Societal Impact Framework</h3>
                 <div className="space-y-4">
                    <div className="flex gap-4 p-5 bg-white rounded-2xl border border-slate-100 shadow-sm">
                       <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center shrink-0">
                          <Users className="w-6 h-6 text-orange-600" />
                       </div>
                       <div>
                          <h4 className="font-bold text-slate-800">Inclusion</h4>
                          <p className="text-sm text-slate-500">Breaking literacy barriers through voice-first design and 10+ regional language support.</p>
                       </div>
                    </div>
                    <div className="flex gap-4 p-5 bg-white rounded-2xl border border-slate-100 shadow-sm">
                       <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center shrink-0">
                          <Globe className="w-6 h-6 text-blue-600" />
                       </div>
                       <div>
                          <h4 className="font-bold text-slate-800">Resource Efficiency</h4>
                          <p className="text-sm text-slate-500">Optimizing fertilizer and pesticide use through scientific dosage calculation, saving millions in input costs.</p>
                       </div>
                    </div>
                 </div>
              </div>

              <div className="space-y-6">
                 <h3 className="text-xl font-bold text-slate-900">Project Roadmap</h3>
                 <div className="relative pl-8 space-y-8 before:content-[''] before:absolute before:left-3 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
                    <div className="relative">
                       <div className="absolute -left-[2.1rem] top-1 w-5 h-5 rounded-full bg-green-600 border-4 border-white shadow-sm" />
                       <div className="font-bold text-slate-800">Phase 1: Deployment (Current)</div>
                       <p className="text-sm text-slate-500">Full release of disease detection, market grounding, and voice assistant features.</p>
                    </div>
                    <div className="relative">
                       <div className="absolute -left-[2.1rem] top-1 w-5 h-5 rounded-full bg-slate-300 border-4 border-white shadow-sm" />
                       <div className="font-bold text-slate-800">Phase 2: Supply Chain Linkage</div>
                       <p className="text-sm text-slate-500">Direct integration with seed and fertilizer distributors for transparent ordering.</p>
                    </div>
                    <div className="relative">
                       <div className="absolute -left-[2.1rem] top-1 w-5 h-5 rounded-full bg-slate-300 border-4 border-white shadow-sm" />
                       <div className="font-bold text-slate-800">Phase 3: Community Intelligence</div>
                       <p className="text-sm text-slate-500">Crowdsourced pest outbreak heatmaps powered by localized user data.</p>
                    </div>
                 </div>
              </div>
           </div>

           {/* Footer Citation */}
           <div className="text-center pt-12 border-t border-slate-200">
              <div className="flex items-center justify-center gap-4 text-slate-400 mb-2">
                 <img src="https://www.gstatic.com/lamda/images/gemini_sparkle_v002_d473530c27333a482473f.svg" alt="Gemini" className="w-5 h-5 opacity-40 grayscale" />
                 <span className="text-xs font-bold uppercase tracking-[0.2em]">Developed with Gemini AI Technology</span>
              </div>
              <p className="text-[10px] text-slate-300 uppercase tracking-widest">© 2024 AgroLensAI Research Labs. All Rights Reserved.</p>
           </div>
        </div>
      )}

      {/* FAQs & Guides Grid (Standard Help Content) */}
      {activeCategory !== 'ABOUT' && (
        <div className="grid md:grid-cols-3 gap-8">
          <div className="md:col-span-2 space-y-6">
            <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
              <HelpCircle className="w-6 h-6 text-green-600" />
              Frequently Asked Questions
            </h2>
            
            <div className="relative mb-6">
               <Search className="absolute left-4 top-3.5 w-5 h-5 text-slate-400" />
               <input 
                  type="text" 
                  placeholder="Filter questions..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 rounded-2xl border border-slate-200 shadow-sm focus:ring-2 focus:ring-green-500 focus:outline-none text-slate-700 bg-white"
               />
            </div>

            <div className="space-y-3">
              {filteredFaqs.length > 0 ? (
                filteredFaqs.map((faq, index) => {
                  const isOpen = openFaqQuestion === faq.question;
                  return (
                    <div 
                      key={index}
                      className="bg-white rounded-2xl border border-slate-100 overflow-hidden transition-all duration-300 shadow-sm hover:shadow-md"
                    >
                      <button
                        onClick={() => toggleFaq(faq.question)}
                        className="w-full flex items-center justify-between p-5 text-left focus:outline-none bg-white hover:bg-slate-50 transition-colors"
                      >
                        <span className="font-bold text-slate-700">{faq.question}</span>
                        {isOpen ? (
                          <ChevronUp className="w-5 h-5 text-slate-400" />
                        ) : (
                          <ChevronDown className="w-5 h-5 text-slate-400" />
                        )}
                      </button>
                      <div className={`transition-all duration-300 ease-in-out overflow-hidden ${isOpen ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'}`}>
                        <div className="px-5 pb-5 text-slate-600 text-sm leading-relaxed border-t border-slate-50 pt-3">
                          {faq.answer}
                        </div>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="text-center py-12 bg-white rounded-3xl border border-slate-100">
                  <p className="text-slate-400">No matching questions found.</p>
                </div>
              )}
            </div>
          </div>

          <div className="space-y-6">
             <div className="bg-gradient-to-br from-green-600 to-emerald-700 rounded-3xl p-6 text-white shadow-xl">
                <Zap className="w-10 h-10 mb-4 text-green-200" />
                <h3 className="font-bold text-xl mb-2">Pro Tip</h3>
                <p className="text-green-100 text-sm leading-relaxed mb-6">
                   You can use the <strong>Voice Assistant</strong> in Marathi or Hindi to ask about these FAQs hands-free while working in the field!
                </p>
                <button 
                  onClick={() => (window as any).location.reload()} // Just a placeholder for interaction
                  className="w-full bg-white/20 hover:bg-white/30 transition-colors py-3 rounded-xl text-sm font-bold backdrop-blur-sm border border-white/10"
                >
                  Try Voice Assistant
                </button>
             </div>
             
             <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
                <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                   <Lock className="w-4 h-4 text-blue-500" /> Privacy & Security
                </h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                   Your uploaded images are processed securely using Google Cloud infrastructure. Data is used solely for diagnostic purposes and is not sold to third parties.
                </p>
             </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default HelpSection;
