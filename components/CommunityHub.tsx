import React, { useState, useMemo } from 'react';
import { 
  Users, 
  Tractor, 
  Radio, 
  MessageSquare, 
  ShoppingBag, 
  Phone, 
  MapPin, 
  Search, 
  Filter, 
  Share2, 
  CheckCircle2, 
  AlertTriangle, 
  Send, 
  ThumbsUp, 
  Plus, 
  Sparkles, 
  Volume2, 
  Calendar, 
  Clock, 
  Check, 
  ShieldCheck, 
  TrendingDown, 
  ArrowRight,
  MessageCircle,
  Copy,
  Info,
  X,
  Star
} from 'lucide-react';
import { EquipmentListing, CommunityBroadcastAlert, FarmerCommunityPost, FPOCollectivePool } from '../types';
import { useLanguage } from '../contexts/LanguageContext';
import AudioNarrator from './AudioNarrator';

// Seed community equipment listings
const INITIAL_EQUIPMENT: EquipmentListing[] = [
  {
    id: 'eq-1',
    name: 'Mahindra 575 DI Tractor (45 HP) + Multi-Crop Trailer',
    category: 'Tractor',
    ownerName: 'Rameshwar Patil',
    phone: '+91 98223 45120',
    village: 'Nashik Shivar',
    district: 'Nashik',
    distanceKm: 3.2,
    ratePerHour: 650,
    ratePerAcre: 1100,
    specs: 'Dual clutch, power steering, reverse PTO, heavy-duty 5-ton tipper trailer included.',
    isAvailable: true,
    rating: 4.9,
    reviewCount: 42,
    verified: true
  },
  {
    id: 'eq-2',
    name: 'DJI Agras T40 Smart Drone Sprayer (40L Payload)',
    category: 'Drone Sprayer',
    ownerName: 'Sunil Agrotech Services',
    phone: '+91 94230 78611',
    village: 'Pimpalgaon',
    district: 'Nashik',
    distanceKm: 6.8,
    ratePerHour: 1800,
    ratePerAcre: 450,
    specs: 'Dual atomized spraying, RTK centimeter-level terrain following, 40-acre/hr capability.',
    isAvailable: true,
    rating: 5.0,
    reviewCount: 68,
    verified: true
  },
  {
    id: 'eq-3',
    name: 'Shaktiman 7-Feet Heavy Duty Rotary Tiller (Rotavator)',
    category: 'Rotavator',
    ownerName: 'Balasaheb Shinde',
    phone: '+91 97654 21980',
    village: 'Ozar Gram',
    district: 'Nashik',
    distanceKm: 4.5,
    ratePerHour: 550,
    ratePerAcre: 900,
    specs: 'Boron steel L-blades, multi-speed gearbox, excellent for fine seedbed preparation in wet/dry soil.',
    isAvailable: true,
    rating: 4.8,
    reviewCount: 31,
    verified: true
  },
  {
    id: 'eq-4',
    name: 'Preet 987 Self-Propelled Multi-Crop Combine Harvester',
    category: 'Harvester',
    ownerName: 'Kisan Cooperative Syndicate',
    phone: '+91 98901 12399',
    village: 'Sinnar',
    district: 'Nashik',
    distanceKm: 12.4,
    ratePerHour: 2400,
    ratePerAcre: 1850,
    specs: 'Wheat, Paddy, Soybean, Mustard harvesting with straw chopper and grain tank grain cleaner.',
    isAvailable: false,
    rating: 4.7,
    reviewCount: 54,
    verified: true
  },
  {
    id: 'eq-5',
    name: 'Pneumatic Precision Vacuum Planter (Maize & Soybean)',
    category: 'Seeder/Planter',
    ownerName: 'Vikram Jadhav',
    phone: '+91 91588 33421',
    village: 'Dindori',
    district: 'Nashik',
    distanceKm: 8.1,
    ratePerHour: 700,
    ratePerAcre: 1200,
    specs: 'Accurate seed-to-seed spacing (15-20cm), zero seed damage, simultaneous fertilizer metering.',
    isAvailable: true,
    rating: 4.9,
    reviewCount: 19,
    verified: true
  },
  {
    id: 'eq-6',
    name: 'Mobile Solar Pumping Cart (5 HP DC Submersible + Foldable Panels)',
    category: 'Solar Pump',
    ownerName: 'Gram Vikas Solar Trust',
    phone: '+91 93700 88991',
    village: 'Niphad',
    district: 'Nashik',
    distanceKm: 14.0,
    ratePerHour: 350,
    ratePerAcre: 600,
    specs: 'Zero diesel cost, portable cart mounted with 4.5kW mono-perc panels and auto MPPT controller.',
    isAvailable: true,
    rating: 4.6,
    reviewCount: 27,
    verified: true
  }
];

