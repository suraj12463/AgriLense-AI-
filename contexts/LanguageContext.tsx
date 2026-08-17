import React, { createContext, useState, useContext, ReactNode } from 'react';

export type Language = 'en' | 'hi' | 'mr' | 'te' | 'kn';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const translations: Record<Language, Record<string, string>> = {
  en: {
    'app.name': 'AgroLens',
    'app.subtitle': 'AI Platform',
    'nav.dashboard': 'Dashboard',
    'nav.scan': 'Disease Scanner',
    'nav.yield': 'Yield & Plan',
    'nav.market': 'Market Prices',
    'nav.costs': 'Costs',
    'nav.help': 'Help & Guide',
    'nav.soil': 'Soil Analysis',
    'nav.iot_drone': 'IoT & Drone Telemetry',
    'nav.gis_mapper': 'Live Field GIS Map',
    'nav.community_hub': 'Krishi Community & Equipment Share',
    'nav.expert_consultation': 'Verified Expert Desk',
    'nav.growth_simulator': 'Crop Growth (GDD)',
    'nav.gov_schemes': 'Gov Subsidies & PM-Kisan',
    'nav.agro_radar': 'Agro-Pest Radar',
    'nav.report': 'Project Report',
    'voice.title': 'Voice Assistant',
    'voice.desc': 'Speak in your local language for instant advice.',
    'voice.activate': 'Activate',
    'voice.unavailable': 'Unavailable',
    'offline.banner': 'Offline Mode: Accessing Cached Content',
    'menu': 'Menu'
  },
  hi: {
    'app.name': 'एग्रोलेंस',
    'app.subtitle': 'एआई प्लेटफॉर्म',
    'nav.dashboard': 'डैशबोर्ड',
    'nav.scan': 'रोग स्कैनर',
    'nav.yield': 'उपज और योजना',
    'nav.market': 'बाजार मूल्य',
    'nav.costs': 'लागत',
    'nav.help': 'मदद और गाइड',
    'nav.soil': 'मिट्टी विश्लेषण',
    'nav.iot_drone': 'आईओटी व ड्रोन डेटा',
    'nav.gis_mapper': 'लाइव खेत जीआईएस मैप',
    'nav.community_hub': 'कृषि समुदाय व उपकरण साझा',
    'nav.expert_consultation': 'सत्यापित विशेषज्ञ परामर्श',
    'nav.growth_simulator': 'फसल विकास (GDD)',
    'nav.gov_schemes': 'सरकारी योजनाएं व सब्सिडी',
    'nav.agro_radar': 'कीट व मौसम राडार',
    'nav.report': 'प्रोजेक्ट रिपोर्ट',
    'voice.title': 'वॉयस असिस्टेंट',
    'voice.desc': 'त्वरित सलाह के लिए अपनी स्थानीय भाषा में बोलें।',
    'voice.activate': 'सक्रिय करें',
    'voice.unavailable': 'अनुपलब्ध',
    'offline.banner': 'ऑफ़लाइन मोड: कैश्ड सामग्री तक पहुंच',
    'menu': 'मेनू'
  },
  mr: {
    'app.name': 'अॅग्रोलेंस',
    'app.subtitle': 'एआय प्लॅटफॉर्म',
    'nav.dashboard': 'डॅशबोर्ड',
    'nav.scan': 'रोग स्कॅनर',
    'nav.yield': 'उत्पन्न आणि योजना',
    'nav.market': 'बाजारभाव',
    'nav.costs': 'खर्च',
    'nav.help': 'मदत आणि मार्गदर्शक',
    'nav.soil': 'मातीचे विश्लेषण',
    'nav.iot_drone': 'आयओटी आणि ड्रोन',
    'nav.gis_mapper': 'थेट शेत जीआयएस नकाशा',
    'nav.community_hub': 'कृषी समुदाय आणि अवजारे भाडे',
    'nav.expert_consultation': 'तज्ज्ञ शास्त्रज्ञ सल्लागार',
    'nav.growth_simulator': 'पीक वाढ (GDD)',
    'nav.gov_schemes': 'शासकीय योजना व अनुदान',
    'nav.agro_radar': 'कीड व हवामान रडार',
    'nav.report': 'प्रकल्प अहवाल',
    'voice.title': 'व्हॉइस असिस्टंट',
    'voice.desc': 'त्वरित सल्ल्यासाठी तुमच्या स्थानिक भाषेत बोला.',
    'voice.activate': 'सक्रिय करा',
    'voice.unavailable': 'अनुपलब्ध',
    'offline.banner': 'ऑफलाइन मोड: कॅश केलेला मजकूर प्रवेश करत आहे',
    'menu': 'मेनू'
  },
  te: {
    'app.name': 'అగ్రోలెన్స్',
    'app.subtitle': 'AI ప్లాట్‌ఫారమ్',
    'nav.dashboard': 'డాష్‌బోర్డ్',
    'nav.scan': 'వ్యాధి స్కానర్',
    'nav.yield': 'దిగుబడి & ప్రణాళిక',
    'nav.market': 'మార్కెట్ ధరలు',
    'nav.costs': 'ఖర్చులు',
    'nav.help': 'సహాయం & గైడ్',
    'nav.soil': 'నేల విశ్లేషణ',
    'nav.iot_drone': 'IoT & డ్రోన్ డేటా',
    'nav.gis_mapper': 'లైవ్ పొలం GIS మ్యాప్',
    'nav.community_hub': 'రైతు కమ్యూనిటీ & యంత్రాల అద్దె',
    'nav.expert_consultation': 'నిపుణుల శాస్త్రవేత్త సంప్రదింపు',
    'nav.growth_simulator': 'పంట పెరుగుదల (GDD)',
    'nav.gov_schemes': 'ప్రభుత్వ పథకాలు & రాయితీలు',
    'nav.agro_radar': 'తెగుళ్లు & వాతావరణ రాడార్',
    'nav.report': 'ప్రాజెక్ట్ నివేదిక',
    'voice.title': 'వాయిస్ అసిస్టెంట్',
    'voice.desc': 'తక్షణ సలహా కోసం మీ స్థానిక భాషలో మాట్లాడండి.',
    'voice.activate': 'సక్రియం చేయండి',
    'voice.unavailable': 'అందుబాటులో లేదు',
    'offline.banner': 'ఆఫ్‌లైన్ మోడ్: కాష్ చేసిన కంటెంట్‌ను యాಕ್సెస్ చేస్తోంది',
    'menu': 'మెను'
  },
  kn: {
    'app.name': 'ಅಗ್ರೋಲೆನ್ಸ್',
    'app.subtitle': 'AI ಪ್ಲಾಟ್‌ಫಾರ್ಮ್',
    'nav.dashboard': 'ಡ್ಯಾಶ್‌ಬೋರ್ಡ್',
    'nav.scan': 'ರೋಗ ಸ್ಕ್ಯಾನರ್',
    'nav.yield': 'ಇಳುವರಿ ಮತ್ತು ಯೋಜನೆ',
    'nav.market': 'ಮಾರುಕಟ್ಟೆ ಬೆಲೆಗಳು',
    'nav.costs': 'ವೆಚ್ಚಗಳು',
    'nav.help': 'ಸಹಾಯ ಮತ್ತು ಮಾರ್ಗದರ್ಶಿ',
    'nav.soil': 'ಮಣ್ಣಿನ ವಿಶ್ಲೇಷಣೆ',
    'nav.iot_drone': 'IoT ಮತ್ತು ಡ್ರೋನ್ ಮಾಹಿತಿ',
    'nav.gis_mapper': 'ಲೈವ್ ಕ್ಷೇತ್ರ GIS ನಕ್ಷೆ',
    'nav.community_hub': 'ಕೃಷಿ ಸಮುದಾಯ ಮತ್ತು ಯಂತ್ರ ಬಾಡಿಗೆ',
    'nav.expert_consultation': 'ತಜ್ಞ ವಿಜ್ಞಾನಿಗಳ ಸಲಹೆ',
    'nav.growth_simulator': 'ಬೆಳೆ ಬೆಳವಣಿಗೆ (GDD)',
    'nav.gov_schemes': 'ಸರ್ಕಾರಿ ಯೋಜನೆಗಳು & ಸಹಾಯಧನ',
    'nav.agro_radar': 'ಕೀಟ & ಹವಾಮಾನ ರಾಡಾರ್',
    'nav.report': 'ಪ್ರಾಜೆಕ್ಟ್ ವರದಿ',
    'voice.title': 'ಧ್ವನಿ ಸಹಾಯಕ',
    'voice.desc': 'ತ್ವರಿತ ಸಲಹೆಗಾಗಿ ನಿಮ್ಮ ಸ್ಥಳೀಯ ಭಾಷೆಯಲ್ಲಿ ಮಾತನಾಡಿ.',
    'voice.activate': 'ಸಕ್ರಿಯಗೊಳಿಸಿ',
    'voice.unavailable': 'ಲಭ್ಯವಿಲ್ಲ',
    'offline.banner': 'ಆಫ್‌ಲೈನ್ ಮೋಡ್: ಸಂಗ್ರಹಿಸಿದ ವಿಷಯವನ್ನು ಪ್ರವೇಶಿಸಲಾಗುತ್ತಿದೆ',
    'menu': 'ಮನು'
  }
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState<Language>('en');

  const t = (key: string): string => {
    return translations[language][key] || translations['en'][key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
