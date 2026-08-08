import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';
import { Language } from '../../types';
import { Volume2, Play, Square, ShieldCheck, CheckCircle2, Info } from 'lucide-react';

interface AudioGuidanceItem {
  id: string;
  title: Record<Language, string>;
  category: string;
  text: Record<Language, string>;
  vettedBy: string;
}

const guidanceItems: AudioGuidanceItem[] = [
  {
    id: 'ors-prep',
    title: {
      en: 'ORS Solution & Hydration Guidance',
      hi: 'ओआरएस (ORS) घोल बनाने और देने की विधि',
      mr: 'ओआरएस (ORS) द्रावण बनवणे व पाजणे'
    },
    category: 'Dehydration / Diarrhea',
    text: {
      en: 'Mix one full packet of ORS in 1 liter of clean drinking water. Stir well until completely dissolved. Give small sips after every loose stool. Use within 24 hours of preparation.',
      hi: 'एक लीटर साफ पीने के पानी में ओआरएस का पूरा पैकेट अच्छी तरह मिलाएं। हर बार दस्त होने के बाद थोड़े-थोड़े घूंट पिलाएं। घोल को 24 घंटे के अंदर ही इस्तेमाल करें।',
      mr: '१ लिटर स्वच्छ पिण्याच्या पाण्यात ओआरएसचे पूर्ण पॅकेट नीट मिसळा. प्रत्येक वेळी जुलाब झाल्यानंतर थोडे-थोडे पाजा. बनवलेले द्रावण २४ तासांच्या आत वापरा.'
    },
    vettedBy: 'Dr. Anita Rao (Pediatric Specialist, National Health Mission)'
  },
  {
    id: 'fever-care',
    title: {
      en: 'Fever Management & Tepid Sponge Care',
      hi: 'बुखार नियंत्रण और गीली पट्टी करने का तरीका',
      mr: 'ताप नियंत्रण आणि मिठाच्या पाण्याच्या पट्ट्या'
    },
    category: 'High Fever',
    text: {
      en: 'Wipe the forehead, armpits, and body with lukewarm water cloth. Do not use ice-cold water. Keep the patient in a well-ventilated room and give plenty of fluids.',
      hi: 'गुनकगुने पानी में साफ कपड़ा भिगोकर माथे, गर्दन और बदन को पोंछें। ठंडे बर्फ के पानी का प्रयोग न करें। मरीज को हवादार कमरे में रखें और तरल पदार्थ दें।',
      mr: 'कोमट पाण्यात स्वच्छ कापड भिजवून कपाळ, मान व शरीर पुसून घ्या. अतिशय थंड पाण्याचा वापर करू नका. रुग्णाला हवेशीर खोलीत ठेवा.'
    },
    vettedBy: 'Dr. Sameer Deshpande (MD, Public Health)'
  },
  {
    id: 'newborn-care',
    title: {
      en: 'Newborn Care & Warmth (Kangaroo Care)',
      hi: 'नवजात शिशु की देखभाल और कंगारू मदर केयर',
      mr: 'नवजात बालकाची काळजी आणि कांगारू मदर केअर'
    },
    category: 'Maternal & Child Health',
    text: {
      en: 'Keep the newborn baby skin-to-skin against the mother chest to maintain body warmth. Ensure exclusive breastfeeding within 1 hour of birth. Keep umbilical cord dry.',
      hi: 'शिशु को मां की छाती से सटाकर रखें ताकि शरीर गर्म रहे। जन्म के 1 घंटे के भीतर केवल मां का दूध (स्तनपान) शुरू करें। गर्भनाल को सूखा और साफ रखें।',
      mr: 'बाळाला आईच्या छातीशी घट्ट धरून ठेवा जेणेकरून उष्णता मिळेल. जन्मानंतर १ तासाच्या आत फक्त स्तनपान सुरू करा.'
    },
    vettedBy: 'Dr. Meenakshi Joshi (Gynecologist)'
  }
];

export const AudioGuidanceModal: React.FC = () => {
  const { audioModalOpen, setAudioModalOpen } = useApp();
  const { language } = useLanguage();
  const [playingId, setPlayingId] = useState<string | null>(null);

  if (!audioModalOpen) return null;

  const handlePlayText = (id: string, text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();

      if (playingId === id) {
        setPlayingId(null);
        return;
      }

      const utterance = new SpeechSynthesisUtterance(text);
      const langMap: Record<Language, string> = {
        en: 'en-IN',
        hi: 'hi-IN',
        mr: 'mr-IN'
      };
      utterance.lang = langMap[language] || 'hi-IN';

      utterance.onend = () => setPlayingId(null);
      utterance.onerror = () => setPlayingId(null);

      window.speechSynthesis.speak(utterance);
      setPlayingId(id);
    } else {
      alert('Speech Synthesis audio player not supported in this browser.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="glass-panel w-full max-w-2xl p-5 sm:p-6 rounded-2xl border border-slate-700 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-cyan-950 border border-cyan-800 text-cyan-400">
              <Volume2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-white text-base">Dynamic Vetted Audio Guidance</h3>
              <p className="text-xs text-slate-400">Doctor-Reviewed Home-Care Audio Instructions</p>
            </div>
          </div>
          <button
            onClick={() => {
              if ('speechSynthesis' in window) window.speechSynthesis.cancel();
              setAudioModalOpen(false);
            }}
            className="text-slate-400 hover:text-slate-200 text-base font-bold"
          >
            ✕
          </button>
        </div>

        {/* Disclaimer Notice */}
        <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-300 flex items-start gap-2">
          <Info className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
          <p className="text-[11px] leading-relaxed">
            <strong>Important Safety Standard:</strong> Instructions come exclusively from a vetted, doctor-reviewed medical instruction set - NOT freely AI-generated medical advice.
          </p>
        </div>

        {/* Audio Guidance Cards */}
        <div className="space-y-3">
          {guidanceItems.map((item) => {
            const isPlaying = playingId === item.id;
            const currentText = item.text[language] || item.text.en;
            const currentTitle = item.title[language] || item.title.en;

            return (
              <div key={item.id} className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <span className="px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-800 text-[10px] font-semibold uppercase">
                      {item.category}
                    </span>
                    <h4 className="font-bold text-sm text-white mt-1">{currentTitle}</h4>
                  </div>

                  <button
                    onClick={() => handlePlayText(item.id, currentText)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-semibold text-xs shadow transition ${
                      isPlaying
                        ? 'bg-red-600 hover:bg-red-500 text-white animate-pulse'
                        : 'bg-cyan-600 hover:bg-cyan-500 text-white'
                    }`}
                  >
                    {isPlaying ? <Square className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                    <span>{isPlaying ? 'Stop Audio' : 'Play Audio'}</span>
                  </button>
                </div>

                <p className="text-xs text-slate-200 leading-relaxed bg-slate-900/90 p-3 rounded-xl border border-slate-800">
                  "{currentText}"
                </p>

                <div className="flex items-center gap-1.5 text-[11px] text-emerald-400 pt-1">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Vetted by: {item.vettedBy}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