// Seed community broadcast alerts
const INITIAL_ALERTS: CommunityBroadcastAlert[] = [
  {
    id: 'alt-1',
    title: '🚨 Urgent Unseasonal Rain & Hailstorm Warning (Next 36 Hours)',
    category: 'Weather Emergency',
    severity: 'CRITICAL',
    district: 'Nashik, Pune, Ahmednagar',
    timestamp: '15 mins ago',
    affectedCrops: ['Wheat', 'Grapes', 'Onion', 'Tomato'],
    description: 'IMD convective radar indicates sudden thunderstorm with gale winds (45-55 km/h) and localized hail. Harvested produce must be immediately moved to dry covered sheds.',
    actionRequired: 'Cover open onion heaps with tarpaulin, tie down grape canopy nets, stop all pesticide foliar spraying till storm passes.',
    whatsappMessage: '⛈️ *URGENT WEATHER ALERT FOR FARMERS*\n\n⚠️ *Hailstorm & Heavy Rain expected in Nashik & nearby districts within 36 hrs.*\n🌾 *Affected:* Grapes, Onion, Wheat, Tomato.\n\n🛡️ *Immediate Steps:*\n1. Move harvested produce to covered sheds immediately.\n2. Tie down canopy protective nets.\n3. Postpone irrigation & foliar spray.\n\n_Shared via AgroLensAI Krishi Kendra_',
    smsMessage: 'AGROLENS ALERT: Severe Hailstorm/Rain forecast in next 36h in your district. Cover harvested onion/wheat heaps immediately. Halt spraying.',
    audioVoiceText: 'Attention farmers. Immediate weather emergency alert. Severe unseasonal rainfall and hailstorm is expected within the next 36 hours. Please cover all harvested onion and wheat crops with tarpaulin immediately and secure greenhouse netting.',
    broadcastsCount: 1420
  },
  {
    id: 'alt-2',
    title: '🐛 Fall Armyworm (Spodoptera frugiperda) Cluster Detected in Block-4',
    category: 'Pest Outbreak',
    severity: 'WARNING',
    district: 'Nashik Region',
    timestamp: '2 hours ago',
    affectedCrops: ['Maize', 'Sweet Corn', 'Sorghum'],
    description: 'Early instar larval whorl infestation observed in young 25-day-old maize fields across Dindori block. Action threshold exceeded (10% damaged plants).',
    actionRequired: 'Apply Emamectin Benzoate 5% SG @ 0.4g/L water directly into the central plant whorl or release Trichogramma egg parasitoids @ 50,000/acre.',
    whatsappMessage: '🐛 *PEST OUTBREAK ALERT: Fall Armyworm in Maize*\n\n⚠️ Larvae detected in Dindori/Nashik area. Action threshold crossed (10% whorl damage).\n\n💊 *Recommended Treatment:*\n• Spray Emamectin Benzoate 5% SG @ 80g/acre directly into whorl.\n• Or apply Neem formulation (Azadirachtin 10,000 ppm) @ 2ml/L.\n\n_AgroLensAI Early Pest Radar_',
    smsMessage: 'AGROLENS: Fall Armyworm detected in local Maize crops. Spray Emamectin Benzoate 5% SG (0.4g/L) into crop whorl. Check your field today.',
    audioVoiceText: 'Pest outbreak advisory. Fall armyworm larvae have been detected in neighboring maize fields. Please inspect your crop whorls for pinholes and apply recommended biological or chemical controls immediately.',
    broadcastsCount: 890
  },
  {
    id: 'alt-3',
    title: '📦 Subsidized Nano-DAP & Urea Stock Arrived at Local PACS Center',
    category: 'Govt Subsidy & PACS',
    severity: 'ADVISORY',
    district: 'All Primary Agricultural Credit Societies',
    timestamp: '5 hours ago',
    affectedCrops: ['All Kharif & Rabi Crops'],
    description: 'Fresh government allocation of subsidized IFFCO Nano Urea & Nano DAP bottles (500ml @ ₹225) alongside 50kg bag allotments under DBT subsidy.',
    actionRequired: 'Visit nearest PACS with Aadhaar card and Farmer ID (Kisan Credit Card) to collect quota allocation.',
    whatsappMessage: '📢 *PACS FERTILIZER ALLOTMENT UPDATE*\n\nFresh stock of subsidized Nano Urea & DAP bottles received at taluka PACS centers.\n\n📍 Price: ₹225 per 500ml bottle (equivalent to 1 bag DAP/Urea).\n🆔 Bring Aadhaar & 7/12 extract.\n\n_AgroLensAI Community Hub_',
    smsMessage: 'AGROLENS: Subsidized Nano-DAP/Urea stock available at your village PACS center @ Rs.225/bottle. Bring Aadhaar card to claim your quota.',
    audioVoiceText: 'PACS Cooperative notification. Subsidized Nano Urea and Nano DAP supplies have arrived at your local village credit society. Farmers can collect their quota at subsidized rates with their Aadhaar card.',
    broadcastsCount: 2310
  }
];

// Seed farmer community posts
const INITIAL_POSTS: FarmerCommunityPost[] = [
  {
    id: 'post-1',
    authorName: 'Vikas Rao Patil',
    authorBadge: 'Progressive Farmer',
    location: 'Niphad, Maharashtra',
    crop: 'Onion (Late Kharif)',
    title: 'Yellowing of leaf tips with purple spots appearing after recent morning fog?',
    question: 'My 40-day-old Bhima Super onion crop has sudden yellow drying from tips downward and oval purple blotches. I have reduced flood irrigation. What organic or chemical control worked best for you in similar soil?',
    timestamp: '3 hours ago',
    likes: 18,
    isSolved: true,
    replies: [
      {
        id: 'rep-1',
        authorName: 'Dr. Anand Kulkarni (Agronomist)',
        isExpert: true,
        text: 'This is classic Purple Blotch (Alternaria porri) triggered by >85% morning humidity. Spray Mancozeb 75% WP @ 2.5g/L or Tebuconazole 25.9% EC @ 1ml/L with a wetting agent (sticker). Ensure no standing water in furrows.',
        timestamp: '2 hours ago',
        upvotes: 14
      },
      {
        id: 'rep-2',
        authorName: 'Sanjay Deshmukh',
        isExpert: false,
        text: 'I had the same issue last season. Mixing Trichoderma viride bio-fungicide in farmyard manure and applying Mancozeb spray stopped it within 4 days.',
        timestamp: '1 hour ago',
        upvotes: 7
      }
    ]
  },
  {
    id: 'post-2',
    authorName: 'Smt. Kavita Gaikwad',
    authorBadge: 'Organic Specialist',
    location: 'Baramati, Maharashtra',
    crop: 'Pomegranate & Grapes',
    title: 'Successful trial: Jivamrit + Dashaparni extract controlled thrips without chemical sprays',
    question: 'Sharing our results from 3-acre organic orchard: 3 cycles of Dashaparni Ark (10 medicinal leaves fermented with cow urine/dung) sprayed at 30ml/L kept thrips population below 2 per flower bunch. Saved ₹12,000 in expensive chemical sprays!',
    timestamp: 'Yesterday',
    likes: 45,
    isSolved: true,
    replies: [
      {
        id: 'rep-3',
        authorName: 'Manoj More',
        isExpert: false,
        text: 'Very inspiring Kavita ji! What was the exact fermentation duration for the Dashaparni Ark in winter months?',
        timestamp: '20 hours ago',
        upvotes: 6
      }
    ]
  }
];

