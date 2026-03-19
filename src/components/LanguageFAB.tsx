import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Languages, X, Check, ChevronRight } from 'lucide-react';
import { Language } from '../types';
import { LANGUAGES } from '../constants';

interface LanguageFABProps {
  nativeLanguage: Language;
  targetLanguage: Language;
  onNativeChange: (lang: Language) => void;
  onTargetChange: (lang: Language) => void;
}

const LanguageFAB: React.FC<LanguageFABProps> = ({
  nativeLanguage,
  targetLanguage,
  onNativeChange,
  onTargetChange,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'native' | 'target'>('target');

  return (
    <div className="fixed bottom-24 right-6 md:bottom-8 md:right-8 z-[100]">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="absolute bottom-16 right-0 w-72 bg-white rounded-3xl shadow-2xl border border-zinc-100 overflow-hidden"
          >
            <div className="p-4 bg-zinc-900 text-white flex justify-between items-center">
              <h3 className="text-xs font-bold uppercase tracking-widest">Language Settings</h3>
              <button onClick={() => setIsOpen(false)} className="text-zinc-400 hover:text-white">
                <X size={16} />
              </button>
            </div>

            <div className="flex border-b border-zinc-100">
              <button
                onClick={() => setActiveTab('native')}
                className={`flex-1 py-3 text-[10px] font-bold uppercase tracking-widest transition-colors ${
                  activeTab === 'native' ? 'text-indigo-600 bg-indigo-50/50' : 'text-zinc-400 hover:text-zinc-600'
                }`}
              >
                Native
              </button>
              <button
                onClick={() => setActiveTab('target')}
                className={`flex-1 py-3 text-[10px] font-bold uppercase tracking-widest transition-colors ${
                  activeTab === 'target' ? 'text-indigo-600 bg-indigo-50/50' : 'text-zinc-400 hover:text-zinc-600'
                }`}
              >
                Learning
              </button>
            </div>

            <div className="max-h-64 overflow-y-auto p-2">
              {LANGUAGES.map((lang) => {
                const isSelected = activeTab === 'native' ? nativeLanguage.code === lang.code : targetLanguage.code === lang.code;
                const isOtherSelected = activeTab === 'native' ? targetLanguage.code === lang.code : nativeLanguage.code === lang.code;

                return (
                  <button
                    key={lang.code}
                    disabled={isOtherSelected}
                    onClick={() => {
                      if (activeTab === 'native') onNativeChange(lang);
                      else onTargetChange(lang);
                    }}
                    className={`w-full flex items-center justify-between p-3 rounded-xl transition-all ${
                      isSelected ? 'bg-indigo-50 text-indigo-600' : 'hover:bg-zinc-50 text-zinc-600'
                    } ${isOtherSelected ? 'opacity-30 cursor-not-allowed' : ''}`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-xl">{lang.flag}</span>
                      <span className="text-sm font-medium">{lang.name}</span>
                    </div>
                    {isSelected && <Check size={16} />}
                  </button>
                );
              })}
            </div>

            <div className="p-4 bg-zinc-50 border-t border-zinc-100">
              <div className="flex items-center justify-between text-[10px] text-zinc-400 font-bold uppercase tracking-widest">
                <span>Current Path</span>
                <div className="flex items-center gap-2">
                  <span>{nativeLanguage.name}</span>
                  <ChevronRight size={10} />
                  <span className="text-indigo-600">{targetLanguage.name}</span>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(!isOpen)}
        className={`w-14 h-14 rounded-full flex items-center justify-center shadow-xl transition-all ${
          isOpen ? 'bg-zinc-900 text-white' : 'bg-indigo-600 text-white'
        }`}
      >
        {isOpen ? <X size={24} /> : <Languages size={24} />}
      </motion.button>
    </div>
  );
};

export default LanguageFAB;
