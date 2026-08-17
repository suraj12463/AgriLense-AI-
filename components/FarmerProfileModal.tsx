import React, { useState, useEffect } from 'react';
import { 
  User, 
  X, 
  MapPin, 
  Sprout, 
  Layers, 
  Droplets, 
  Phone, 
  Mail, 
  Save, 
  Check, 
  Sparkles,
  Building,
  Sliders
} from 'lucide-react';
import { FarmerProfile } from '../types';

interface FarmerProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  onProfileUpdated?: (profile: FarmerProfile) => void;
}

const DEFAULT_PROFILE: FarmerProfile = {
  name: 'Gurpreet Singh',
  email: 'gurpreet.farm@agrolens.ai',
  farmName: 'Golden Fields Sustainable Agro',
  location: 'Ludhiana, Punjab, India',
  acres: 5.5,
  soilType: 'Loamy Soil',
  primaryCrops: ['Wheat (PBW-550)', 'Basmati Rice (Pusa 1121)', 'Mustard'],
  irrigationType: 'Micro-Drip & Canal Tube-well',
  phone: '+91 98765 43210'
};

const ALL_SOIL_TYPES = [
  'Alluvial Soil',
  'Black Soil',
  'Red Soil',
  'Loamy Soil',
  'Clayey Soil',
  'Sandy Soil',
  'Laterite Soil'
];

const POPULAR_CROPS = [
  'Wheat (HYV)',
  'Basmati Rice',
  'Maize / Corn',
  'Mustard',
  'Cotton',
  'Sugarcane',
  'Soybean',
  'Potato / Tomato',
  'Citrus / Orchard'
];

const FarmerProfileModal: React.FC<FarmerProfileModalProps> = ({ isOpen, onClose, onProfileUpdated }) => {
  const [profile, setProfile] = useState<FarmerProfile>(() => {
    const saved = localStorage.getItem('agrolens_farmer_profile');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return DEFAULT_PROFILE;
      }
    }
    return DEFAULT_PROFILE;
  });

  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    if (isSaved) {
      const timer = setTimeout(() => setIsSaved(false), 2500);
      return () => clearTimeout(timer);
    }
  }, [isSaved]);

  if (!isOpen) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem('agrolens_farmer_profile', JSON.stringify(profile));
    setIsSaved(true);
    if (onProfileUpdated) {
      onProfileUpdated(profile);
    }
  };

  const toggleCrop = (cropName: string) => {
    setProfile(prev => {
      const exists = prev.primaryCrops.includes(cropName);
      if (exists) {
        return { ...prev, primaryCrops: prev.primaryCrops.filter(c => c !== cropName) };
      } else {
        return { ...prev, primaryCrops: [...prev.primaryCrops, cropName] };
      }
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div 
        className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl border border-slate-200 overflow-hidden max-h-[90vh] flex flex-col"
        role="dialog"
        aria-labelledby="profile-modal-title"
      >
        {/* Header */}
        <div className="p-6 bg-gradient-to-r from-green-800 to-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/10 flex items-center justify-center border border-white/20">
              <User className="w-5 h-5 text-green-300" />
            </div>
            <div>
              <span className="text-[10px] uppercase tracking-widest font-mono text-green-300 font-bold block">
                Chapter 34: Farmer Identity & Farm Schema
              </span>
              <h2 id="profile-modal-title" className="text-xl font-bold">
                Farmer Profile & Agronomic Holdings
              </h2>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close profile modal"
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 transition-colors text-slate-300 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSave} className="p-6 md:p-8 space-y-6 overflow-y-auto flex-1 text-xs">
          
          {/* Identity Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="font-bold text-slate-700 block">Farmer / Operator Name</label>
              <input
                type="text"
                value={profile.name}
                onChange={e => setProfile({ ...profile, name: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500 font-medium text-slate-800"
                required
              />
            </div>
            <div className="space-y-1.5">
              <label className="font-bold text-slate-700 block">Registered Farm Name</label>
              <input
                type="text"
                value={profile.farmName}
                onChange={e => setProfile({ ...profile, farmName: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500 font-medium text-slate-800"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-1.5 md:col-span-2">
              <label className="font-bold text-slate-700 block flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-slate-400" /> Farm Location / District
              </label>
              <input
                type="text"
                value={profile.location}
                onChange={e => setProfile({ ...profile, location: e.target.value })}
                placeholder="e.g. Ludhiana, Punjab"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500 font-medium text-slate-800"
                required
              />
            </div>
            <div className="space-y-1.5">
              <label className="font-bold text-slate-700 block">Total Land Area (Acres)</label>
              <input
                type="number"
                step="0.1"
                value={profile.acres}
                onChange={e => setProfile({ ...profile, acres: parseFloat(e.target.value) || 1 })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500 font-medium text-slate-800"
                required
              />
            </div>
          </div>

          {/* Soil & Irrigation */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
            <div className="space-y-1.5">
              <label className="font-bold text-slate-700 block flex items-center gap-1">
                <Layers className="w-3.5 h-3.5 text-amber-600" /> Soil Classification
              </label>
              <select
                value={profile.soilType}
                onChange={e => setProfile({ ...profile, soilType: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500"
              >
                {ALL_SOIL_TYPES.map(s => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="font-bold text-slate-700 block flex items-center gap-1">
                <Droplets className="w-3.5 h-3.5 text-blue-600" /> Primary Irrigation System
              </label>
              <input
                type="text"
                value={profile.irrigationType}
                onChange={e => setProfile({ ...profile, irrigationType: e.target.value })}
                placeholder="e.g. Micro-Drip / Canal"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500"
              />
            </div>
          </div>

          {/* Primary Crops Portfolio */}
          <div className="space-y-2 pt-2 border-t border-slate-100">
            <label className="font-bold text-slate-700 block flex items-center gap-1">
              <Sprout className="w-3.5 h-3.5 text-green-600" /> Active Crop Portfolio
            </label>
            <p className="text-[11px] text-slate-500">Select crops cultivated across your field blocks for personalized advisories:</p>
            <div className="flex flex-wrap gap-2 pt-1">
              {POPULAR_CROPS.map(c => {
                const selected = profile.primaryCrops.includes(c);
                return (
                  <button
                    type="button"
                    key={c}
                    onClick={() => toggleCrop(c)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all border ${
                      selected 
                        ? 'bg-green-600 text-white border-green-600 shadow-sm' 
                        : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {selected ? '✓ ' : '+ '}{c}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Footer Save Button */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
            {isSaved ? (
              <span className="text-green-700 font-bold flex items-center gap-1 text-xs">
                <Check className="w-4 h-4" /> Profile synchronized & saved locally!
              </span>
            ) : (
              <span className="text-slate-400 text-[11px]">
                Settings auto-replicated across all AgroLens modules.
              </span>
            )}

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-slate-600 font-bold hover:text-slate-800 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-6 py-2.5 bg-green-600 hover:bg-green-700 text-white font-bold rounded-xl transition-all shadow-md shadow-green-200 flex items-center gap-2"
              >
                <Save className="w-4 h-4" />
                <span>Save Profile</span>
              </button>
            </div>
          </div>

        </form>

      </div>
    </div>
  );
};

export default FarmerProfileModal;
