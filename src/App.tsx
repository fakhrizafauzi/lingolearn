import React, { useState } from 'react';
import LanguageSelector from './components/LanguageSelector';
import VoicePartner from './components/VoicePartner';
import LessonView from './components/LessonView';
import QuizView from './components/QuizView';
import DictionaryView from './components/DictionaryView';
import BottomNav from './components/BottomNav';
import LanguageFAB from './components/LanguageFAB';
import { GlobalSettings } from './components/GlobalSettings';
import { GeminiKeyProvider } from './context/GeminiKeyContext';
import { Language } from './types';
import { LANGUAGES } from './constants';

type View = 'home' | 'practice' | 'lessons' | 'quiz' | 'dictionary';

export default function App() {
  const [nativeLanguage, setNativeLanguage] = useState<Language>(LANGUAGES[0]); // Default English
  const [targetLanguage, setTargetLanguage] = useState<Language>(LANGUAGES[1]); // Default Spanish
  const [view, setView] = useState<View>('home');

  return (
    <GeminiKeyProvider>
      <div className="min-h-screen bg-[#f8f9fa] flex flex-col md:flex-row">
        {/* Navigation */}
        <BottomNav activeView={view} onViewChange={setView} />

        {/* Global Settings - Accessible from all views */}
        <GlobalSettings />

        {/* Language FAB - Accessible from all views */}
        <LanguageFAB
          nativeLanguage={nativeLanguage}
          targetLanguage={targetLanguage}
          onNativeChange={setNativeLanguage}
          onTargetChange={setTargetLanguage}
        />

        {/* Main Content Area */}
        <main className="flex-1 pb-24 md:pb-0 md:pl-20 overflow-y-auto">
          {view === 'home' && (
            <LanguageSelector
              nativeLanguage={nativeLanguage}
              targetLanguage={targetLanguage}
              onNativeChange={setNativeLanguage}
              onTargetChange={setTargetLanguage}
              onStart={() => setView('lessons')}
              onViewChange={(v) => setView(v)}
            />
          )}
          
          {view === 'practice' && (
            <VoicePartner
              nativeLanguage={nativeLanguage}
              targetLanguage={targetLanguage}
              onBack={() => setView('home')}
            />
          )}

          {view === 'lessons' && (
            <LessonView
              nativeLanguage={nativeLanguage}
              targetLanguage={targetLanguage}
              onBack={() => setView('home')}
            />
          )}

          {view === 'quiz' && (
            <QuizView
              nativeLanguage={nativeLanguage}
              targetLanguage={targetLanguage}
              onBack={() => setView('home')}
            />
          )}

          {view === 'dictionary' && (
            <DictionaryView
              nativeLanguage={nativeLanguage}
              targetLanguage={targetLanguage}
              onBack={() => setView('home')}
            />
          )}
        </main>
      </div>
    </GeminiKeyProvider>
  );
}
