import React, { useState } from 'react';
import { 
  Search, 
  ChevronDown, 
  ChevronUp, 
  BookOpen, 
  HelpCircle, 
  Leaf, 
  Activity, 
  TrendingUp, 
  Calculator, 
  FileText, 
  Download, 
  Award, 
  Sparkles, 
  MessageSquare, 
  Send, 
  Loader2, 
  ExternalLink,
  Mic, 
  WifiOff, 
  Compass, 
  Radio,
  ArrowRight
} from 'lucide-react';
import { AppView } from '../types';
import { askSemanticFaq, FaqQueryResult } from '../services/geminiService';
import { useLanguage } from '../contexts/LanguageContext';

interface FAQ {
  question: string;
  answer: string;
  category: string;
}

interface HelpSectionProps {
  onNavigate?: (view: AppView) => void;
}

const HelpSection: React.FC<HelpSectionProps> = ({ onNavigate }) => {
  const { language, t } = useLanguage();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('ALL');
  const [openFaqQuestion, setOpenFaqQuestion] = useState<string | null>(null);

  // Live Semantic AI QA state
  const [customQuestion, setCustomQuestion] = useState('');
  const [isAskingAi, setIsAskingAi] = useState(false);
  const [aiAnswer, setAiAnswer] = useState<FaqQueryResult | null>(null);

  const categories = [
    { id: 'ALL', label: 'All FAQs', icon: BookOpen },
    { id: AppView.DISEASE_DETECTION, label: 'Disease Scanner', icon: Leaf },
    { id: AppView.SOIL_ANALYSIS, label: 'Soil Analysis', icon: Compass },
    { id: AppView.YIELD_FORECAST, label: 'Yield & Plan', icon: Activity },
    { id: AppView.MARKET_PRICES, label: 'Market Prices', icon: TrendingUp },
    { id: AppView.COST_CALCULATOR, label: 'Costs', icon: Calculator },
    { id: 'VOICE', label: 'Voice Assistant', icon: Mic },
    { id: 'OFFLINE', label: 'Offline Mode', icon: WifiOff }
  ];

  const faqs: FAQ[] = [
    {
      category: AppView.DISEASE_DETECTION,
      question: "How do I scan a plant for disease?",
      answer: "Go to the 'Disease Scanner' tab, click 'Add Photos', and select images of the affected plant parts. Click 'Analyze All' to get a diagnosis with treatment protocols and preventative measures."
    },
    {
      category: AppView.DISEASE_DETECTION,
      question: "What happens if I lose internet connection while scanning?",
      answer: "The app automatically switches to Offline Mode. You can select visual symptoms (like leaf spots, yellowing, or stem rust) from a grid, and our offline heuristic database will provide a reliable preliminary diagnosis and treatment plan without needing an internet connection."
    },
    {
      category: AppView.SOIL_ANALYSIS,
      question: "How does the Soil Analysis & NPK recommender work?",
      answer: "Upload a soil sample photo or enter laboratory soil test parameters (pH, Nitrogen, Phosphorus, Potassium). The AI evaluates macronutrient balance, detects soil health index, and provides split fertilizer application timelines."
    },
    {
      category: AppView.MARKET_PRICES,
      question: "Where do the market prices come from?",
      answer: "Our AI searches real-time data from government Mandi reports (Agmarknet), state agricultural boards, and agricultural intelligence networks using Google Search Grounding to ensure you get authentic localized pricing."
    },
    {
      category: AppView.MARKET_PRICES,
      question: "Can I predict future market trends?",
      answer: "Yes! By entering your crop and location, the AI analyzes historical seasonality curves and current arrivals to provide a 6-month price trend forecast."
    },
    {
      category: AppView.COST_CALCULATOR,
      question: "How accurate is the input cost calculator?",
      answer: "The AI acts as a localized agronomist, fetching precise regional market rates for certified seeds (HYV), fertilizers (Urea/DAP/MOP), labor wages, and micro-irrigation tailored to your exact acreage."
    },
    {
      category: AppView.YIELD_FORECAST,
      question: "How does the yield forecaster work?",
      answer: "It correlates your crop genetics, land acreage, and soil type factors with real-time localized weather data and regional baseline metrics (e.g. 3,600 kg/ha for rice, 3,200 kg/ha for wheat) to project net harvest yield."
    },
    {
      category: 'VOICE',
      question: "How do I use the Voice Assistant?",
      answer: "Tap the microphone button in the sidebar or mobile header. You can speak naturally in English, Hindi (हिंदी), Marathi (मराठी), Telugu (తెలుగు), or Kannada (ಕನ್ನಡ) for instant voice-guided agricultural advisory."
    },
    {
      category: 'OFFLINE',
      question: "Which features work offline?",
      answer: "The Disease Scanner features an offline heuristic database with 25+ plant pathology records and symptom matching algorithms. You can also view all previously cached historical scans in IndexedDB."
    }
  ];

  const handleAskAi = async (e?: React.FormEvent, questionToAsk?: string) => {
    if (e) e.preventDefault();
    const query = questionToAsk || customQuestion;
    if (!query.trim()) return;

    setIsAskingAi(true);
    setAiAnswer(null);
    try {
      const response = await askSemanticFaq(query, 'AgroLens AI Farming Platform', language);
      setAiAnswer(response);
    } catch (err) {
      console.error('Failed to ask AI FAQ', err);
    } finally {
      setIsAskingAi(false);
    }
  };

  const filteredFaqs = faqs.filter(faq => {
    const searchLower = searchQuery.toLowerCase();
    const matchesSearch = faq.question.toLowerCase().includes(searchLower) || faq.answer.toLowerCase().includes(searchLower);
    const matchesCategory = activeCategory === 'ALL' || faq.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in duration-300 pb-12">
      
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-green-900 to-slate-900 text-white rounded-3xl p-8 md:p-10 shadow-lg relative overflow-hidden flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2 relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-green-500/20 border border-green-400/30 text-green-300 text-xs font-bold rounded-full">
            <Sparkles className="w-3.5 h-3.5 text-yellow-400" />
            Chapter 25: Semantic AI Knowledge Base & Agronomic FAQ
          </div>
          <h1 className="text-3xl md:text-4xl font-black tracking-tight text-white">
            Farmer Knowledge Hub & Support
          </h1>
          <p className="text-xs md:text-sm text-slate-300 max-w-2xl leading-relaxed">
            Get instant answers to any agronomic query using real-time search grounding or explore categorized guides.
          </p>
        </div>

        {onNavigate && (
          <button
            onClick={() => onNavigate(AppView.REPORT)}
            className="px-5 py-3 bg-white text-slate-900 hover:bg-slate-100 rounded-2xl text-xs font-bold transition-all shadow-md flex items-center gap-2 relative z-10 shrink-0"
          >
            <FileText className="w-4 h-4 text-green-600" />
            <span>View 52-Ch Technical Report</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Live AI Semantic Question Box */}
      <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-200 shadow-sm space-y-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-green-100 flex items-center justify-center text-green-700">
            <MessageSquare className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">Ask AgroLens AI Agronomist</h2>
            <p className="text-xs text-slate-500">Ask anything about fertilizers, seasonal pests, market trends, or app usage</p>
          </div>
        </div>

        <form onSubmit={(e) => handleAskAi(e)} className="flex gap-2">
          <div className="relative flex-1">
            <input
              type="text"
              value={customQuestion}
              onChange={(e) => setCustomQuestion(e.target.value)}
              placeholder="e.g. How to treat yellow rust in wheat? What is the ideal urea dosage for paddy?"
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500 text-slate-800 font-medium"
            />
          </div>
          <button
            type="submit"
            disabled={isAskingAi || !customQuestion.trim()}
            className="px-5 py-3 bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white text-xs font-bold rounded-xl transition-colors flex items-center gap-2 shadow-sm shrink-0"
          >
            {isAskingAi ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            <span>Ask AI</span>
          </button>
        </form>

        {/* AI Answer Box */}
        {aiAnswer && (
          <div className="p-5 rounded-2xl bg-green-50/60 border border-green-200/80 space-y-3 animate-in fade-in duration-200">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-green-800 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-green-600" />
                Agronomic Response
              </span>
              <span className="text-[10px] text-slate-500">Grounded with Google Search</span>
            </div>
            <p className="text-xs md:text-sm text-slate-700 leading-relaxed font-medium">
              {aiAnswer.answer}
            </p>

            {/* Related follow-up topics */}
            {aiAnswer.relatedTopics && aiAnswer.relatedTopics.length > 0 && (
              <div className="pt-2 border-t border-green-200/60 flex flex-wrap items-center gap-2 text-xs">
                <span className="font-bold text-green-900 text-[11px]">Related Topics:</span>
                {aiAnswer.relatedTopics.map((topic, i) => (
                  <button
                    key={i}
                    onClick={() => {
                      setCustomQuestion(topic);
                      handleAskAi(undefined, topic);
                    }}
                    className="px-2.5 py-1 bg-white hover:bg-green-100 text-green-800 text-[11px] font-semibold rounded-lg border border-green-200 transition-colors"
                  >
                    + {topic}
                  </button>
                ))}
              </div>
            )}

            {/* Sources */}
            {aiAnswer.groundingSources && aiAnswer.groundingSources.length > 0 && (
              <div className="pt-2 flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                <span className="font-bold text-slate-600">Grounding Sources:</span>
                {aiAnswer.groundingSources.map((src, i) => (
                  <a
                    key={i}
                    href={src.uri}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 bg-white px-2 py-0.5 rounded border border-slate-200 text-slate-600 hover:text-green-700"
                  >
                    <span className="truncate max-w-[140px]">{src.title}</span>
                    <ExternalLink className="w-3 h-3 text-slate-400" />
                  </a>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Categorized FAQs Section */}
      <div className="grid md:grid-cols-3 gap-8">
        
        {/* Left Category & Search */}
        <div className="md:col-span-1 space-y-4">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4 sticky top-24">
            <div>
              <h3 className="font-bold text-slate-800 text-sm mb-1">Search Knowledge Base</h3>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input 
                  type="text" 
                  placeholder="Search articles & FAQs..." 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500"
                />
              </div>
            </div>

            <div className="space-y-1 pt-2 border-t border-slate-100">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                Filter by Category
              </span>
              {categories.map(cat => (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold transition-all ${
                    activeCategory === cat.id
                      ? 'bg-green-50 text-green-700'
                      : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <cat.icon className="w-3.5 h-3.5" />
                    <span>{cat.label}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right FAQ List */}
        <div className="md:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <HelpCircle className="w-5 h-5 text-green-600" />
              Frequently Answered Inquiries ({filteredFaqs.length})
            </h2>
          </div>

          <div className="space-y-3">
            {filteredFaqs.length > 0 ? (
              filteredFaqs.map((faq, index) => (
                <div 
                  key={index} 
                  className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-sm transition-all hover:border-slate-300"
                >
                  <button 
                    onClick={() => setOpenFaqQuestion(openFaqQuestion === faq.question ? null : faq.question)} 
                    className="w-full flex items-center justify-between p-4 text-left hover:bg-slate-50 transition-colors gap-3"
                  >
                    <span className="font-bold text-slate-800 text-xs md:text-sm">{faq.question}</span>
                    {openFaqQuestion === faq.question ? (
                      <ChevronUp className="shrink-0 text-green-600 w-4 h-4" />
                    ) : (
                      <ChevronDown className="shrink-0 text-slate-400 w-4 h-4" />
                    )}
                  </button>
                  {openFaqQuestion === faq.question && (
                    <div className="px-4 pb-4 text-slate-600 text-xs border-t border-slate-100 pt-3 leading-relaxed">
                      {faq.answer}
                    </div>
                  )}
                </div>
              ))
            ) : (
              <div className="text-center py-12 bg-white rounded-2xl border border-slate-200 text-slate-500 text-xs">
                No matching FAQ found for "{searchQuery}". Try asking the AI Assistant above!
              </div>
            )}
          </div>
        </div>

      </div>

    </div>
  );
};

export default HelpSection;
