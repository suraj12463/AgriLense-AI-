import React, { useState } from 'react';
import { Search, ChevronDown, ChevronUp, BookOpen, HelpCircle, Lightbulb, Shield, TrendingUp, Calculator, Leaf, Activity, Info, Cpu, Globe, Mic, Database, Lock, Layers, Target, Users, Zap } from 'lucide-react';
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
  const [activeCategory, setActiveCategory] = useState<string>('ALL');
  const [openFaqQuestion, setOpenFaqQuestion] = useState<string | null>(null);

  const categories = [
    { id: 'ALL', label: 'All Topics', icon: BookOpen },
    { id: 'ABOUT', label: 'Project Report', icon: Info },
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
      category: AppView.DISEASE_DETECTION,
      question: "Can I upload multiple photos?",
      answer: "Yes! You can upload multiple photos of different plants or different angles of the same plant. The app will analyze them in batch."
    },
    {
      category: AppView.DISEASE_DETECTION,
      question: "Is the voice description mandatory?",
      answer: "No, it's optional. However, describing symptoms (e.g., 'leaves turning yellow') helps the AI provide a more accurate diagnosis."
    },
    {
      category: AppView.YIELD_FORECAST,
      question: "How accurate is the weather forecast?",
      answer: "We use real-time data from global weather services combined with local adjustments. Alerts for frost or storms are generated based on specific agricultural thresholds."
    },
    {
      category: AppView.YIELD_FORECAST,
      question: "What does 'Loamy' or 'Clay' soil mean?",
      answer: "Clay soil is heavy and holds water well but drains slowly. Loamy soil is a balanced mix ideal for most crops. Sandy soil drains very quickly and doesn't hold nutrients well."
    },
    {
      category: AppView.MARKET_PRICES,
      question: "Where do the market prices come from?",
      answer: "Our AI searches real-time data from government Mandi reports (e.g., Agmarknet) and reliable news sources to provide the latest prices."
    },
    {
      category: AppView.MARKET_PRICES,
      question: "Why do prices vary from the prediction?",
      answer: "Predictions are estimates based on trends. Sudden events like transport strikes or flash floods can affect local prices instantly."
    },
    {
      category: AppView.COST_CALCULATOR,
      question: "How does the AI Auto-Estimate work?",
      answer: "When you enter your crop and location, the AI searches for current seed, fertilizer, and labor rates in your specific region to build a cost breakdown."
    }
  ];

  const guides: Guide[] = [
    {
      category: AppView.DISEASE_DETECTION,
      title: "Best Practices for Disease Detection",
      steps: [
        "Ensure good lighting when taking the photo.",
        "Focus on the specific symptom (spots, wilting).",
        "Avoid blurry images for higher accuracy.",
        "Use the voice note feature to mention how long the plant has been sick."
      ]
    },
    {
      category: AppView.YIELD_FORECAST,
      title: "Maximizing Your Yield Forecast",
      steps: [
        "Enter the exact land size in acres.",
        "Select the correct soil type (ask a local expert if unsure).",
        "Check the 'Weather Alerts' daily for irrigation timing.",
        "Follow the AI-generated irrigation plan strictly."
      ]
    }
  ];

  const filteredFaqs = faqs.filter(faq => {
    const matchesSearch = faq.question.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          faq.answer.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = activeCategory === 'ALL' || activeCategory === 'ABOUT' ? true : faq.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  const filteredGuides = guides.filter(guide => {
    const matchesCategory = activeCategory === 'ALL' || activeCategory === 'ABOUT' ? true : guide.category === activeCategory;
    return matchesCategory;
  });

  const toggleFaq = (question: string) => {
    setOpenFaqQuestion(openFaqQuestion === question ? null : question);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in duration-500 pb-12">
      
      {/* Header & Search */}
      <div className="text-center space-y-4 py-8">
        <h1 className="text-3xl font-bold text-slate-800">Knowledge Base & Report</h1>
        <p className="text-slate-500">Access guides, FAQs, and detailed project documentation.</p>
        <div className="relative max-w-lg mx-auto">
          <Search className="absolute left-4 top-3.5 w-5 h-5 text-slate-400" />
          <input 
            type="text" 
            placeholder="Search documentation..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-4 py-3 rounded-full border border-slate-200 shadow-sm focus:ring-2 focus:ring-green-500 focus:outline-none text-slate-700"
          />
        </div>
      </div>

      {/* Category Tabs */}
      <div className="flex flex-wrap gap-2 justify-center">
        {categories.map(cat => (
          <button
            key={cat.id}
            onClick={() => setActiveCategory(cat.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all ${
              activeCategory === cat.id 
                ? 'bg-slate-800 text-white shadow-md' 
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            <cat.icon className="w-4 h-4" />
            {cat.label}
          </button>
        ))}
      </div>

      {/* PROJECT REPORT / ABOUT SECTION */}
      {activeCategory === 'ABOUT' && (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 space-y-8">
           
           {/* 1. Executive Summary */}
           <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm">
              <div className="flex items-center gap-3 mb-6">
                <div className="bg-green-100 p-2.5 rounded-xl">
                  <Target className="w-6 h-6 text-green-600" />
                </div>
                <div>
                   <h2 className="text-2xl font-bold text-slate-800">AgroLensAI: Project Report</h2>
                   <p className="text-sm text-slate-500">Comprehensive Whitepaper & Technical Analysis</p>
                </div>
              </div>
              
              <div className="prose prose-slate max-w-none">
                <p className="text-lg leading-relaxed text-slate-700">
                  AgroLensAI is a world-class, <strong>AI-powered precision agriculture ecosystem</strong> designed to bridge the digital divide in Indian farming. 
                  By integrating multimodal perception, complex reasoning, and real-time grounding, it solves the critical "Information Asymmetry" problem—giving 
                  smallholder farmers access to the same level of agronomic intelligence as large industrial farms.
                </p>
              </div>
           </div>

           {/* 2. The Problem Statement */}
           <div className="grid md:grid-cols-2 gap-6">
              <div className="bg-red-50 p-6 rounded-2xl border border-red-100">
                <h3 className="font-bold text-red-900 mb-3 flex items-center gap-2">
                   <Users className="w-5 h-5" /> The Problem
                </h3>
                <ul className="space-y-2 text-sm text-red-800/80">
                   <li>• <strong>Late Diagnosis:</strong> Farmers often identify diseases when it's too late to save the crop.</li>
                   <li>• <strong>Price Opacity:</strong> Lack of real-time mandi prices leads to selling at loss.</li>
                   <li>• <strong>Scientific Gap:</strong> Input costs (fertilizers) are estimated by guesswork, not data.</li>
                   <li>• <strong>Language Barrier:</strong> Most digital tools are in English, excluding rural users.</li>
                </ul>
              </div>
              <div className="bg-green-50 p-6 rounded-2xl border border-green-100">
                <h3 className="font-bold text-green-900 mb-3 flex items-center gap-2">
                   <Zap className="w-5 h-5" /> The AgroLens Solution
                </h3>
                <ul className="space-y-2 text-sm text-green-800/80">
                   <li>• <strong>Instant Vision AI:</strong> Diagnosis in seconds using Gemini 2.5 Flash.</li>
                   <li>• <strong>Ground Truth Data:</strong> Real-time pricing via Google Search Grounding.</li>
                   <li>• <strong>Precision Planning:</strong> AI-driven cost and yield forecasts.</li>
                   <li>• <strong>Vernacular Voice:</strong> Hands-free interaction in local dialects.</li>
                </ul>
              </div>
           </div>

           {/* 3. Technical Architecture (The Core) */}
           <div className="bg-slate-900 text-white rounded-3xl p-8 shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl -mr-32 -mt-32 pointer-events-none" />
              
              <h3 className="text-xl font-bold mb-8 flex items-center gap-2 relative z-10">
                 <Layers className="w-6 h-6 text-blue-400" />
                 Technical Architecture & Model Stack
              </h3>

              <div className="grid md:grid-cols-3 gap-6 relative z-10">
                 {/* Module 1 */}
                 <div className="bg-white/10 backdrop-blur-md p-5 rounded-2xl border border-white/10">
                    <div className="text-xs font-bold text-blue-300 uppercase tracking-wider mb-2">Perception Layer</div>
                    <div className="text-lg font-bold mb-1">Gemini 2.5 Flash</div>
                    <div className="h-0.5 w-12 bg-blue-500 mb-3" />
                    <p className="text-sm text-slate-300 leading-relaxed mb-4">
                       Chosen for its <strong>low latency</strong> and native multimodal capabilities. It powers the <em>Disease Scanner</em>, processing high-res images and audio context simultaneously.
                    </p>
                    <div className="flex flex-wrap gap-2">
                       <span className="px-2 py-1 bg-black/20 rounded text-xs text-blue-200">Computer Vision</span>
                       <span className="px-2 py-1 bg-black/20 rounded text-xs text-blue-200">Audio Transcription</span>
                    </div>
                 </div>

                 {/* Module 2 */}
                 <div className="bg-white/10 backdrop-blur-md p-5 rounded-2xl border border-white/10">
                    <div className="text-xs font-bold text-purple-300 uppercase tracking-wider mb-2">Reasoning Layer</div>
                    <div className="text-lg font-bold mb-1">Gemini 3 Pro</div>
                    <div className="h-0.5 w-12 bg-purple-500 mb-3" />
                    <p className="text-sm text-slate-300 leading-relaxed mb-4">
                       Selected for complex reasoning tasks. It powers <em>Market Prediction</em> and <em>Cost Calculation</em>, utilizing <strong>Google Search Grounding</strong> to validate data against live web sources.
                    </p>
                    <div className="flex flex-wrap gap-2">
                       <span className="px-2 py-1 bg-black/20 rounded text-xs text-purple-200">Search Grounding</span>
                       <span className="px-2 py-1 bg-black/20 rounded text-xs text-purple-200">Financial Modeling</span>
                    </div>
                 </div>

                 {/* Module 3 */}
                 <div className="bg-white/10 backdrop-blur-md p-5 rounded-2xl border border-white/10">
                    <div className="text-xs font-bold text-red-300 uppercase tracking-wider mb-2">Interaction Layer</div>
                    <div className="text-lg font-bold mb-1">Gemini Live API</div>
                    <div className="h-0.5 w-12 bg-red-500 mb-3" />
                    <p className="text-sm text-slate-300 leading-relaxed mb-4">
                       Enables real-time, bi-directional speech. It detects Indian languages (Hindi, Marathi, etc.) automatically, serving as a hands-free <em>Virtual Agronomist</em>.
                    </p>
                    <div className="flex flex-wrap gap-2">
                       <span className="px-2 py-1 bg-black/20 rounded text-xs text-red-200">WebSockets</span>
                       <span className="px-2 py-1 bg-black/20 rounded text-xs text-red-200">PCM Streaming</span>
                    </div>
                 </div>
              </div>
           </div>

           {/* 4. Detailed Feature Breakdown */}
           <div className="space-y-6">
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                 <h4 className="font-bold text-slate-800 text-lg mb-4 flex items-center gap-2">
                    <Leaf className="w-5 h-5 text-green-600" />
                    Module 1: Multimodal Disease Detection
                 </h4>
                 <p className="text-slate-600 text-sm leading-relaxed mb-4">
                    Unlike traditional classifiers that only look at pixels, AgroLens accepts <strong>Image + Voice Context</strong>. 
                    If a farmer uploads a photo and says "It rained yesterday," Gemini uses that meteorological context to differentiate between fungal infection (humidity-linked) and nutrient deficiency.
                    The batch processing capability allows farmers to scan an entire field section in one go.
                 </p>
              </div>

              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                 <h4 className="font-bold text-slate-800 text-lg mb-4 flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-blue-600" />
                    Module 2: Search-Grounded Economics
                 </h4>
                 <p className="text-slate-600 text-sm leading-relaxed mb-4">
                    Static AI models hallucinate prices. AgroLens uses <strong>Dynamic Grounding</strong>. When a user asks for "Wheat prices in Punjab," the system:
                 </p>
                 <ol className="list-decimal pl-5 space-y-2 text-sm text-slate-600">
                    <li>Queries live government databases (e.g., Agmarknet).</li>
                    <li>Cross-references with recent news reports on export bans or subsidies.</li>
                    <li>Synthesizes a forecast with citation links, ensuring 100% transparency.</li>
                 </ol>
              </div>
           </div>

           {/* 5. Societal Impact */}
           <div className="bg-gradient-to-r from-slate-100 to-white p-8 rounded-3xl border border-slate-200">
              <h3 className="font-bold text-slate-800 text-xl mb-6 text-center">Expected Impact on Indian Agriculture</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                 <div className="p-4 bg-white rounded-xl shadow-sm">
                    <div className="text-3xl font-bold text-green-600 mb-1">20%</div>
                    <div className="text-xs font-semibold text-slate-500 uppercase">Yield Increase</div>
                 </div>
                 <div className="p-4 bg-white rounded-xl shadow-sm">
                    <div className="text-3xl font-bold text-blue-600 mb-1">15%</div>
                    <div className="text-xs font-semibold text-slate-500 uppercase">Cost Reduction</div>
                 </div>
                 <div className="p-4 bg-white rounded-xl shadow-sm">
                    <div className="text-3xl font-bold text-purple-600 mb-1">100%</div>
                    <div className="text-xs font-semibold text-slate-500 uppercase">Data Transparency</div>
                 </div>
                 <div className="p-4 bg-white rounded-xl shadow-sm">
                    <div className="text-3xl font-bold text-orange-600 mb-1">10+</div>
                    <div className="text-xs font-semibold text-slate-500 uppercase">Languages</div>
                 </div>
              </div>
           </div>

           {/* Footer */}
           <div className="text-center pt-8 border-t border-slate-200">
              <p className="text-sm text-slate-400">AgroLensAI Project • Powered by Google Gemini</p>
           </div>
        </div>
      )}

      {/* FAQs & Guides Grid (Hidden when About is active) */}
      {activeCategory !== 'ABOUT' && (
        <div className="grid md:grid-cols-3 gap-8">
          <div className="md:col-span-2 space-y-6">
            <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
              <HelpCircle className="w-6 h-6 text-green-600" />
              Frequently Asked Questions
            </h2>
            
            <div className="space-y-3">
              {filteredFaqs.length > 0 ? (
                filteredFaqs.map((faq, index) => {
                  const isOpen = openFaqQuestion === faq.question;
                  return (
                    <div 
                      key={index}
                      className="bg-white rounded-xl border border-slate-100 overflow-hidden transition-all duration-300 shadow-sm hover:shadow-md"
                    >
                      <button
                        onClick={() => toggleFaq(faq.question)}
                        className="w-full flex items-center justify-between p-4 text-left focus:outline-none bg-white hover:bg-slate-50 transition-colors"
                        aria-expanded={isOpen}
                      >
                        <span className="font-semibold text-slate-700">{faq.question}</span>
                        {isOpen ? (
                          <ChevronUp className="w-5 h-5 text-slate-400" />
                        ) : (
                          <ChevronDown className="w-5 h-5 text-slate-400" />
                        )}
                      </button>
                      <div 
                        className={`transition-all duration-300 ease-in-out overflow-hidden ${
                          isOpen ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
                        }`}
                      >
                        <div className="px-4 pb-4 text-slate-600 text-sm leading-relaxed border-t border-slate-50 pt-3">
                          {faq.answer}
                        </div>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="text-center py-8 text-slate-400 bg-white rounded-xl border border-slate-100">
                  <p>No questions found matching "{searchQuery}"</p>
                </div>
              )}
            </div>
          </div>

          <div className="space-y-6">
             <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
              <Lightbulb className="w-6 h-6 text-yellow-500" />
              Quick Guides
            </h2>

            {filteredGuides.length > 0 ? (
              filteredGuides.map((guide, idx) => (
                <div key={idx} className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm relative overflow-hidden transition-all hover:shadow-md group">
                  <div className="absolute top-0 right-0 w-16 h-16 bg-yellow-50 rounded-bl-full -mr-8 -mt-8 z-0 group-hover:scale-110 transition-transform" />
                  <h3 className="font-bold text-slate-800 mb-3 relative z-10">{guide.title}</h3>
                  <ul className="space-y-3 relative z-10">
                    {guide.steps.map((step, sIdx) => (
                      <li key={sIdx} className="flex items-start gap-3 text-sm text-slate-600">
                        <span className="flex-shrink-0 w-5 h-5 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center text-xs font-bold group-hover:bg-yellow-100 group-hover:text-yellow-700 transition-colors">
                          {sIdx + 1}
                        </span>
                        {step}
                      </li>
                    ))}
                  </ul>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-slate-400">
                 <Shield className="w-8 h-8 mx-auto mb-2 opacity-50" />
                 <p className="text-sm">Select a category to see specific guides.</p>
              </div>
            )}
            
            <div className="bg-gradient-to-br from-green-600 to-emerald-700 rounded-2xl p-6 text-white text-center shadow-lg transform transition-transform hover:-translate-y-1">
               <h3 className="font-bold text-lg mb-2">Still need help?</h3>
               <p className="text-sm text-green-100 mb-4">Use our AI Voice Assistant to ask questions in your local language.</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default HelpSection;