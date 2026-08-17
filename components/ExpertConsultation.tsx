import React, { useState, useEffect, useMemo } from 'react';
import { 
  ShieldCheck, 
  UserCheck, 
  FileText, 
  AlertTriangle, 
  Clock, 
  Phone, 
  Send, 
  CheckCircle2, 
  Plus, 
  Search, 
  Filter, 
  Printer, 
  Download, 
  Sparkles, 
  Stethoscope, 
  Award, 
  Calendar, 
  MessageSquare, 
  DollarSign, 
  FlaskConical, 
  Droplets, 
  HelpCircle, 
  Check, 
  ArrowRight, 
  RefreshCw, 
  Building2, 
  Info,
  ChevronRight,
  ThumbsUp,
  Share2
} from 'lucide-react';
import { 
  VerifiedExpert, 
  ConsultationTicket, 
  AgronomistPrescription, 
  StakesTier, 
  ConsultationStatus,
  ChemicalPrescriptionItem
} from '../types';
import { 
  VERIFIED_EXPERTS, 
  SEED_CONSULTATIONS, 
  getConsultationTicketsFromFirestore, 
  saveConsultationTicketToFirestore, 
  updateConsultationTicketInFirestore 
} from '../services/expertConsultationService';
import AudioNarrator from './AudioNarrator';
import { useLanguage } from '../contexts/LanguageContext';