// Seed FPO collective pool orders
const INITIAL_POOLS: FPOCollectivePool[] = [
  {
    id: 'pool-1',
    title: 'Bulk DAP & Soluble NPK 19:19:19 Fertilizer Cooperative Pool',
    fpoName: 'Sahyadri Kisan Producer Co-op Ltd.',
    type: 'Input Buying (Fertilizer/Seed)',
    item: 'Water Soluble NPK 19-19-19 (25kg Bags)',
    targetQuantity: '500 Bags (12.5 Tonnes)',
    currentCommitted: '410 Bags',
    percentFulfilled: 82,
    retailMarketRate: '₹3,400 / bag',
    discountedFpoRate: '₹2,550 / bag',
    savingsPerFarmer: '₹850 per bag (25% Savings)',
    deadline: 'Closes in 2 Days',
    location: 'Nashik, Dhule, Nandurbar'
  },
  {
    id: 'pool-2',
    title: 'Certified High-Yield Soybean JS-335 Seed Group Purchase',
    fpoName: 'Godavari Valley FPO Network',
    type: 'Input Buying (Fertilizer/Seed)',
    item: 'Certified Foundation Seed JS-335 (30kg Bag)',
    targetQuantity: '300 Bags',
    currentCommitted: '275 Bags',
    percentFulfilled: 91,
    retailMarketRate: '₹2,850 / bag',
    discountedFpoRate: '₹2,100 / bag',
    savingsPerFarmer: '₹750 per bag (26% Savings)',
    deadline: 'Closes in 4 Days',
    location: 'Marathwada & Western Maharashtra'
  },
  {
    id: 'pool-3',
    title: 'Direct Institutional Buyer Export Lot: Grade-A Red Onion (100MT)',
    fpoName: 'Maharastra Krishi Export Syndicate',
    type: 'Output Selling (Grain Pooling)',
    item: 'Grade-A Red Onion (55mm+ uniform cured)',
    targetQuantity: '100 Metric Tonnes',
    currentCommitted: '78 Metric Tonnes',
    percentFulfilled: 78,
    retailMarketRate: '₹18 / kg (Local Mandi)',
    discountedFpoRate: '₹26 / kg (Direct Export Contract)',
    savingsPerFarmer: '+₹8 / kg Extra Profit (+44% Margin)',
    deadline: 'Closes in 5 Days',
    location: 'Lasalgaon, Pimpalgaon, Yeola'
  }
];

