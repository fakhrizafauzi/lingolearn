import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, Search, Book, Loader2, Play, Volume2 } from 'lucide-react';
import { GoogleGenAI, Type } from '@google/genai';
import { useGeminiKey } from '../context/GeminiKeyContext';
import { Language } from '../types';

interface DictionaryViewProps {
  targetLanguage: Language;
  nativeLanguage: Language;
  onBack: () => void;
}

const DictionaryView: React.FC<DictionaryViewProps> = ({ targetLanguage, nativeLanguage, onBack }) => {
  const { apiKey: globalApiKey } = useGeminiKey();
  const [searchTerm, setSearchTerm] = useState('');
  const [result, setResult] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [history, setHistory] = useState<string[]>([]);

  const handleSearch = async (term: string) => {
    if (!term.trim()) return;
    setIsLoading(true);
    setSearchTerm(term);
    try {
      const apiKey = globalApiKey || 
                     (import.meta as any).env?.VITE_GEMINI_API_KEY || 
                     (process.env as any).GEMINI_API_KEY || 
                     (process.env as any).API_KEY || 
                     "";
      const ai = new GoogleGenAI({ apiKey });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Act as a bilingual dictionary for ${targetLanguage.name} and ${nativeLanguage.name}. 
        Translate the word or phrase: "${term}". 
        Provide the translation, part of speech, pronunciation, 3 example sentences in ${targetLanguage.name} with their ${nativeLanguage.name} translations, and synonyms.`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              word: { type: Type.STRING },
              translation: { type: Type.STRING },
              partOfSpeech: { type: Type.STRING },
              pronunciation: { type: Type.STRING },
              examples: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    target: { type: Type.STRING },
                    native: { type: Type.STRING }
                  }
                }
              },
              synonyms: { type: Type.ARRAY, items: { type: Type.STRING } }
            }
          }
        }
      });
      
      const data = JSON.parse(response.text || '{}');
      setResult(data);
      if (!history.includes(term)) {
        setHistory([term, ...history.slice(0, 4)]);
      }
    } catch (err) {
      console.error("Failed to fetch dictionary entry:", err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8f9fa] text-zinc-900 p-6 md:p-12">
      <div className="max-w-4xl mx-auto space-y-12">
        <button onClick={onBack} className="flex items-center gap-2 text-zinc-500 hover:text-black transition-colors">
          <ArrowLeft size={20} />
          <span>Back to Home</span>
        </button>

        <header className="space-y-4 text-center">
          <div className="w-16 h-16 bg-zinc-900 rounded-[2rem] flex items-center justify-center text-white mx-auto shadow-xl">
            <Book size={32} />
          </div>
          <h1 className="text-4xl font-light tracking-tight">
            {targetLanguage.name} <span className="italic font-serif">Dictionary</span>
          </h1>
          <p className="text-zinc-500 max-w-md mx-auto">
            Search for any word or phrase to see translations, examples, and more.
          </p>
        </header>

        <div className="relative max-w-2xl mx-auto">
          <input 
            type="text"
            placeholder={`Search in ${targetLanguage.name}...`}
            className="w-full pl-14 pr-6 py-6 bg-white rounded-[2rem] border border-zinc-100 shadow-2xl shadow-zinc-200/50 outline-none focus:border-zinc-300 transition-all text-xl"
            onKeyDown={(e) => e.key === 'Enter' && handleSearch((e.target as HTMLInputElement).value)}
          />
          <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-zinc-300" size={24} />
        </div>

        {isLoading ? (
          <div className="h-64 flex flex-col items-center justify-center gap-4">
            <Loader2 className="animate-spin text-zinc-300" size={32} />
            <p className="text-zinc-400 text-sm italic">Searching the dictionary...</p>
          </div>
        ) : result ? (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid md:grid-cols-3 gap-8"
          >
            <div className="md:col-span-2 space-y-8">
              <div className="bg-white rounded-[40px] p-10 shadow-2xl shadow-zinc-200/50 border border-zinc-100 space-y-6">
                <div className="flex justify-between items-start">
                  <div className="space-y-1">
                    <h2 className="text-5xl font-serif italic text-indigo-600">{result.word}</h2>
                    <div className="flex items-center gap-3 text-zinc-400 text-sm font-mono">
                      <span>[{result.pronunciation}]</span>
                      <span className="w-1 h-1 rounded-full bg-zinc-200" />
                      <span className="italic">{result.partOfSpeech}</span>
                    </div>
                  </div>
                  <button className="w-12 h-12 rounded-full bg-zinc-50 flex items-center justify-center text-zinc-400 hover:bg-zinc-900 hover:text-white transition-all">
                    <Volume2 size={20} />
                  </button>
                </div>

                <div className="pt-6 border-t border-zinc-50">
                  <p className="text-2xl font-medium text-zinc-800">{result.translation}</p>
                </div>

                <div className="space-y-4 pt-6">
                  <h3 className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">Examples</h3>
                  <div className="grid gap-4">
                    {result.examples?.map((ex: any, i: number) => (
                      <div key={i} className="space-y-1">
                        <p className="text-zinc-700 font-medium italic font-serif">"{ex.target}"</p>
                        <p className="text-zinc-400 text-sm">{ex.native}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-8">
              <div className="bg-zinc-900 text-white rounded-[40px] p-8 space-y-6">
                <h3 className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">Synonyms</h3>
                <div className="flex flex-wrap gap-2">
                  {result.synonyms?.map((syn: string, i: number) => (
                    <span key={i} className="px-3 py-1 bg-white/10 rounded-full text-sm hover:bg-white/20 cursor-pointer transition-colors">
                      {syn}
                    </span>
                  ))}
                </div>
              </div>

              {history.length > 0 && (
                <div className="bg-white rounded-[40px] p-8 border border-zinc-100 space-y-4">
                  <h3 className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">Recent Searches</h3>
                  <div className="grid gap-2">
                    {history.map((h, i) => (
                      <button 
                        key={i} 
                        onClick={() => handleSearch(h)}
                        className="text-left text-sm text-zinc-600 hover:text-indigo-600 transition-colors"
                      >
                        {h}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        ) : (
           <div className="h-64 flex flex-col items-center justify-center text-zinc-300">
             <Search size={48} className="mb-4 opacity-20" />
             <p className="text-sm italic">Type a word to begin your search</p>
           </div>
        )}
      </div>
    </div>
  );
};

export default DictionaryView;