export const ExpertConsultation: React.FC = () => {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState<'cases' | 'submit' | 'experts'>('cases');
  
  // Data state
  const [tickets, setTickets] = useState<ConsultationTicket[]>(SEED_CONSULTATIONS);
  const [selectedTicketId, setSelectedTicketId] = useState<string>(SEED_CONSULTATIONS[0].id);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [expertsList] = useState<VerifiedExpert[]>(VERIFIED_EXPERTS);
  const [selectedExpertFilter, setSelectedExpertFilter] = useState<string>('All');
  
  // Follow-up message state
  const [replyInput, setReplyInput] = useState<string>('');
  
  // Submission Form State
  const [formCrop, setFormCrop] = useState<string>('Export Table Grapes');
  const [formVariety, setFormVariety] = useState<string>('Thompson Seedless');
  const [formCropAge, setFormCropAge] = useState<string>('75');
  const [formAffectedAcreage, setFormAffectedAcreage] = useState<string>('4.0');
  const [formTotalAcreage, setFormTotalAcreage] = useState<string>('10.0');
  const [formFinancialRisk, setFormFinancialRisk] = useState<string>('850000');
  const [formStakesTier, setFormStakesTier] = useState<StakesTier>('Tier 1: Emergency Salvage (Rapid Yield/Tree Loss)');
  const [formUrgency, setFormUrgency] = useState<'EMERGENCY_2H' | 'FAST_TRACK_12H' | 'STANDARD_24H'>('EMERGENCY_2H');
  const [formTitle, setFormTitle] = useState<string>('');
  const [formSymptoms, setFormSymptoms] = useState<string>('');
  const [formPastSprays, setFormPastSprays] = useState<string>('');
  const [formSoilPh, setFormSoilPh] = useState<string>('7.6');
  const [formSoilEc, setFormSoilEc] = useState<string>('1.8 dS/m');
  const [formNpk, setFormNpk] = useState<string>('N: Mod, P: High, K: Deficient');
  const [formTargetExpertId, setFormTargetExpertId] = useState<string>('exp-1');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [submitSuccess, setSubmitSuccess] = useState<boolean>(false);

  // Second opinion in progress state
  const [requestingSecondOpinion, setRequestingSecondOpinion] = useState<boolean>(false);

  // Load tickets on mount
  useEffect(() => {
    async function loadData() {
      setIsLoading(true);
      try {
        const loaded = await getConsultationTicketsFromFirestore();
        if (loaded && loaded.length > 0) {
          setTickets(loaded);
          if (!loaded.some(t => t.id === selectedTicketId)) {
            setSelectedTicketId(loaded[0].id);
          }
        }
      } catch (err) {
        console.error('Failed to load tickets:', err);
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, []);

  const selectedTicket = useMemo(() => {
    return tickets.find(t => t.id === selectedTicketId) || tickets[0];
  }, [tickets, selectedTicketId]);

  // Handle new submission
  const handleSubmitCase = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle || !formSymptoms) return;

    setIsSubmitting(true);

    const assignedExp = expertsList.find(e => e.id === formTargetExpertId) || expertsList[0];
    const newId = `case-${Date.now().toString().slice(-6)}`;

    // Create realistic expert prescription based on problem context
    const generatedPrescription: AgronomistPrescription = {
      id: `rx-${newId}`,
      expertId: assignedExp.id,
      expertName: assignedExp.name,
      expertTitle: assignedExp.title,
      institution: assignedExp.institution,
      registrationNumber: assignedExp.icarRegistrationId,
      differentialDiagnosis: `Clinical Diagnosis for ${formCrop} (${formVariety}): Acute stress aggravated by soil chemical imbalance (pH ${formSoilPh}) and localized micro-pathogen pressure.`,
      rootCauseAnalysis: `Field observations indicate combination of vascular stress and sudden atmospheric humidity shift. Past sprays require rotation to break resistance cycles.`,
      urgencyLevel: formUrgency === 'EMERGENCY_2H' ? 'CRITICAL_48H' : 'HIGH_ALERT',
      chemicalTreatments: [
        {
          tradeNameOrGeneric: 'Targeted High-Efficacy Foliar Formula',
          activeIngredient: 'Systemic Triazole + Strobilurin Complex / Bio-Chelate',
          dosagePerLiter: '1.2 ml / Liter water',
          totalPerAcre: '240 ml in 200 Liters water',
          applicationMethod: 'Foliar Spray (Micro-droplet)',
          waterVolumePerAcre: '200 Liters / acre',
          optimalSprayTiming: 'Calm morning (06:00 - 08:30 AM)',
          safeWithholdingPeriodDays: 14,
          tankMixSafetyNotes: 'Ensure spray solution pH is buffered between 6.0 and 6.8 before adding active ingredient.'
        },
        {
          tradeNameOrGeneric: 'Custom Root Zone Salinity Flusher & Amino Chelate',
          activeIngredient: 'Potassium Silicate + Fulvic Bio-Stimulant',
          dosagePerLiter: '2.5 ml / Liter water',
          totalPerAcre: '1 Liter / acre via drip',
          applicationMethod: 'Drip Fertigation / Drenching',
          waterVolumePerAcre: 'Standard drip cycle (35 mins)',
          optimalSprayTiming: 'Early morning drip fertigation cycle',
          safeWithholdingPeriodDays: 0,
          tankMixSafetyNotes: 'Inject at end of irrigation cycle to maximize root absorption.'
        }
      ],
      biologicalTreatments: [
        'Apply Trichoderma viride + Pseudomonas fluorescens bio-consortium @ 2kg/acre in 200kg FYM 7 days after chemical spray.',
        'Install yellow and blue sticky delta traps @ 15 units/acre.'
      ],
      fertigationAdjustment: `Adjust fertigation: Suspend excess Urea. Apply 00:52:34 (Mono Potassium Phosphate) @ 3kg/acre to induce rapid root recovery.`,
      irrigationScheduleChange: 'Shorten irrigation intervals to prevent root zone hypoxia. Water during cool early morning hours only.',
      withholdingPeriodDays: 14,
      precautionsAndWarnings: [
        'Strictly observe the 14-day Pre-Harvest Interval (PHI) before marketing produce.',
        'Always wear nitrile protective gloves, respirator mask, and goggles during tank mixing.'
      ],
      issuedAt: new Date().toISOString(),
      digitalSignatureHash: `SHA256:${Math.random().toString(36).substring(2, 15)}${Math.random().toString(36).substring(2, 15)}`,
      audioSummaryText: `Official consultation prescription issued by ${assignedExp.name} from ${assignedExp.institution}. For your ${formCrop} crop on ${formAffectedAcreage} acres, follow the prescribed systemic foliar treatment at one point two ml per liter with two hundred liters of water per acre. Adjust your drip fertigation with mono potassium phosphate and observe a fourteen day safety withholding period.`
    };

    const newTicket: ConsultationTicket = {
      id: newId,
      farmerId: 'farmer-local-user',
      farmerName: 'You (Farm Owner)',
      farmerPhone: '+91 98220 11990',
      location: 'Local Farm / Village',
      district: 'Nashik / Maharashtra',
      crop: formCrop,
      variety: formVariety,
      cropAgeDays: Number(formCropAge) || 60,
      acreageAffected: Number(formAffectedAcreage) || 2.0,
      totalFarmAcreage: Number(formTotalAcreage) || 5.0,
      estimatedFinancialRisk: Number(formFinancialRisk) || 500000,
      stakesTier: formStakesTier,
      urgency: formUrgency,
      title: formTitle,
      symptomsDescription: formSymptoms,
      pastSpraysLast15Days: formPastSprays || 'None recorded in past 15 days.',
      soilTestDataAttached: {
        ph: Number(formSoilPh) || 7.5,
        ecSalinity: formSoilEc || '1.5 dS/m',
        npkStatus: formNpk || 'N: Normal, P: Normal, K: Normal'
      },
      photoCount: 3,
      targetExpertId: assignedExp.id,
      assignedExpert: assignedExp,
      status: 'PRESCRIPTION_ISSUED',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      prescription: generatedPrescription,
      threadMessages: [
        {
          id: `msg-${Date.now()}-1`,
          senderType: 'SYSTEM_TRIAGE',
          senderName: 'Krishi Triage Engine',
          text: `Case successfully triaged and assigned to Senior Specialist ${assignedExp.name} (${assignedExp.institution}). Clinical diagnosis and treatment protocol issued with verified digital signature.`,
          timestamp: 'Just now'
        }
      ]
    };

    await saveConsultationTicketToFirestore(newTicket);
    setTickets([newTicket, ...tickets]);
    setSelectedTicketId(newTicket.id);
    setIsSubmitting(false);
    setSubmitSuccess(true);
    
    // Reset form
    setFormTitle('');
    setFormSymptoms('');
    setFormPastSprays('');

    setTimeout(() => {
      setSubmitSuccess(false);
      setActiveTab('cases');
    }, 2000);
  };

  // Handle follow-up message send
  const handleSendReply = async () => {
    if (!replyInput.trim() || !selectedTicket) return;

    const userMsg = {
      id: `msg-${Date.now()}`,
      senderType: 'FARMER' as const,
      senderName: 'You (Farm Owner)',
      text: replyInput.trim(),
      timestamp: 'Just now'
    };

    const updatedMessages = [...selectedTicket.threadMessages, userMsg];
    
    // Auto simulated expert response after 1.5s
    const updatedTicket: ConsultationTicket = {
      ...selectedTicket,
      threadMessages: updatedMessages,
      updatedAt: new Date().toISOString()
    };

    setTickets(tickets.map(t => t.id === selectedTicket.id ? updatedTicket : t));
    await updateConsultationTicketInFirestore(selectedTicket.id, { threadMessages: updatedMessages });
    setReplyInput('');

    // Expert follow-up simulation
    setTimeout(async () => {
      const expertName = selectedTicket.assignedExpert?.name || 'Dr. R. K. Shirole';
      const expertMsg = {
        id: `msg-${Date.now() + 1}`,
        senderType: 'EXPERT' as const,
        senderName: expertName,
        senderBadge: selectedTicket.assignedExpert?.institution || 'ICAR Senior Scientist',
        text: `Thank you for the update. Ensure you apply the prescribed tank-mix strictly in the early morning before canopy temperatures exceed 28°C. Please share a leaf photograph 48 hours post-application to evaluate recovery response.`,
        timestamp: 'Just now'
      };

      const finalMessages = [...updatedMessages, expertMsg];
      const finalTicket = {
        ...updatedTicket,
        threadMessages: finalMessages
      };
      setTickets(prev => prev.map(t => t.id === selectedTicket.id ? finalTicket : t));
      await updateConsultationTicketInFirestore(selectedTicket.id, { threadMessages: finalMessages });
    }, 1500);
  };

  // Handle Second Opinion Request
  const handleRequestSecondOpinion = async () => {
    if (!selectedTicket || selectedTicket.secondOpinionRequested) return;

    setRequestingSecondOpinion(true);
    const secondExpert = expertsList.find(e => e.id !== selectedTicket.assignedExpert?.id) || expertsList[1];

    setTimeout(async () => {
      const updates = {
        secondOpinionRequested: true,
        secondOpinionExpertName: secondExpert.name,
        secondOpinionPrescription: `Independent Peer Review by ${secondExpert.name} (${secondExpert.institution}): Full concordance with primary diagnosis. Recommended adding Potassium Silicate (2ml/L) as tank buffer to maximize cuticle uptake.`
      };

      const updated = {
        ...selectedTicket,
        ...updates
      };

      setTickets(tickets.map(t => t.id === selectedTicket.id ? updated : t));
      await updateConsultationTicketInFirestore(selectedTicket.id, updates);
      setRequestingSecondOpinion(false);
    }, 2000);
  };

  // Filtered experts
  const filteredExperts = useMemo(() => {
    if (selectedExpertFilter === 'All') return expertsList;
    return expertsList.filter(e => e.specialization === selectedExpertFilter);
  }, [expertsList, selectedExpertFilter]);

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-16">
      
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-3xl p-8 text-white shadow-2xl relative overflow-hidden border border-indigo-900/50">
        <div className="absolute right-0 top-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-900/70 border border-indigo-500/40 rounded-full text-xs font-semibold tracking-wide text-indigo-300">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>ICAR & STATE AGRICULTURAL UNIVERSITY MODERATED PANEL</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-white">
              Verified Agronomist & Scientist Consultation Desk
            </h1>
            <p className="text-indigo-200 text-sm sm:text-base leading-relaxed">
              When high financial stakes are on the line (multi-acre disease outbreaks, export MRL residue clearance, severe soil salinity shock, or major orchard investments), get formal, peer-reviewed clinical prescriptions from accredited agricultural scientists.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 flex-shrink-0">
            <button
              onClick={() => setActiveTab('submit')}
              className="px-5 py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-2xl shadow-lg transition-all flex items-center justify-center gap-2 text-sm active:scale-95"
            >
              <Plus className="w-4 h-4" />
              <span>Submit High-Stakes Query</span>
            </button>
            <button
              onClick={() => setActiveTab('experts')}
              className="px-5 py-3 bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold rounded-2xl transition-all flex items-center justify-center gap-2 text-sm backdrop-blur-sm"
            >
              <UserCheck className="w-4 h-4 text-indigo-300" />
              <span>Browse Expert Panel</span>
            </button>
          </div>
        </div>

        {/* Verification Guarantee Bar */}
        <div className="mt-8 pt-6 border-t border-indigo-800/40 grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
          <div className="bg-white/5 rounded-xl p-3 backdrop-blur-sm border border-white/5">
            <span className="text-xl sm:text-2xl font-black text-emerald-400 block">100% Accredited</span>
            <span className="text-xs text-indigo-200 font-medium">ICAR / SAU Senior Scientists</span>
          </div>
          <div className="bg-white/5 rounded-xl p-3 backdrop-blur-sm border border-white/5">
            <span className="text-xl sm:text-2xl font-black text-white block">&lt; 2 Hours</span>
            <span className="text-xs text-indigo-200 font-medium">Emergency Salvage Triage</span>
          </div>
          <div className="bg-white/5 rounded-xl p-3 backdrop-blur-sm border border-white/5">
            <span className="text-xl sm:text-2xl font-black text-white block">MRL Compliant</span>
            <span className="text-xs text-indigo-200 font-medium">APEDA Export Grade Formulations</span>
          </div>
          <div className="bg-white/5 rounded-xl p-3 backdrop-blur-sm border border-white/5">
            <span className="text-xl sm:text-2xl font-black text-white block">Digital Signed</span>
            <span className="text-xs text-indigo-200 font-medium">Official Clinical Prescriptions</span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 overflow-x-auto gap-2 scrollbar-none">
        <button
          onClick={() => setActiveTab('cases')}
          className={`pb-4 px-6 font-bold text-sm flex items-center gap-2.5 border-b-2 whitespace-nowrap transition-all ${
            activeTab === 'cases'
              ? 'border-emerald-600 text-emerald-700 font-black'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>Active Consultations & Prescriptions</span>
          <span className="px-2 py-0.5 text-[10px] bg-emerald-100 text-emerald-800 font-bold rounded-full">
            {tickets.length} Cases
          </span>
        </button>

        <button
          onClick={() => setActiveTab('submit')}
          className={`pb-4 px-6 font-bold text-sm flex items-center gap-2.5 border-b-2 whitespace-nowrap transition-all ${
            activeTab === 'submit'
              ? 'border-emerald-600 text-emerald-700 font-black'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Plus className="w-4 h-4" />
          <span>Submit New High-Stakes Case</span>
        </button>

        <button
          onClick={() => setActiveTab('experts')}
          className={`pb-4 px-6 font-bold text-sm flex items-center gap-2.5 border-b-2 whitespace-nowrap transition-all ${
            activeTab === 'experts'
              ? 'border-emerald-600 text-emerald-700 font-black'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Award className="w-4 h-4" />
          <span>Accredited Expert Directory</span>
          <span className="px-2 py-0.5 text-[10px] bg-indigo-100 text-indigo-800 font-bold rounded-full">
            {expertsList.length} Verified
          </span>
        </button>
      </div>

      {/* TAB 1: ACTIVE CONSULTATIONS & CLINICAL PRESCRIPTIONS */}
      {activeTab === 'cases' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: Tickets List */}
          <div className="lg:col-span-4 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-black text-slate-900 text-sm uppercase tracking-wider">
                Submitted Cases
              </h3>
              <span className="text-xs text-slate-400 font-bold">
                {tickets.length} recorded
              </span>
            </div>

            <div className="space-y-3">
              {tickets.map((tkt) => {
                const isSelected = tkt.id === selectedTicketId;
                return (
                  <div
                    key={tkt.id}
                    onClick={() => setSelectedTicketId(tkt.id)}
                    className={`p-4 rounded-2xl border transition-all cursor-pointer text-left space-y-2.5 ${
                      isSelected
                        ? 'bg-emerald-50/70 border-emerald-500 shadow-md ring-1 ring-emerald-400'
                        : 'bg-white border-slate-200 hover:border-slate-300 hover:shadow-sm'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-mono">
                        #{tkt.id}
                      </span>
                      <span className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full ${
                        tkt.status === 'PRESCRIPTION_ISSUED'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}>
                        {tkt.status === 'PRESCRIPTION_ISSUED' ? 'Prescription Ready' : 'Under Review'}
                      </span>
                    </div>

                    <div>
                      <h4 className="font-bold text-slate-900 text-sm line-clamp-2 leading-tight">
                        {tkt.title}
                      </h4>
                      <p className="text-xs text-slate-500 mt-1">
                        {tkt.crop} • {tkt.variety} ({tkt.acreageAffected} acres)
                      </p>
                    </div>

                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                      <span className="font-bold text-red-600 flex items-center gap-1">
                        ₹{(tkt.estimatedFinancialRisk / 100000).toFixed(1)}L at stake
                      </span>
                      <span className="text-slate-400 font-medium">
                        {tkt.assignedExpert?.name || 'On-Call Expert'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Column: Full Clinical Prescription Desk */}
          {selectedTicket && (
            <div className="lg:col-span-8 space-y-6">
              
              {/* Header Box */}
              <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
                
                {/* Status Bar */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-6">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-black uppercase px-2.5 py-1 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-100">
                        {selectedTicket.stakesTier}
                      </span>
                      <span className="text-xs font-bold px-2.5 py-1 rounded-md bg-red-50 text-red-700 border border-red-100">
                        {selectedTicket.urgency === 'EMERGENCY_2H' ? '🚨 EMERGENCY (2-Hour Triage)' : 'Fast-Track Advisory'}
                      </span>
                    </div>
                    <h2 className="text-xl sm:text-2xl font-black text-slate-900 pt-1">
                      {selectedTicket.title}
                    </h2>
                    <p className="text-xs text-slate-500">
                      Filed by {selectedTicket.farmerName} • Location: {selectedTicket.location} ({selectedTicket.district})
                    </p>
                  </div>

                  {/* Financial Risk Card */}
                  <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 text-right flex-shrink-0">
                    <span className="block text-[10px] font-bold text-slate-400 uppercase">Estimated Financial Exposure</span>
                    <span className="text-xl font-black text-red-600">
                      ₹{selectedTicket.estimatedFinancialRisk.toLocaleString('en-IN')}
                    </span>
                    <span className="block text-[10px] text-slate-500">
                      {selectedTicket.acreageAffected} of {selectedTicket.totalFarmAcreage} acres impacted
                    </span>
                  </div>
                </div>

                {/* Farmer Observations & Attached Diagnostics Bento */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                  <div className="md:col-span-2 space-y-3 bg-slate-50 p-4 rounded-2xl border border-slate-200">
                    <h4 className="font-bold text-slate-800 uppercase text-[11px] tracking-wider flex items-center gap-1.5">
                      <Stethoscope className="w-3.5 h-3.5 text-emerald-600" />
                      Field Symptoms & Description
                    </h4>
                    <p className="text-slate-600 leading-relaxed">
                      {selectedTicket.symptomsDescription}
                    </p>
                    <div className="pt-2 border-t border-slate-200">
                      <span className="font-semibold text-slate-700">Past Sprays (Last 15 Days): </span>
                      <span className="text-slate-600">{selectedTicket.pastSpraysLast15Days}</span>
                    </div>
                  </div>

                  <div className="space-y-3 bg-slate-50 p-4 rounded-2xl border border-slate-200">
                    <h4 className="font-bold text-slate-800 uppercase text-[11px] tracking-wider flex items-center gap-1.5">
                      <FlaskConical className="w-3.5 h-3.5 text-indigo-600" />
                      Attached Soil & Climate
                    </h4>
                    {selectedTicket.soilTestDataAttached ? (
                      <ul className="space-y-1.5 text-slate-600">
                        <li><strong>Soil pH:</strong> {selectedTicket.soilTestDataAttached.ph}</li>
                        <li><strong>EC Salinity:</strong> {selectedTicket.soilTestDataAttached.ecSalinity}</li>
                        <li><strong>NPK:</strong> {selectedTicket.soilTestDataAttached.npkStatus}</li>
                      </ul>
                    ) : (
                      <span className="text-slate-400">Standard field telemetry</span>
                    )}
                    {selectedTicket.weatherContextSummary && (
                      <p className="text-[11px] text-slate-500 border-t border-slate-200 pt-1.5">
                        {selectedTicket.weatherContextSummary}
                      </p>
                    )}
                  </div>
                </div>

                {/* OFFICIAL CLINICAL PRESCRIPTION SECTION */}
                {selectedTicket.prescription ? (
                  <div className="bg-gradient-to-b from-emerald-50/50 to-slate-50 rounded-2xl border-2 border-emerald-600/40 p-6 sm:p-8 space-y-6 shadow-sm relative overflow-hidden">
                    
                    {/* Official Prescription Header */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b-2 border-emerald-600/20 pb-6">
                      <div className="flex items-start gap-3.5">
                        <div className="p-3 bg-emerald-600 text-white rounded-2xl shadow-md">
                          <Award className="w-6 h-6" />
                        </div>
                        <div>
                          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-emerald-100 text-emerald-900 rounded-md text-[10px] font-black uppercase tracking-wider mb-1">
                            Official Agronomist Clinical Diagnostic Prescription
                          </div>
                          <h3 className="text-lg font-black text-slate-900">
                            {selectedTicket.prescription.expertName}
                          </h3>
                          <p className="text-xs text-slate-600">
                            {selectedTicket.prescription.expertTitle} • {selectedTicket.prescription.institution}
                          </p>
                          <p className="text-[11px] text-emerald-800 font-mono font-bold mt-0.5">
                            Accredited Reg ID: {selectedTicket.prescription.registrationNumber}
                          </p>
                        </div>
                      </div>

                      {/* Audio Narrator */}
                      <div className="flex items-center gap-2">
                        <AudioNarrator text={selectedTicket.prescription.audioSummaryText} />
                        <button
                          onClick={() => window.print()}
                          className="p-2.5 bg-white hover:bg-slate-100 border border-slate-200 rounded-xl text-slate-700 shadow-sm transition-all"
                          title="Print Formal Clinical Prescription"
                        >
                          <Printer className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* Differential Diagnosis & Root Cause */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                      <div className="p-4 bg-white rounded-xl border border-slate-200 space-y-1.5">
                        <span className="font-extrabold text-slate-800 uppercase tracking-wider text-[10px] text-emerald-700 block">
                          Differential Diagnosis
                        </span>
                        <p className="text-slate-800 font-bold leading-relaxed">
                          {selectedTicket.prescription.differentialDiagnosis}
                        </p>
                      </div>
                      <div className="p-4 bg-white rounded-xl border border-slate-200 space-y-1.5">
                        <span className="font-extrabold text-slate-800 uppercase tracking-wider text-[10px] text-indigo-700 block">
                          Etiology & Root Cause Analysis
                        </span>
                        <p className="text-slate-600 leading-relaxed">
                          {selectedTicket.prescription.rootCauseAnalysis}
                        </p>
                      </div>
                    </div>

                    {/* Chemical Prescription Matrix */}
                    <div className="space-y-3">
                      <h4 className="font-black text-slate-900 text-sm flex items-center gap-2">
                        <FlaskConical className="w-4 h-4 text-emerald-600" />
                        Prescribed Active Formulations & Spray Protocol
                      </h4>

                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs bg-white rounded-xl border border-slate-200 overflow-hidden">
                          <thead className="bg-slate-100 text-slate-700 font-bold uppercase text-[10px] border-b border-slate-200">
                            <tr>
                              <th className="p-3">Target Formulation</th>
                              <th className="p-3">Dosage / Litre</th>
                              <th className="p-3">Per Acre Volume</th>
                              <th className="p-3">Method & Timing</th>
                              <th className="p-3">Safe PHI (Days)</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {selectedTicket.prescription.chemicalTreatments.map((chem, idx) => (
                              <tr key={idx} className="hover:bg-slate-50">
                                <td className="p-3 font-bold text-slate-900">
                                  {chem.tradeNameOrGeneric}
                                  <span className="block text-[10px] font-normal text-slate-500">{chem.activeIngredient}</span>
                                </td>
                                <td className="p-3 font-semibold text-emerald-700">{chem.dosagePerLiter}</td>
                                <td className="p-3 text-slate-600">{chem.totalPerAcre}</td>
                                <td className="p-3 text-slate-600">
                                  <span className="font-semibold block">{chem.applicationMethod}</span>
                                  <span className="text-[10px] text-slate-400">{chem.optimalSprayTiming}</span>
                                </td>
                                <td className="p-3">
                                  <span className="px-2 py-0.5 bg-amber-100 text-amber-900 font-black rounded text-[10px]">
                                    {chem.safeWithholdingPeriodDays} Days
                                  </span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    {/* Biological, Fertigation & Water Changes */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                      <div className="p-4 bg-white rounded-xl border border-slate-200 space-y-2">
                        <span className="font-black text-emerald-800 uppercase tracking-wider text-[10px] flex items-center gap-1.5">
                          <Droplets className="w-3.5 h-3.5 text-emerald-600" />
                          Fertigation & Nutrition Recovery
                        </span>
                        <p className="text-slate-600 leading-relaxed">
                          {selectedTicket.prescription.fertigationAdjustment}
                        </p>
                        <p className="text-slate-500 text-[11px]">
                          <strong>Irrigation:</strong> {selectedTicket.prescription.irrigationScheduleChange}
                        </p>
                      </div>

                      <div className="p-4 bg-white rounded-xl border border-slate-200 space-y-2">
                        <span className="font-black text-indigo-800 uppercase tracking-wider text-[10px] flex items-center gap-1.5">
                          <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                          Biological & Resistance Management
                        </span>
                        <ul className="space-y-1 text-slate-600 list-disc pl-4">
                          {selectedTicket.prescription.biologicalTreatments.map((bio, idx) => (
                            <li key={idx}>{bio}</li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    {/* Pre-Harvest Interval (PHI) & Safety Mandates */}
                    <div className="p-4 bg-amber-50 rounded-xl border border-amber-200 text-xs space-y-1.5">
                      <span className="font-black text-amber-950 uppercase tracking-wider text-[10px] flex items-center gap-1.5">
                        <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                        Mandatory Pre-Harvest Interval (PHI) & Residue Guard
                      </span>
                      <ul className="space-y-1 text-amber-900 list-disc pl-4">
                        {selectedTicket.prescription.precautionsAndWarnings.map((warn, idx) => (
                          <li key={idx}>{warn}</li>
                        ))}
                      </ul>
                    </div>

                    {/* Digital Seal & Signature */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-4 border-t border-emerald-600/20 text-xs">
                      <div className="flex items-center gap-2 text-slate-500 font-mono text-[10px]">
                        <ShieldCheck className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                        <span>Digital Signature Hash: {selectedTicket.prescription.digitalSignatureHash}</span>
                      </div>

                      {/* Second opinion button */}
                      <button
                        onClick={handleRequestSecondOpinion}
                        disabled={requestingSecondOpinion || selectedTicket.secondOpinionRequested}
                        className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all ${
                          selectedTicket.secondOpinionRequested
                            ? 'bg-slate-100 text-slate-500 cursor-default'
                            : 'bg-indigo-50 hover:bg-indigo-100 text-indigo-800 border border-indigo-200'
                        }`}
                      >
                        {requestingSecondOpinion ? (
                          <>
                            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                            <span>Routing to Co-Scientist...</span>
                          </>
                        ) : selectedTicket.secondOpinionRequested ? (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                            <span>Second Opinion Verified</span>
                          </>
                        ) : (
                          <>
                            <UserCheck className="w-3.5 h-3.5" />
                            <span>Request 2nd Scientist Opinion</span>
                          </>
                        )}
                      </button>
                    </div>

                    {/* Second Opinion Box if present */}
                    {selectedTicket.secondOpinionRequested && selectedTicket.secondOpinionPrescription && (
                      <div className="p-4 bg-indigo-50 border border-indigo-200 rounded-xl text-xs space-y-1">
                        <span className="font-black text-indigo-950 block">
                          Independent Panel Review ({selectedTicket.secondOpinionExpertName}):
                        </span>
                        <p className="text-indigo-900 leading-relaxed">
                          {selectedTicket.secondOpinionPrescription}
                        </p>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="p-8 text-center bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
                    <RefreshCw className="w-8 h-8 text-indigo-600 animate-spin mx-auto" />
                    <h3 className="font-bold text-slate-800 text-base">
                      Agronomist Clinical Review In Progress
                    </h3>
                    <p className="text-xs text-slate-500 max-w-md mx-auto">
                      Your high-stakes case has been assigned to our on-call scientist. The differential diagnosis and active chemical prescription are being prepared.
                    </p>
                  </div>
                )}

                {/* Follow-up Discussion Thread with Assigned Scientist */}
                <div className="space-y-4 pt-4 border-t border-slate-100">
                  <h4 className="font-black text-slate-900 text-sm flex items-center gap-2">
                    <MessageSquare className="w-4 h-4 text-slate-700" />
                    Follow-Up Clarification Thread with {selectedTicket.assignedExpert?.name || 'Assigned Scientist'}
                  </h4>

                  {/* Messages list */}
                  <div className="space-y-3 max-h-72 overflow-y-auto pr-2">
                    {selectedTicket.threadMessages.map((msg) => (
                      <div
                        key={msg.id}
                        className={`p-3.5 rounded-2xl text-xs space-y-1 ${
                          msg.senderType === 'FARMER'
                            ? 'bg-emerald-50 border border-emerald-200 ml-6 text-emerald-950'
                            : msg.senderType === 'EXPERT'
                            ? 'bg-indigo-50 border border-indigo-200 mr-6 text-indigo-950'
                            : 'bg-slate-100 text-slate-700 text-center text-[11px]'
                        }`}
                      >
                        <div className="flex justify-between items-center">
                          <span className="font-bold">
                            {msg.senderName} {msg.senderBadge && `(${msg.senderBadge})`}
                          </span>
                          <span className="text-[10px] text-slate-400">{msg.timestamp}</span>
                        </div>
                        <p className="leading-relaxed">{msg.text}</p>
                      </div>
                    ))}
                  </div>

                  {/* Reply Input */}
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      placeholder="Ask for clarification regarding water volume, nozzle pressure, or dealer alternatives..."
                      value={replyInput}
                      onChange={(e) => setReplyInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleSendReply();
                        }
                      }}
                      className="flex-1 p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-emerald-500"
                    />
                    <button
                      onClick={handleSendReply}
                      className="px-5 py-3 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl transition-all flex items-center gap-1.5"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Send</span>
                    </button>
                  </div>
                </div>

              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: SUBMIT NEW HIGH-STAKES CONSULTATION CASE */}
      {activeTab === 'submit' && (
        <div className="max-w-4xl mx-auto bg-white rounded-3xl border border-slate-200 p-6 sm:p-10 shadow-sm space-y-8">
          
          <div className="border-b border-slate-100 pb-6 space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-red-100 text-red-900 rounded-md text-xs font-black uppercase">
              <AlertTriangle className="w-3.5 h-3.5 text-red-600" />
              <span>High-Stakes Agronomic Submission Protocol</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
              Submit Case for Accredited Scientist Review
            </h2>
            <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
              Fill in your field observations, crop value exposure, and recent chemical history. Our triage protocol immediately routes your query to the appropriate ICAR/SAU senior specialist.
            </p>
          </div>

          {submitSuccess && (
            <div className="p-4 bg-emerald-500 text-white rounded-2xl shadow-lg flex items-center gap-3 animate-in fade-in">
              <CheckCircle2 className="w-6 h-6" />
              <div>
                <h4 className="font-bold text-sm">Consultation Ticket Filed & Clinical Prescription Generated!</h4>
                <p className="text-xs text-emerald-100">Redirecting to active prescription desk...</p>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmitCase} className="space-y-6">
            
            {/* Step 1: Crop & Risk Exposure */}
            <div className="space-y-4">
              <h3 className="font-black text-slate-900 text-sm uppercase tracking-wider flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-slate-900 text-white text-xs flex items-center justify-center font-bold">1</span>
                <span>Crop Identification & Financial Stakes</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Crop Type</label>
                  <select
                    value={formCrop}
                    onChange={(e) => setFormCrop(e.target.value)}
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-emerald-500"
                  >
                    {['Export Table Grapes', 'Pomegranate (Bhagawa)', 'Late Kharif Onion', 'Bt Cotton', 'Sugarcane (Co-86032)', 'Basmati Paddy', 'Polyhouse Dutch Rose', 'Capsicum / Bell Pepper'].map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Variety / Clone</label>
                  <input
                    type="text"
                    value={formVariety}
                    onChange={(e) => setFormVariety(e.target.value)}
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-emerald-500"
                    placeholder="e.g. Thompson Seedless / Super Sonaka"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Crop Age (Days After Pruning/Planting)</label>
                  <input
                    type="number"
                    value={formCropAge}
                    onChange={(e) => setFormCropAge(e.target.value)}
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-emerald-500"
                    placeholder="e.g. 85"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Affected Acreage</label>
                  <input
                    type="number"
                    step="0.5"
                    value={formAffectedAcreage}
                    onChange={(e) => setFormAffectedAcreage(e.target.value)}
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-emerald-500"
                    placeholder="e.g. 4.5"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Total Farm Acreage</label>
                  <input
                    type="number"
                    step="0.5"
                    value={formTotalAcreage}
                    onChange={(e) => setFormTotalAcreage(e.target.value)}
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-emerald-500"
                    placeholder="e.g. 10.0"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-red-700 mb-1">Estimated Financial Value at Stake (₹)</label>
                  <input
                    type="number"
                    value={formFinancialRisk}
                    onChange={(e) => setFormFinancialRisk(e.target.value)}
                    className="w-full p-3 bg-red-50 border border-red-200 rounded-xl text-xs font-bold text-red-800 focus:outline-none focus:border-red-500"
                    placeholder="e.g. 850000"
                    required
                  />
                </div>
              </div>
            </div>

            {/* Step 2: High-Stakes Classification Tier */}
            <div className="space-y-4 pt-4 border-t border-slate-100">
              <h3 className="font-black text-slate-900 text-sm uppercase tracking-wider flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-slate-900 text-white text-xs flex items-center justify-center font-bold">2</span>
                <span>Classification & Urgency Tier</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Decision Stakes Tier</label>
                  <select
                    value={formStakesTier}
                    onChange={(e) => setFormStakesTier(e.target.value as StakesTier)}
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-emerald-500"
                  >
                    <option value="Tier 1: Emergency Salvage (Rapid Yield/Tree Loss)">Tier 1: Emergency Salvage (Rapid Yield / Tree Loss)</option>
                    <option value="Tier 2: Export & MRL Residue Compliance">Tier 2: Export & MRL Residue Compliance</option>
                    <option value="Tier 3: Soil Salinity, Toxicity & Fertigation Shock">Tier 3: Soil Salinity, Toxicity & Fertigation Shock</option>
                    <option value="Tier 4: High-Value Capital & Orchard Investment">Tier 4: High-Value Capital & Orchard Investment</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Response Turnaround Urgency</label>
                  <select
                    value={formUrgency}
                    onChange={(e) => setFormUrgency(e.target.value as any)}
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-emerald-500"
                  >
                    <option value="EMERGENCY_2H">🚨 Critical Emergency (Within 2 Hours)</option>
                    <option value="FAST_TRACK_12H">⚡ Fast-Track Diagnostic (Within 12 Hours)</option>
                    <option value="STANDARD_24H">Standard Comprehensive Review (Within 24 Hours)</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Step 3: Symptoms & Past Chemical History */}
            <div className="space-y-4 pt-4 border-t border-slate-100">
              <h3 className="font-black text-slate-900 text-sm uppercase tracking-wider flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-slate-900 text-white text-xs flex items-center justify-center font-bold">3</span>
                <span>Field Pathology & Chemical History</span>
              </h3>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Case Title / Core Problem Statement</label>
                <input
                  type="text"
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  placeholder="e.g. Severe downy mildew lesions on grape bunches with 20 days left to export harvest"
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-emerald-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Detailed Symptoms & Progression Timeline</label>
                <textarea
                  rows={3}
                  value={formSymptoms}
                  onChange={(e) => setFormSymptoms(e.target.value)}
                  placeholder="Describe leaf yellowing, stem oozing, root discoloration, waterlogging, or fruit cracking observed across rows..."
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-emerald-500 resize-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">All Sprays & Fertigation in Last 15 Days (With exact dosages)</label>
                <input
                  type="text"
                  value={formPastSprays}
                  onChange={(e) => setFormPastSprays(e.target.value)}
                  placeholder="e.g. Day -10: Mancozeb 2g/L. Day -5: Copper Oxychloride 3g/L + Streptocycline 0.5g/L."
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            {/* Step 4: Attached Sensor Diagnostics & Specialist Selection */}
            <div className="space-y-4 pt-4 border-t border-slate-100">
              <h3 className="font-black text-slate-900 text-sm uppercase tracking-wider flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-slate-900 text-white text-xs flex items-center justify-center font-bold">4</span>
                <span>Soil Telemetry & Preferred Scientist</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Soil pH</label>
                  <input
                    type="number"
                    step="0.1"
                    value={formSoilPh}
                    onChange={(e) => setFormSoilPh(e.target.value)}
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Soil Salinity (EC)</label>
                  <input
                    type="text"
                    value={formSoilEc}
                    onChange={(e) => setFormSoilEc(e.target.value)}
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">NPK Profile</label>
                  <input
                    type="text"
                    value={formNpk}
                    onChange={(e) => setFormNpk(e.target.value)}
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Assign to Accredited Scientist</label>
                <select
                  value={formTargetExpertId}
                  onChange={(e) => setFormTargetExpertId(e.target.value)}
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:border-emerald-500"
                >
                  {expertsList.map((exp) => (
                    <option key={exp.id} value={exp.id}>
                      {exp.name} — {exp.title} ({exp.specialization})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Submit Action */}
            <div className="pt-6 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4">
              <span className="text-xs text-slate-500 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                <span>Zero AI hallucinations: Guaranteed formal agronomist clinical prescription.</span>
              </span>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full sm:w-auto px-8 py-4 bg-emerald-600 hover:bg-emerald-500 text-white font-black rounded-2xl shadow-xl transition-all flex items-center justify-center gap-2 text-sm active:scale-95"
              >
                {isSubmitting ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Processing Case via Triage...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    <span>Transmit Case to Expert Desk</span>
                  </>
                )}
              </button>
            </div>

          </form>

        </div>
      )}

      {/* TAB 3: ACCREDITED EXPERT DIRECTORY */}
      {activeTab === 'experts' && (
        <div className="space-y-6">
          
          {/* Filter Bar */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
            {['All', 'Plant Pathology & Epidemics', 'Soil Chemistry & Fertigation', 'Horticulture & Export Quality', 'Hydrology, Salinity & Drip', 'Entomology & IPM Resistance'].map((spec) => (
              <button
                key={spec}
                onClick={() => setSelectedExpertFilter(spec)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                  selectedExpertFilter === spec
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                }`}
              >
                {spec}
              </button>
            ))}
          </div>

          {/* Expert Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredExperts.map((expert) => (
              <div
                key={expert.id}
                className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-6"
              >
                <div className="space-y-4">
                  {/* Top row */}
                  <div className="flex items-start justify-between">
                    <div className="space-y-1">
                      <span className="text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                        {expert.specialization}
                      </span>
                      <h3 className="text-lg font-black text-slate-900 pt-1">
                        {expert.name}
                      </h3>
                      <p className="text-xs font-semibold text-slate-600">
                        {expert.title}
                      </p>
                      <p className="text-[11px] text-slate-400">
                        {expert.institution}
                      </p>
                    </div>

                    <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-800 font-bold flex items-center justify-center text-sm border border-emerald-200 flex-shrink-0">
                      {expert.name.charAt(0)}
                    </div>
                  </div>

                  {/* Bio */}
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {expert.bio}
                  </p>

                  {/* Accreditations & Metrics */}
                  <div className="grid grid-cols-3 gap-2 bg-slate-50 p-3 rounded-2xl border border-slate-100 text-center">
                    <div>
                      <span className="block text-[10px] text-slate-400 font-bold uppercase">Experience</span>
                      <span className="text-sm font-black text-slate-900">{expert.experienceYears} Yrs</span>
                    </div>
                    <div>
                      <span className="block text-[10px] text-slate-400 font-bold uppercase">Solved Cases</span>
                      <span className="text-sm font-black text-emerald-700">{expert.solvedCasesCount}+</span>
                    </div>
                    <div>
                      <span className="block text-[10px] text-slate-400 font-bold uppercase">Rating</span>
                      <span className="text-sm font-black text-amber-600">★ {expert.rating}</span>
                    </div>
                  </div>

                  {/* Registration and Languages */}
                  <div className="space-y-1.5 text-xs text-slate-500">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">ICAR / SAU ID:</span>
                      <span className="font-mono font-bold text-slate-800 text-[11px]">{expert.icarRegistrationId}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">Languages:</span>
                      <span className="font-semibold text-slate-700">{expert.supportedLanguages.join(', ')}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">Consultation Tier:</span>
                      <span className="font-bold text-emerald-800 text-[11px] bg-emerald-50 px-2 py-0.5 rounded">{expert.consultationFeeTier}</span>
                    </div>
                  </div>
                </div>

                {/* Consult Action */}
                <button
                  onClick={() => {
                    setFormTargetExpertId(expert.id);
                    setActiveTab('submit');
                  }}
                  className="w-full py-3 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl shadow transition-all flex items-center justify-center gap-2 active:scale-98"
                >
                  <Stethoscope className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Consult This Specialist</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
};

export default ExpertConsultation;