export const CommunityHub: React.FC = () => {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState<'machinery' | 'broadcast' | 'qa' | 'fpo'>('machinery');
  
  // Machinery state
  const [equipmentList, setEquipmentList] = useState<EquipmentListing[]>(INITIAL_EQUIPMENT);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [maxDistance, setMaxDistance] = useState<number>(25);
  const [bookingSuccessId, setBookingSuccessId] = useState<string | null>(null);
  const [showAddMachineModal, setShowAddMachineModal] = useState<boolean>(false);
  const [newMachine, setNewMachine] = useState({
    name: '',
    category: 'Tractor' as EquipmentListing['category'],
    ownerName: '',
    phone: '',
    village: '',
    ratePerHour: '',
    ratePerAcre: '',
    specs: ''
  });

  // Broadcast state
  const [alerts, setAlerts] = useState<CommunityBroadcastAlert[]>(INITIAL_ALERTS);
  const [copiedAlertId, setCopiedAlertId] = useState<string | null>(null);
  const [showNewAlertModal, setShowNewAlertModal] = useState<boolean>(false);
  const [newAlert, setNewAlert] = useState({
    title: '',
    category: 'Weather Emergency' as CommunityBroadcastAlert['category'],
    severity: 'WARNING' as CommunityBroadcastAlert['severity'],
    district: '',
    description: '',
    actionRequired: ''
  });

  // Q&A state
  const [posts, setPosts] = useState<FarmerCommunityPost[]>(INITIAL_POSTS);
  const [newPostText, setNewPostText] = useState<string>('');
  const [newPostTitle, setNewPostTitle] = useState<string>('');
  const [newPostCrop, setNewPostCrop] = useState<string>('Wheat');
  const [newReplyText, setNewReplyText] = useState<{ [postId: string]: string }>({});

  // FPO state
  const [pools, setPools] = useState<FPOCollectivePool[]>(INITIAL_POOLS);
  const [joinedPoolId, setJoinedPoolId] = useState<string | null>(null);

  // Filtered equipment
  const filteredEquipment = useMemo(() => {
    return equipmentList.filter(eq => {
      const matchCat = selectedCategory === 'All' || eq.category === selectedCategory;
      const matchSearch = eq.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          eq.village.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          eq.ownerName.toLowerCase().includes(searchQuery.toLowerCase());
      const matchDist = eq.distanceKm <= maxDistance;
      return matchCat && matchSearch && matchDist;
    });
  }, [equipmentList, selectedCategory, searchQuery, maxDistance]);

  // Handle book machine
  const handleBookMachine = (id: string) => {
    setBookingSuccessId(id);
    setTimeout(() => {
      setBookingSuccessId(null);
    }, 4000);
  };

  // Handle add machine
  const handleAddMachineSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMachine.name || !newMachine.ownerName || !newMachine.phone) return;

    const created: EquipmentListing = {
      id: `eq-${Date.now()}`,
      name: newMachine.name,
      category: newMachine.category,
      ownerName: newMachine.ownerName,
      phone: newMachine.phone,
      village: newMachine.village || 'Local Village',
      district: 'Local District',
      distanceKm: 1.5,
      ratePerHour: Number(newMachine.ratePerHour) || 500,
      ratePerAcre: Number(newMachine.ratePerAcre) || 900,
      specs: newMachine.specs || 'Standard farmer-maintained machinery ready for field deployment.',
      isAvailable: true,
      rating: 5.0,
      reviewCount: 1,
      verified: true
    };

    setEquipmentList([created, ...equipmentList]);
    setShowAddMachineModal(false);
    setNewMachine({
      name: '',
      category: 'Tractor',
      ownerName: '',
      phone: '',
      village: '',
      ratePerHour: '',
      ratePerAcre: '',
      specs: ''
    });
  };

  // Copy SMS blast
  const handleCopySMS = (alert: CommunityBroadcastAlert) => {
    navigator.clipboard.writeText(alert.smsMessage);
    setCopiedAlertId(alert.id);
    setTimeout(() => setCopiedAlertId(null), 3000);
  };

  // Share to WhatsApp
  const handleShareWhatsApp = (alert: CommunityBroadcastAlert) => {
    const encoded = encodeURIComponent(alert.whatsappMessage);
    window.open(`https://api.whatsapp.com/send?text=${encoded}`, '_blank');
  };

  // Handle Add Post
  const handleAddPost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPostTitle || !newPostText) return;

    const newEntry: FarmerCommunityPost = {
      id: `post-${Date.now()}`,
      authorName: 'You (Farm Owner)',
      authorBadge: 'Progressive Farmer',
      location: 'Local Farm, Maharashtra',
      crop: newPostCrop,
      title: newPostTitle,
      question: newPostText,
      timestamp: 'Just now',
      likes: 0,
      isSolved: false,
      replies: []
    };

    setPosts([newEntry, ...posts]);
    setNewPostTitle('');
    setNewPostText('');
  };

  // Handle Add Reply
  const handleAddReply = (postId: string) => {
    const text = newReplyText[postId];
    if (!text || text.trim() === '') return;

    setPosts(posts.map(p => {
      if (p.id === postId) {
        return {
          ...p,
          replies: [
            ...p.replies,
            {
              id: `rep-${Date.now()}`,
              authorName: 'You (Farm Owner)',
              isExpert: false,
              text: text.trim(),
              timestamp: 'Just now',
              upvotes: 0
            }
          ]
        };
      }
      return p;
    }));

    setNewReplyText({ ...newReplyText, [postId]: '' });
  };

  // Handle Like Post
  const handleLikePost = (postId: string) => {
    setPosts(posts.map(p => p.id === postId ? { ...p, likes: p.likes + 1 } : p));
  };

  // Handle Join Pool
  const handleJoinPool = (poolId: string) => {
    setJoinedPoolId(poolId);
    setTimeout(() => setJoinedPoolId(null), 4000);
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-16">
      
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-emerald-800 via-teal-800 to-green-900 rounded-3xl p-8 text-white shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-700/60 border border-emerald-500/30 rounded-full text-xs font-semibold tracking-wide text-emerald-200">
              <Users className="w-3.5 h-3.5" />
              <span>KRISHI KENDRA • PAN-INDIA FARMER NETWORK</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-white">
              Farmer Community, Tool Share & Crisis Network
            </h1>
            <p className="text-emerald-100 text-sm sm:text-base leading-relaxed">
              Connect directly with neighboring growers, rent idle farm machinery, broadcast emergency weather alerts to village WhatsApp groups, and join FPO bulk-buying pools to slash costs by 30%.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={() => setShowAddMachineModal(true)}
              className="px-5 py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-2xl shadow-lg transition-all flex items-center justify-center gap-2 text-sm active:scale-95"
            >
              <Plus className="w-4 h-4" />
              <span>List Machine for Rent</span>
            </button>
            <button
              onClick={() => setActiveTab('broadcast')}
              className="px-5 py-3 bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold rounded-2xl transition-all flex items-center justify-center gap-2 text-sm backdrop-blur-sm"
            >
              <Radio className="w-4 h-4 text-emerald-300" />
              <span>Broadcast Alert</span>
            </button>
          </div>
        </div>

        {/* Quick Highlights Bar */}
        <div className="mt-8 pt-6 border-t border-emerald-700/50 grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
          <div className="bg-white/5 rounded-xl p-3 backdrop-blur-sm">
            <span className="text-2xl font-black text-white block">1,840+</span>
            <span className="text-xs text-emerald-200 font-medium">Shared Machines Listed</span>
          </div>
          <div className="bg-white/5 rounded-xl p-3 backdrop-blur-sm">
            <span className="text-2xl font-black text-white block">₹4,200/ac</span>
            <span className="text-xs text-emerald-200 font-medium">Avg Machinery Savings</span>
          </div>
          <div className="bg-white/5 rounded-xl p-3 backdrop-blur-sm">
            <span className="text-2xl font-black text-white block">14,200+</span>
            <span className="text-xs text-emerald-200 font-medium">Farmers in Village WhatsApps</span>
          </div>
          <div className="bg-white/5 rounded-xl p-3 backdrop-blur-sm">
            <span className="text-2xl font-black text-white block">28 FPOs</span>
            <span className="text-xs text-emerald-200 font-medium">Active Bulk Buying Pools</span>
          </div>
        </div>
      </div>

      {/* Main Tab Navigation */}
      <div className="flex border-b border-slate-200 overflow-x-auto gap-2 scrollbar-none">
        <button
          onClick={() => setActiveTab('machinery')}
          className={`pb-4 px-6 font-bold text-sm flex items-center gap-2.5 border-b-2 whitespace-nowrap transition-all ${
            activeTab === 'machinery'
              ? 'border-emerald-600 text-emerald-700 font-black'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Tractor className="w-4 h-4" />
          <span>Shared Machinery Hub (Uber for Farm Tools)</span>
        </button>

        <button
          onClick={() => setActiveTab('broadcast')}
          className={`pb-4 px-6 font-bold text-sm flex items-center gap-2.5 border-b-2 whitespace-nowrap transition-all ${
            activeTab === 'broadcast'
              ? 'border-emerald-600 text-emerald-700 font-black'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Radio className="w-4 h-4" />
          <span>WhatsApp & SMS Broadcast Network</span>
          <span className="px-2 py-0.5 text-[10px] bg-red-100 text-red-700 font-bold rounded-full">3 Live</span>
        </button>

        <button
          onClick={() => setActiveTab('qa')}
          className={`pb-4 px-6 font-bold text-sm flex items-center gap-2.5 border-b-2 whitespace-nowrap transition-all ${
            activeTab === 'qa'
              ? 'border-emerald-600 text-emerald-700 font-black'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <MessageSquare className="w-4 h-4" />
          <span>Farmer & Agronomist Q&A Feed</span>
        </button>

        <button
          onClick={() => setActiveTab('fpo')}
          className={`pb-4 px-6 font-bold text-sm flex items-center gap-2.5 border-b-2 whitespace-nowrap transition-all ${
            activeTab === 'fpo'
              ? 'border-emerald-600 text-emerald-700 font-black'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <ShoppingBag className="w-4 h-4" />
          <span>FPO Collective Bulk Buying Pools</span>
          <span className="px-2 py-0.5 text-[10px] bg-emerald-100 text-emerald-700 font-bold rounded-full">-30% Cost</span>
        </button>
      </div>

      {/* TAB 1: SHARED MACHINERY HUB */}
      {activeTab === 'machinery' && (
        <div className="space-y-6">
          
          {/* Filter Bar */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
              
              {/* Search */}
              <div className="md:col-span-4 relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  placeholder="Search tractor, drone, harvester, village..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-emerald-500"
                />
              </div>

              {/* Distance Slider */}
              <div className="md:col-span-4 flex items-center gap-3 bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                <MapPin className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                <div className="flex-1">
                  <div className="flex justify-between text-xs font-semibold text-slate-600 mb-1">
                    <span>Radius: {maxDistance} km</span>
                    <span className="text-slate-400">Within your taluka</span>
                  </div>
                  <input
                    type="range"
                    min={2}
                    max={50}
                    value={maxDistance}
                    onChange={(e) => setMaxDistance(Number(e.target.value))}
                    className="w-full accent-emerald-600 h-1.5 bg-slate-200 rounded-lg cursor-pointer"
                  />
                </div>
              </div>

              {/* Category Pills */}
              <div className="md:col-span-4 flex items-center justify-end">
                <span className="text-xs font-bold text-slate-400 mr-2 uppercase tracking-wide">Found: {filteredEquipment.length} Available</span>
              </div>
            </div>

            {/* Category Tags */}
            <div className="flex items-center gap-2 overflow-x-auto pt-2 scrollbar-none">
              {['All', 'Tractor', 'Drone Sprayer', 'Harvester', 'Rotavator', 'Seeder/Planter', 'Solar Pump'].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                    selectedCategory === cat
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Success Booking Alert */}
          {bookingSuccessId && (
            <div className="p-4 bg-emerald-500 text-white rounded-2xl shadow-lg flex items-center justify-between animate-in slide-in-from-top duration-300">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="w-6 h-6" />
                <div>
                  <h4 className="font-black text-sm">Booking Request Sent to Machine Operator!</h4>
                  <p className="text-xs text-emerald-100">The owner will call you back within 15 minutes to confirm field schedule.</p>
                </div>
              </div>
              <span className="px-3 py-1 bg-white/20 text-white font-bold text-xs rounded-lg">SMS Dispatched</span>
            </div>
          )}

          {/* Equipment Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredEquipment.map((eq) => (
              <div
                key={eq.id}
                className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all overflow-hidden flex flex-col justify-between group"
              >
                <div>
                  {/* Card Header */}
                  <div className="p-5 border-b border-slate-100 bg-slate-50/50 flex justify-between items-start">
                    <div className="space-y-1">
                      <span className="inline-block text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 tracking-wider">
                        {eq.category}
                      </span>
                      <h3 className="font-black text-slate-900 text-base leading-tight group-hover:text-emerald-700 transition-colors">
                        {eq.name}
                      </h3>
                    </div>
                    {eq.verified && (
                      <span className="flex items-center gap-1 text-[10px] font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md border border-blue-100 flex-shrink-0" title="Physical Verified by Krishi Vigyan Kendra">
                        <ShieldCheck className="w-3.5 h-3.5" />
                        <span>Verified</span>
                      </span>
                    )}
                  </div>

                  {/* Body Info */}
                  <div className="p-5 space-y-4">
                    {/* Specs */}
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {eq.specs}
                    </p>

                    {/* Rates Bento */}
                    <div className="grid grid-cols-2 gap-3 bg-slate-50 p-3 rounded-xl border border-slate-100">
                      <div>
                        <span className="block text-[10px] text-slate-400 font-bold uppercase">Hourly Rate</span>
                        <span className="text-base font-black text-slate-900">₹{eq.ratePerHour}<span className="text-xs font-normal text-slate-500">/hr</span></span>
                      </div>
                      <div>
                        <span className="block text-[10px] text-slate-400 font-bold uppercase">Per Acre Work</span>
                        <span className="text-base font-black text-emerald-700">₹{eq.ratePerAcre}<span className="text-xs font-normal text-slate-500">/acre</span></span>
                      </div>
                    </div>

                    {/* Owner & Location Details */}
                    <div className="space-y-2 text-xs text-slate-600">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-400">Operator/Owner:</span>
                        <span className="font-bold text-slate-800">{eq.ownerName}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-400 flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-emerald-600" />
                          Location:
                        </span>
                        <span className="font-semibold text-slate-700">{eq.village} ({eq.distanceKm} km away)</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-400">Rating:</span>
                        <span className="font-bold text-amber-600 flex items-center gap-1">
                          <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                          {eq.rating} ({eq.reviewCount} farm jobs)
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Footer Action */}
                <div className="p-5 pt-0 flex items-center gap-2">
                  <a
                    href={`tel:${eq.phone}`}
                    className="p-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition-colors flex items-center justify-center"
                    title={`Call ${eq.ownerName}`}
                  >
                    <Phone className="w-4 h-4" />
                  </a>
                  <button
                    onClick={() => handleBookMachine(eq.id)}
                    disabled={!eq.isAvailable}
                    className={`flex-1 py-3 px-4 font-bold text-xs rounded-xl transition-all flex items-center justify-center gap-2 ${
                      eq.isAvailable
                        ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-md active:scale-98'
                        : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                    }`}
                  >
                    {eq.isAvailable ? (
                      <>
                        <Calendar className="w-3.5 h-3.5" />
                        <span>Book for My Field</span>
                      </>
                    ) : (
                      <span>Currently Deployed (Occupied)</span>
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: WHATSAPP, SMS & AUDIO BROADCAST NETWORK */}
      {activeTab === 'broadcast' && (
        <div className="space-y-6">
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="p-2.5 bg-amber-500 text-white rounded-xl">
                <Radio className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-black text-amber-950">
                  Krishi Vigyan Emergency Dispatcher
                </h3>
                <p className="text-xs text-amber-800 max-w-2xl">
                  Disseminate high-priority crop alerts, frost advisories, and fertilizer stock arrival directly into village WhatsApp farmer groups and SMS towers with 1 click.
                </p>
              </div>
            </div>
            <span className="text-xs font-black px-3 py-1 bg-amber-200 text-amber-900 rounded-full whitespace-nowrap">
              Active Tower Relay
            </span>
          </div>

          {/* Alert Cards */}
          <div className="space-y-6">
            {alerts.map((alert) => (
              <div
                key={alert.id}
                className={`bg-white rounded-2xl border shadow-sm p-6 space-y-6 transition-all ${
                  alert.severity === 'CRITICAL'
                    ? 'border-red-300 ring-1 ring-red-100'
                    : alert.severity === 'WARNING'
                    ? 'border-amber-300 ring-1 ring-amber-100'
                    : 'border-slate-200'
                }`}
              >
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className={`text-[10px] font-black uppercase px-2.5 py-0.5 rounded-md ${
                        alert.severity === 'CRITICAL'
                          ? 'bg-red-100 text-red-800'
                          : alert.severity === 'WARNING'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-blue-100 text-blue-800'
                      }`}>
                        {alert.severity} • {alert.category}
                      </span>
                      <span className="text-xs text-slate-400 font-medium flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {alert.timestamp}
                      </span>
                    </div>
                    <h3 className="text-lg font-black text-slate-900">
                      {alert.title}
                    </h3>
                  </div>

                  {/* Audio Narrator */}
                  <div className="flex items-center gap-2">
                    <AudioNarrator text={alert.audioVoiceText} />
                    <span className="text-xs text-slate-500 font-semibold">
                      {alert.broadcastsCount} farmers reached
                    </span>
                  </div>
                </div>

                {/* Details */}
                <div className="grid md:grid-cols-12 gap-6 text-xs text-slate-700">
                  <div className="md:col-span-7 space-y-3">
                    <p className="text-slate-600 leading-relaxed text-sm">
                      {alert.description}
                    </p>
                    <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl">
                      <span className="font-bold text-emerald-900 block mb-1">Recommended Farmer Action:</span>
                      <span className="text-emerald-800">{alert.actionRequired}</span>
                    </div>
                    <div className="flex items-center gap-2 text-slate-500">
                      <span className="font-semibold">Vulnerable Crops:</span>
                      <div className="flex gap-1 flex-wrap">
                        {alert.affectedCrops.map(crop => (
                          <span key={crop} className="px-2 py-0.5 bg-slate-100 text-slate-700 rounded text-[11px] font-medium">
                            {crop}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Quick Share Box */}
                  <div className="md:col-span-5 bg-slate-50 rounded-xl p-4 border border-slate-200 space-y-3">
                    <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                      Broadcast to Community
                    </span>

                    {/* WhatsApp Button */}
                    <button
                      onClick={() => handleShareWhatsApp(alert)}
                      className="w-full py-2.5 px-4 bg-green-600 hover:bg-green-500 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow-sm transition-all active:scale-98"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>Share to Village WhatsApp Group</span>
                    </button>

                    {/* Copy SMS Button */}
                    <button
                      onClick={() => handleCopySMS(alert)}
                      className="w-full py-2.5 px-4 bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all"
                    >
                      {copiedAlertId === alert.id ? (
                        <>
                          <Check className="w-4 h-4 text-emerald-600" />
                          <span className="text-emerald-700">SMS Copied to Clipboard!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4 text-slate-500" />
                          <span>Copy 160-Char SMS Blast</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: FARMER & AGRONOMIST Q&A */}
      {activeTab === 'qa' && (
        <div className="space-y-8">
          
          {/* Ask Question Box */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
            <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-emerald-600" />
              Ask Krishi Vigyan & Peer Farmer Community
            </h3>
            
            <form onSubmit={handleAddPost} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  type="text"
                  placeholder="Post title or main symptom..."
                  value={newPostTitle}
                  onChange={(e) => setNewPostTitle(e.target.value)}
                  className="sm:col-span-2 p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-emerald-500"
                  required
                />
                <select
                  value={newPostCrop}
                  onChange={(e) => setNewPostCrop(e.target.value)}
                  className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-emerald-500"
                >
                  {['Wheat', 'Rice/Paddy', 'Onion', 'Cotton', 'Tomato', 'Sugarcane', 'Soybean', 'Grapes', 'Mustard'].map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <textarea
                placeholder="Describe your query, soil condition, pesticide applied, or share your successful farming experiment..."
                value={newPostText}
                onChange={(e) => setNewPostText(e.target.value)}
                rows={3}
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-emerald-500 resize-none"
                required
              />

              <div className="flex justify-between items-center pt-1">
                <span className="text-[11px] text-slate-400">
                  ⚡ Verified agronomists respond within 2 hours with dosage formulas.
                </span>
                <button
                  type="submit"
                  className="py-2.5 px-6 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center gap-2 active:scale-95"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Post Query</span>
                </button>
              </div>
            </form>
          </div>

          {/* Posts Feed */}
          <div className="space-y-6">
            {posts.map((post) => (
              <div key={post.id} className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
                
                {/* Author row */}
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-800 font-bold flex items-center justify-center text-sm border border-emerald-200">
                      {post.authorName.charAt(0)}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900 text-sm">{post.authorName}</span>
                        <span className="text-[10px] font-semibold bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded border border-emerald-100">
                          {post.authorBadge}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-400 flex items-center gap-2 mt-0.5">
                        <span>{post.location}</span>
                        <span>•</span>
                        <span className="text-emerald-600 font-semibold">{post.crop}</span>
                        <span>•</span>
                        <span>{post.timestamp}</span>
                      </div>
                    </div>
                  </div>

                  {post.isSolved && (
                    <span className="flex items-center gap-1 text-[10px] font-black text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                      <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                      <span>Solved Solution</span>
                    </span>
                  )}
                </div>

                {/* Content */}
                <div className="space-y-2">
                  <h4 className="font-bold text-slate-900 text-base">{post.title}</h4>
                  <p className="text-xs text-slate-600 leading-relaxed">{post.question}</p>
                </div>

                {/* Like / Reply Action */}
                <div className="flex items-center gap-4 pt-2 border-t border-slate-100">
                  <button
                    onClick={() => handleLikePost(post.id)}
                    className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-emerald-600 transition-colors font-semibold"
                  >
                    <ThumbsUp className="w-3.5 h-3.5" />
                    <span>{post.likes} Helpful</span>
                  </button>
                  <span className="text-xs text-slate-400">
                    {post.replies.length} Responses
                  </span>
                </div>

                {/* Existing Replies */}
                {post.replies.length > 0 && (
                  <div className="space-y-3 pl-4 border-l-2 border-slate-100 pt-2">
                    {post.replies.map((rep) => (
                      <div
                        key={rep.id}
                        className={`p-3.5 rounded-xl text-xs space-y-1 ${
                          rep.isExpert
                            ? 'bg-emerald-50/70 border border-emerald-200 text-emerald-950'
                            : 'bg-slate-50 border border-slate-100 text-slate-700'
                        }`}
                      >
                        <div className="flex justify-between items-center">
                          <div className="flex items-center gap-1.5">
                            <span className="font-bold">{rep.authorName}</span>
                            {rep.isExpert && (
                              <span className="text-[9px] bg-emerald-600 text-white font-extrabold px-1.5 py-0.5 rounded">
                                Agronomist Verified
                              </span>
                            )}
                          </div>
                          <span className="text-[10px] text-slate-400">{rep.timestamp}</span>
                        </div>
                        <p className="leading-relaxed">{rep.text}</p>
                      </div>
                    ))}
                  </div>
                )}

                {/* Add Reply Input */}
                <div className="flex items-center gap-2 pt-2">
                  <input
                    type="text"
                    placeholder="Write your advice or solution..."
                    value={newReplyText[post.id] || ''}
                    onChange={(e) => setNewReplyText({ ...newReplyText, [post.id]: e.target.value })}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddReply(post.id);
                      }
                    }}
                    className="flex-1 p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-emerald-500"
                  />
                  <button
                    onClick={() => handleAddReply(post.id)}
                    className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl transition-all"
                  >
                    Reply
                  </button>
                </div>

              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: FPO COLLECTIVE POOLING */}
      {activeTab === 'fpo' && (
        <div className="space-y-6">
          <div className="bg-emerald-900 text-white p-6 rounded-2xl shadow-md flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-emerald-800 text-emerald-300 rounded text-xs font-bold">
                <ShoppingBag className="w-3.5 h-3.5" />
                <span>DIRECT COOPERATIVE POOLING</span>
              </div>
              <h3 className="text-xl font-black text-white">
                Bulk Buying & Direct Contract Export Pools
              </h3>
              <p className="text-emerald-200 text-xs max-w-2xl">
                Smallholder farmers combine purchase orders for fertilizer, seeds, and solar units to unlock wholesale institutional discounts (25-35% cheaper than retail dealers).
              </p>
            </div>
            <span className="px-4 py-2 bg-emerald-500 text-slate-950 font-black text-xs rounded-xl shadow">
              Zero Middleman Commission
            </span>
          </div>

          {/* Joined Pool Banner */}
          {joinedPoolId && (
            <div className="p-4 bg-emerald-500 text-white rounded-2xl shadow-lg flex items-center justify-between animate-in slide-in-from-top duration-300">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="w-6 h-6" />
                <div>
                  <h4 className="font-black text-sm">You have successfully joined the Collective FPO Pool!</h4>
                  <p className="text-xs text-emerald-100">Delivery and PACS pickup details sent to your registered mobile number.</p>
                </div>
              </div>
              <span className="px-3 py-1 bg-white/20 text-white font-bold text-xs rounded-lg">Reserved</span>
            </div>
          )}

          {/* Pools Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {pools.map((pool) => (
              <div
                key={pool.id}
                className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-5 flex flex-col justify-between"
              >
                <div className="space-y-4">
                  <div className="flex justify-between items-start">
                    <span className="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded bg-emerald-100 text-emerald-800">
                      {pool.type}
                    </span>
                    <span className="text-xs font-bold text-red-600 bg-red-50 px-2 py-0.5 rounded border border-red-100">
                      {pool.deadline}
                    </span>
                  </div>

                  <div>
                    <h3 className="font-black text-slate-900 text-base leading-tight">
                      {pool.title}
                    </h3>
                    <p className="text-xs text-slate-500 mt-1 font-semibold">
                      Organized by {pool.fpoName} • {pool.location}
                    </p>
                  </div>

                  {/* Pricing Comparison */}
                  <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-100 space-y-2">
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-400">Retail Market Price:</span>
                      <span className="line-through text-slate-400 font-semibold">{pool.retailMarketRate}</span>
                    </div>
                    <div className="flex justify-between text-xs items-center">
                      <span className="font-bold text-slate-700">FPO Group Rate:</span>
                      <span className="text-base font-black text-emerald-700">{pool.discountedFpoRate}</span>
                    </div>
                    <div className="pt-1.5 border-t border-slate-200 text-center">
                      <span className="text-[11px] font-black text-emerald-800 bg-emerald-100 px-2.5 py-1 rounded-md inline-block">
                        💰 {pool.savingsPerFarmer}
                      </span>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs font-bold">
                      <span className="text-slate-600">{pool.currentCommitted} / {pool.targetQuantity}</span>
                      <span className="text-emerald-700">{pool.percentFulfilled}% Committed</span>
                    </div>
                    <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                      <div
                        className="bg-emerald-600 h-full rounded-full transition-all duration-500"
                        style={{ width: `${pool.percentFulfilled}%` }}
                      />
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => handleJoinPool(pool.id)}
                  className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-2 active:scale-98"
                >
                  <Plus className="w-4 h-4" />
                  <span>Commit My Farm Quantity</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MODAL: ADD MACHINE FOR RENT */}
      {showAddMachineModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 space-y-6 shadow-2xl border border-slate-100 animate-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Tractor className="w-5 h-5 text-emerald-600" />
                <h3 className="font-black text-slate-900 text-lg">List Your Machine for Rent</h3>
              </div>
              <button
                onClick={() => setShowAddMachineModal(false)}
                className="p-2 hover:bg-slate-100 rounded-full text-slate-400 hover:text-slate-600 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddMachineSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Equipment Name & Model *</label>
                <input
                  type="text"
                  placeholder="e.g. John Deere 5050D Tractor (50 HP)"
                  value={newMachine.name}
                  onChange={(e) => setNewMachine({ ...newMachine, name: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-500 font-medium"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Category *</label>
                  <select
                    value={newMachine.category}
                    onChange={(e) => setNewMachine({ ...newMachine, category: e.target.value as any })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-500 font-medium"
                  >
                    {['Tractor', 'Harvester', 'Drone Sprayer', 'Rotavator', 'Seeder/Planter', 'Solar Pump', 'Thresher'].map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Owner Name *</label>
                  <input
                    type="text"
                    placeholder="Your Full Name"
                    value={newMachine.ownerName}
                    onChange={(e) => setNewMachine({ ...newMachine, ownerName: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-500 font-medium"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Contact Phone *</label>
                  <input
                    type="tel"
                    placeholder="+91 98XXX XXXXX"
                    value={newMachine.phone}
                    onChange={(e) => setNewMachine({ ...newMachine, phone: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-500 font-medium"
                    required
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Village / Taluka *</label>
                  <input
                    type="text"
                    placeholder="e.g. Pimpalgaon, Nashik"
                    value={newMachine.village}
                    onChange={(e) => setNewMachine({ ...newMachine, village: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-500 font-medium"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Rate Per Hour (₹)</label>
                  <input
                    type="number"
                    placeholder="650"
                    value={newMachine.ratePerHour}
                    onChange={(e) => setNewMachine({ ...newMachine, ratePerHour: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-500 font-medium"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Rate Per Acre (₹)</label>
                  <input
                    type="number"
                    placeholder="1100"
                    value={newMachine.ratePerAcre}
                    onChange={(e) => setNewMachine({ ...newMachine, ratePerAcre: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-500 font-medium"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Machinery Attachments & Specs</label>
                <textarea
                  placeholder="e.g. Includes 7-foot rotavator, fuel included/excluded, operator provided..."
                  value={newMachine.specs}
                  onChange={(e) => setNewMachine({ ...newMachine, specs: e.target.value })}
                  rows={2}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-500 font-medium resize-none"
                />
              </div>

              <div className="pt-2 flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowAddMachineModal(false)}
                  className="flex-1 py-2.5 bg-slate-100 text-slate-700 font-bold rounded-xl hover:bg-slate-200 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl shadow-md transition-all"
                >
                  Publish Listing
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default CommunityHub;
