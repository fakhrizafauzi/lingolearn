import React from 'react';
import { motion } from 'motion/react';
import { Play, BookOpen, Brain, Search, Trophy, Flame, Target, ChevronRight, Star, Languages } from 'lucide-react';
import { Language } from '../types';

interface LanguageSelectorProps {
  nativeLanguage: Language;
  targetLanguage: Language;
  onNativeChange: (lang: Language) => void;
  onTargetChange: (lang: Language) => void;
  onStart: () => void;
  onViewChange: (view: 'lessons' | 'quiz' | 'dictionary') => void;
}

const LanguageSelector: React.FC<LanguageSelectorProps> = ({
  nativeLanguage,
  targetLanguage,
  onStart,
  onViewChange,
}) => {
  return (
    <div className="min-h-screen bg-[#f8f9fa] text-zinc-900 p-6 md:p-12">
      <div className="max-w-6xl mx-auto space-y-12">
        {/* Header Section */}
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-8">
          <div className="space-y-2">
            <motion.h1 
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-4xl md:text-5xl font-light tracking-tight"
            >
              Welcome back, <span className="italic font-serif">Explorer</span>
            </motion.h1>
            <p className="text-zinc-500">Master <span className="text-indigo-600 font-medium">{targetLanguage.name}</span> through immersive conversation.</p>
          </div>
        </header>

        {/* Main Hero - Hidden for now
        <motion.div 
          whileHover={{ y: -4 }}
          className="relative overflow-hidden bg-zinc-900 text-white rounded-[40px] p-8 md:p-12 shadow-2xl"
        >
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-12">
            <div className="space-y-6 max-w-lg">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/10 text-[10px] font-bold uppercase tracking-widest text-indigo-300">
                <Target size={14} />
                <span>Ready for Immersion?</span>
              </div>
              <h2 className="text-4xl font-light leading-tight">
                Start your <span className="italic font-serif">daily conversation</span>
              </h2>
              <p className="text-zinc-400 leading-relaxed">
                Practice speaking with your AI partner in real-time. Improve your fluency, pronunciation, and confidence today.
              </p>
              <button 
                onClick={onStart}
                className="group flex items-center gap-3 bg-white text-black px-8 py-4 rounded-full font-bold uppercase tracking-widest hover:scale-105 active:scale-95 transition-all shadow-xl shadow-white/10"
              >
                <Play size={20} fill="currentColor" />
                Start Practice
              </button>
            </div>

            <div className="hidden lg:block relative">
              <div className="w-64 h-64 rounded-full bg-indigo-600/20 blur-[80px] absolute inset-0" />
              <div className="relative w-48 h-48 rounded-full border-2 border-white/10 flex items-center justify-center">
                <Languages size={64} className="text-white/20" />
              </div>
            </div>
          </div>
          
          <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-600/10 rounded-full blur-[120px] -mr-48 -mt-48" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-emerald-600/10 rounded-full blur-[100px] -ml-32 -mb-32" />
        </motion.div>
        */}

        {/* Feature Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <FeatureCard 
            icon={<BookOpen size={24} />}
            title="Curriculum"
            description="Explore structured lessons from basics to advanced."
            color="bg-indigo-50 text-indigo-600"
            onClick={() => onViewChange('lessons')}
          />
          <FeatureCard 
            icon={<Brain size={24} />}
            title="Quiz"
            description="Test your knowledge with AI-generated quizzes."
            color="bg-emerald-50 text-emerald-600"
            onClick={() => onViewChange('quiz')}
          />
          <FeatureCard 
            icon={<Search size={24} />}
            title="Dictionary"
            description="Lookup words and explore cultural context."
            color="bg-amber-50 text-amber-600"
            onClick={() => onViewChange('dictionary')}
          />
          <FeatureCard 
            icon={<Star size={24} />}
            title="Review"
            description="Revisit previous topics and master them."
            color="bg-rose-50 text-rose-600"
            onClick={() => onViewChange('lessons')}
          />
        </div>

        {/* Learning Paths */}
        <section className="space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-medium">Explore Learning Paths</h3>
            <button onClick={() => onViewChange('lessons')} className="text-sm font-bold text-indigo-600 hover:underline">View All</button>
          </div>

          <div className="grid gap-4">
            <LessonRow 
              title="Travel & Navigation"
              category="15 Chapters"
              progress={0}
              level="Essential"
            />
            <LessonRow 
              title="Social & Lifestyle"
              category="15 Chapters"
              progress={0}
              level="Essential"
            />
            <LessonRow 
              title="Professional & Work"
              category="15 Chapters"
              progress={0}
              level="Advanced"
            />
          </div>
        </section>
      </div>
    </div>
  );
};

const FeatureCard = ({ icon, title, description, color, onClick }: any) => (
  <motion.button
    whileHover={{ y: -4 }}
    onClick={onClick}
    className="p-8 bg-white rounded-[32px] border border-zinc-100 shadow-sm hover:shadow-md transition-all text-left space-y-4"
  >
    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${color}`}>
      {icon}
    </div>
    <div>
      <h3 className="text-lg font-medium mb-1">{title}</h3>
      <p className="text-zinc-400 text-sm leading-relaxed">{description}</p>
    </div>
  </motion.button>
);

const LessonRow = ({ title, category, progress, level, isCompleted }: any) => (
  <motion.div 
    whileHover={{ scale: 1.01 }}
    className="flex items-center justify-between p-6 bg-white rounded-3xl border border-zinc-100 shadow-sm"
  >
    <div className="flex items-center gap-6">
      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${isCompleted ? 'bg-emerald-500 text-white' : 'bg-zinc-100 text-zinc-400'}`}>
        {isCompleted ? <Star size={20} fill="currentColor" /> : <Play size={20} />}
      </div>
      <div>
        <div className="flex items-center gap-2 mb-1">
          <span className="text-[10px] font-bold uppercase tracking-widest text-indigo-500 bg-indigo-50 px-2 py-0.5 rounded">
            {level}
          </span>
          <h4 className="font-medium">{title}</h4>
        </div>
        <p className="text-zinc-400 text-xs">{category}</p>
      </div>
    </div>

    <div className="flex items-center gap-8">
      <div className="hidden sm:flex flex-col items-end gap-1">
        <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">{progress}% Complete</span>
        <div className="w-32 h-1.5 bg-zinc-100 rounded-full overflow-hidden">
          <div className="h-full bg-indigo-600 rounded-full" style={{ width: `${progress}%` }} />
        </div>
      </div>
      <ChevronRight size={20} className="text-zinc-300" />
    </div>
  </motion.div>
);

export default LanguageSelector;
