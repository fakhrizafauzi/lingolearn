import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Settings, X, Key, Info, CheckCircle2, AlertCircle, RefreshCw } from 'lucide-react';
import { useGeminiKey } from '../context/GeminiKeyContext';

export const GlobalSettings: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { apiKey, setApiKey, resetApiKey, isUsingCustomKey } = useGeminiKey();
  const [inputValue, setInputValue] = useState(apiKey);
  const [showSuccess, setShowSuccess] = useState(false);

  // Sync input value with apiKey from context when it changes (e.g. loaded from localStorage)
  React.useEffect(() => {
    if (apiKey) setInputValue(apiKey);
  }, [apiKey]);

  const handleSave = () => {
    setApiKey(inputValue);
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 3000);
  };

  const handleReset = () => {
    resetApiKey();
    setInputValue('');
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 3000);
  };

  return (
    <>
      {/* Global Settings Trigger */}
      <button
        onClick={() => setIsOpen(true)}
        className="fixed top-6 right-6 z-50 p-3 rounded-full bg-white/80 backdrop-blur-md border border-zinc-200 shadow-lg hover:bg-white transition-all active:scale-95 group"
        title="Settings"
      >
        <Settings className="w-5 h-5 text-zinc-600 group-hover:rotate-90 transition-transform duration-500" />
      </button>

      {/* Settings Modal */}
      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="absolute inset-0 bg-zinc-950/40 backdrop-blur-sm"
            />
            
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden"
            >
              {/* Header */}
              <div className="p-6 border-b border-zinc-100 flex items-center justify-between bg-zinc-50/50">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-indigo-50 text-indigo-600">
                    <Settings size={20} />
                  </div>
                  <div>
                    <h3 className="font-bold text-zinc-900">Global Settings</h3>
                    <p className="text-xs text-zinc-500">Configure your application preferences</p>
                  </div>
                </div>
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-2 rounded-full hover:bg-zinc-100 text-zinc-400 transition-colors"
                >
                  <X size={20} />
                </button>
              </div>

              {/* Content */}
              <div className="p-8 space-y-8">
                {/* API Key Section */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-sm font-semibold text-zinc-900">
                      <Key size={16} className="text-indigo-500" />
                      <span>Gemini API Key</span>
                    </div>
                    {isUsingCustomKey && (
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-600 font-bold border border-emerald-100">
                        Custom Key Active
                      </span>
                    )}
                  </div>

                  <div className="relative group">
                    <input
                      type="password"
                      value={inputValue}
                      onChange={(e) => setInputValue(e.target.value)}
                      placeholder="Paste your API key here..."
                      className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                    />
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-2">
                      {inputValue && (
                        <button 
                          onClick={() => setInputValue('')}
                          className="p-1 rounded-md hover:bg-zinc-200 text-zinc-400"
                        >
                          <X size={14} />
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      onClick={handleSave}
                      disabled={!inputValue || inputValue === apiKey}
                      className="flex-1 py-3 bg-indigo-600 text-white rounded-2xl text-sm font-bold hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all active:scale-95 shadow-lg shadow-indigo-500/20"
                    >
                      Save Key
                    </button>
                    {isUsingCustomKey && (
                      <button
                        onClick={handleReset}
                        className="p-3 bg-zinc-100 text-zinc-600 rounded-2xl hover:bg-zinc-200 transition-all active:scale-95"
                        title="Reset to Default"
                      >
                        <RefreshCw size={18} />
                      </button>
                    )}
                  </div>

                  <div className="p-4 rounded-2xl bg-indigo-50/50 border border-indigo-100/50 flex gap-3">
                    <Info size={16} className="text-indigo-500 shrink-0 mt-0.5" />
                    <p className="text-[11px] text-indigo-900/70 leading-relaxed">
                      Your API key is stored locally in your browser. Use your own key to benefit from higher limits. 
                      <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noreferrer" className="text-indigo-600 font-bold hover:underline ml-1">
                        Get a key here
                      </a>
                    </p>
                  </div>
                </div>

                {/* Success Message */}
                <AnimatePresence>
                  {showSuccess && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="flex items-center gap-2 text-emerald-600 text-xs font-bold justify-center"
                    >
                      <CheckCircle2 size={14} />
                      <span>Settings saved successfully!</span>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Footer */}
              <div className="p-6 bg-zinc-50 border-t border-zinc-100 flex items-center justify-center">
                <p className="text-[10px] text-zinc-400 uppercase tracking-widest font-bold">
                  Linguist AI • v1.0.0
                </p>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};
