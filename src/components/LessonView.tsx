import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, BookOpen, CheckCircle2, Loader2, Play } from 'lucide-react';
import { GoogleGenAI, Type } from '@google/genai';
import { useGeminiKey } from '../context/GeminiKeyContext';
import { Language, Lesson } from '../types';
import { SAMPLE_LESSONS } from '../constants';

interface LessonViewProps {
  targetLanguage: Language;
  nativeLanguage: Language;
  onBack: () => void;
}

const LESSON_CATEGORIES = [
  { id: 'basics', title: 'The Basics', icon: '🌱', description: 'Essential foundations for every beginner.' },
  { id: 'travel', title: 'Travel & Navigation', icon: '✈️', description: 'Get around with confidence in any country.' },
  { id: 'social', title: 'Social & Lifestyle', icon: '☕', description: 'Make friends and enjoy local culture.' },
  { id: 'business', title: 'Professional & Work', icon: '💼', description: 'Advance your career with business language.' },
  { id: 'advanced', title: 'Advanced Mastery', icon: '🎓', description: 'Complex grammar and nuanced expressions.' },
];

const SAMPLE_LESSONS_BY_CATEGORY: Record<string, Lesson[]> = {
  basics: [
    { id: 'b1', title: 'Greetings & Introductions', description: 'Say hello and introduce yourself.', level: 'Beginner' },
    { id: 'b2', title: 'Numbers & Counting', description: 'Master numbers from 1 to 100.', level: 'Beginner' },
    { id: 'b3', title: 'Common Objects', description: 'Identify things around you.', level: 'Beginner' },
    { id: 'b4', title: 'Family & Relationships', description: 'Talk about your loved ones.', level: 'Beginner' },
    { id: 'b5', title: 'Colors & Shapes', description: 'Describe the world visually.', level: 'Beginner' },
    { id: 'b6', title: 'Days of the Week', description: 'Learn the calendar basics.', level: 'Beginner' },
    { id: 'b7', title: 'Months & Seasons', description: 'Talk about time and weather.', level: 'Beginner' },
    { id: 'b8', title: 'Basic Pronouns', description: 'I, you, he, she, and more.', level: 'Beginner' },
    { id: 'b9', title: 'Essential Verbs', description: 'To be, to have, to do.', level: 'Beginner' },
    { id: 'b10', title: 'Simple Adjectives', description: 'Big, small, good, bad.', level: 'Beginner' },
    { id: 'b11', title: 'Telling Time', description: 'What time is it?', level: 'Beginner' },
    { id: 'b12', title: 'Body Parts', description: 'Head, shoulders, knees, and toes.', level: 'Beginner' },
    { id: 'b13', title: 'Food & Drink', description: 'Basic culinary vocabulary.', level: 'Beginner' },
    { id: 'b14', title: 'Animals & Nature', description: 'Common pets and wildlife.', level: 'Beginner' },
    { id: 'b15', title: 'Daily Objects', description: 'Items in your house and bag.', level: 'Beginner' },
  ],
  travel: [
    { id: 't1', title: 'At the Airport', description: 'Check-in, security, and boarding.', level: 'Beginner' },
    { id: 't2', title: 'Public Transport', description: 'Trains, buses, and taxis.', level: 'Intermediate' },
    { id: 't3', title: 'Hotel & Lodging', description: 'Booking and checking in.', level: 'Intermediate' },
    { id: 't4', title: 'Asking for Directions', description: 'Find your way in a new city.', level: 'Beginner' },
    { id: 't5', title: 'Sightseeing & Tours', description: 'Explore landmarks and culture.', level: 'Intermediate' },
    { id: 't6', title: 'Car Rentals', description: 'Hiring a vehicle and driving.', level: 'Intermediate' },
    { id: 't7', title: 'Train Stations', description: 'Buying tickets and platforms.', level: 'Beginner' },
    { id: 't8', title: 'Emergency Services', description: 'Police, hospital, and help.', level: 'Intermediate' },
    { id: 't9', title: 'Currency Exchange', description: 'Handling money and banks.', level: 'Beginner' },
    { id: 't10', title: 'Local Markets', description: 'Bargaining and local goods.', level: 'Intermediate' },
    { id: 't11', title: 'Packing Essentials', description: 'Vocabulary for your suitcase.', level: 'Beginner' },
    { id: 't12', title: 'Border Control', description: 'Passports and visas.', level: 'Intermediate' },
    { id: 't13', title: 'Lost & Found', description: 'Reporting missing items.', level: 'Intermediate' },
    { id: 't14', title: 'Travel Photography', description: 'Describing scenes and photos.', level: 'Intermediate' },
    { id: 't15', title: 'Cultural Etiquette', description: 'Do\'s and don\'ts abroad.', level: 'Advanced' },
  ],
  social: [
    { id: 's1', title: 'Ordering Food', description: 'Cafes and restaurants.', level: 'Beginner' },
    { id: 's2', title: 'Hobbies & Interests', description: 'Talk about what you love.', level: 'Intermediate' },
    { id: 's3', title: 'Making Plans', description: 'Invite friends and schedule events.', level: 'Intermediate' },
    { id: 's4', title: 'Daily Routine', description: 'Describe your typical day.', level: 'Beginner' },
    { id: 's5', title: 'Shopping for Clothes', description: 'Sizes, colors, and prices.', level: 'Beginner' },
    { id: 's6', title: 'Social Media', description: 'Posting and interacting online.', level: 'Intermediate' },
    { id: 's7', title: 'Music & Movies', description: 'Discussing entertainment.', level: 'Intermediate' },
    { id: 's8', title: 'Sports & Fitness', description: 'Staying active and healthy.', level: 'Intermediate' },
    { id: 's9', title: 'Dating & Romance', description: 'Flirting and relationships.', level: 'Advanced' },
    { id: 's10', title: 'Parties & Events', description: 'Celebrations and holidays.', level: 'Intermediate' },
    { id: 's11', title: 'At the Doctor', description: 'Describing symptoms and health.', level: 'Intermediate' },
    { id: 's12', title: 'Giving Advice', description: 'Helping friends with problems.', level: 'Advanced' },
    { id: 's13', title: 'Small Talk', description: 'Breaking the ice with strangers.', level: 'Beginner' },
    { id: 's14', title: 'Expressing Emotions', description: 'Happy, sad, angry, and more.', level: 'Intermediate' },
    { id: 's15', title: 'Personal Style', description: 'Fashion and self-expression.', level: 'Intermediate' },
  ],
  business: [
    { id: 'bu1', title: 'Meeting Etiquette', description: 'Professional greetings and conduct.', level: 'Intermediate' },
    { id: 'bu2', title: 'Negotiations', description: 'Persuade and reach agreements.', level: 'Advanced' },
    { id: 'bu3', title: 'Presentations', description: 'Deliver clear and impactful talks.', level: 'Advanced' },
    { id: 'bu4', title: 'Email & Correspondence', description: 'Write professional messages.', level: 'Intermediate' },
    { id: 'bu5', title: 'Job Interviews', description: 'Prepare for your next career move.', level: 'Advanced' },
    { id: 'bu6', title: 'Networking', description: 'Building professional connections.', level: 'Intermediate' },
    { id: 'bu7', title: 'Project Management', description: 'Deadlines, tasks, and teams.', level: 'Advanced' },
    { id: 'bu8', title: 'Marketing & Sales', description: 'Promoting products and services.', level: 'Advanced' },
    { id: 'bu9', title: 'Finance & Accounting', description: 'Budgeting and financial terms.', level: 'Advanced' },
    { id: 'bu10', title: 'Leadership Skills', description: 'Managing and inspiring others.', level: 'Advanced' },
    { id: 'bu11', title: 'Office Vocabulary', description: 'Equipment and workplace terms.', level: 'Beginner' },
    { id: 'bu12', title: 'Remote Work', description: 'Video calls and digital tools.', level: 'Intermediate' },
    { id: 'bu13', title: 'Customer Service', description: 'Handling complaints and help.', level: 'Intermediate' },
    { id: 'bu14', title: 'Business Travel', description: 'Conferences and trips.', level: 'Intermediate' },
    { id: 'bu15', title: 'Work-Life Balance', description: 'Discussing health and career.', level: 'Advanced' },
  ],
  advanced: [
    { id: 'a1', title: 'Idiomatic Expressions', description: 'Speak like a local.', level: 'Advanced' },
    { id: 'a2', title: 'Formal vs Informal', description: 'Navigate social registers.', level: 'Advanced' },
    { id: 'a3', title: 'Debating Topics', description: 'Express complex opinions.', level: 'Advanced' },
    { id: 'a4', title: 'Literature & Arts', description: 'Discuss creative works.', level: 'Advanced' },
    { id: 'a5', title: 'Current Events', description: 'Talk about news and global issues.', level: 'Advanced' },
    { id: 'a6', title: 'Philosophical Debates', description: 'Deep thoughts and abstract ideas.', level: 'Advanced' },
    { id: 'a7', title: 'Scientific Discoveries', description: 'Discussing research and tech.', level: 'Advanced' },
    { id: 'a8', title: 'Politics & Society', description: 'Governance and social change.', level: 'Advanced' },
    { id: 'a9', title: 'Advanced Grammar', description: 'Subjunctive and complex tenses.', level: 'Advanced' },
    { id: 'a10', title: 'Public Speaking', description: 'Mastering rhetoric and tone.', level: 'Advanced' },
    { id: 'a11', title: 'Slang & Urban Talk', description: 'Modern language trends.', level: 'Advanced' },
    { id: 'a12', title: 'Academic Writing', description: 'Structure and formal vocabulary.', level: 'Advanced' },
    { id: 'a13', title: 'Environmental Issues', description: 'Climate change and nature.', level: 'Advanced' },
    { id: 'a14', title: 'Psychology & Mind', description: 'Behavior and mental health.', level: 'Advanced' },
    { id: 'a15', title: 'Storytelling Mastery', description: 'Narrating complex stories.', level: 'Advanced' },
  ],
};

const LessonView: React.FC<LessonViewProps> = ({ targetLanguage, nativeLanguage, onBack }) => {
  const { apiKey: globalApiKey } = useGeminiKey();
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null);
  const [lessonContent, setLessonContent] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [completedLessons, setCompletedLessons] = useState<Set<string>>(new Set());

  const fetchLessonContent = async (lesson: Lesson) => {
    setIsLoading(true);
    try {
      const apiKey = globalApiKey || 
                     (import.meta as any).env?.VITE_GEMINI_API_KEY || 
                     (process.env as any).GEMINI_API_KEY || 
                     (process.env as any).API_KEY || 
                     "";
      const ai = new GoogleGenAI({ apiKey });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Create a comprehensive language lesson for ${targetLanguage.name} (for a ${nativeLanguage.name} speaker). 
        Topic: ${lesson.title} (${lesson.description}). 
        Level: ${lesson.level}.
        
        Provide:
        1. 8 key phrases with their pronunciation, literal meaning, and natural translation.
        2. A "Grammar Spotlight" explaining one relevant rule.
        3. 3 "Common Mistakes" to avoid.
        4. A short cultural tip.`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              phrases: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    phrase: { type: Type.STRING },
                    pronunciation: { type: Type.STRING },
                    meaning: { type: Type.STRING },
                    naturalTranslation: { type: Type.STRING },
                    usage: { type: Type.STRING }
                  }
                }
              },
              grammarSpotlight: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  explanation: { type: Type.STRING }
                }
              },
              commonMistakes: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              },
              culturalTip: { type: Type.STRING }
            }
          }
        }
      });
      
      const data = JSON.parse(response.text || '{}');
      setLessonContent(data);
    } catch (err) {
      console.error("Failed to fetch lesson:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLessonSelect = (lesson: Lesson) => {
    setSelectedLesson(lesson);
    fetchLessonContent(lesson);
  };

  const toggleComplete = (lessonId: string) => {
    const newSet = new Set(completedLessons);
    if (newSet.has(lessonId)) newSet.delete(lessonId);
    else newSet.add(lessonId);
    setCompletedLessons(newSet);
  };

  return (
    <div className="min-h-screen bg-[#f8f9fa] text-zinc-900 p-6 md:p-12">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <button onClick={onBack} className="flex items-center gap-2 text-zinc-500 hover:text-black transition-colors">
            <ArrowLeft size={20} />
            <span className="hidden sm:inline">Back to Home</span>
          </button>
          <div className="flex items-center gap-3 bg-white px-4 py-2 rounded-full border border-zinc-100 shadow-sm">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-xs font-bold uppercase tracking-widest text-zinc-500">
              {completedLessons.size} Lessons Completed
            </span>
          </div>
        </div>

        {!selectedCategory ? (
          <div className="space-y-8">
            <header>
              <h1 className="text-4xl font-light tracking-tight mb-2">Curriculum</h1>
              <p className="text-zinc-500">Choose a path to master {targetLanguage.name}.</p>
            </header>

            <div className="grid gap-4 sm:grid-cols-2">
              {LESSON_CATEGORIES.map((cat) => (
                <motion.button
                  whileHover={{ y: -4 }}
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className="p-8 bg-white rounded-[32px] border border-zinc-100 shadow-sm hover:shadow-md transition-all text-left space-y-4"
                >
                  <div className="text-4xl">{cat.icon}</div>
                  <div>
                    <h3 className="text-xl font-medium mb-1">{cat.title}</h3>
                    <p className="text-zinc-400 text-sm leading-relaxed">{cat.description}</p>
                  </div>
                </motion.button>
              ))}
            </div>
          </div>
        ) : !selectedLesson ? (
          <div className="space-y-8">
            <header className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-light tracking-tight mb-1">
                  {LESSON_CATEGORIES.find(c => c.id === selectedCategory)?.title}
                </h1>
                <p className="text-zinc-500">Select a chapter to begin.</p>
              </div>
              <button 
                onClick={() => setSelectedCategory(null)}
                className="text-zinc-400 hover:text-black text-sm font-medium"
              >
                Change Path
              </button>
            </header>

            <div className="grid gap-4">
              {SAMPLE_LESSONS_BY_CATEGORY[selectedCategory]?.map((lesson) => (
                <motion.button
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                  key={lesson.id}
                  onClick={() => handleLessonSelect(lesson)}
                  className="flex items-center justify-between p-6 bg-white rounded-3xl border border-zinc-100 shadow-sm hover:shadow-md transition-all text-left"
                >
                  <div className="flex items-center gap-6">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-colors ${completedLessons.has(lesson.id) ? 'bg-emerald-500 text-white' : 'bg-zinc-900 text-white'}`}>
                      {completedLessons.has(lesson.id) ? <CheckCircle2 size={20} /> : <BookOpen size={20} />}
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-[10px] font-bold uppercase tracking-widest text-indigo-500 bg-indigo-50 px-2 py-0.5 rounded">
                          {lesson.level}
                        </span>
                        <h3 className="font-medium">{lesson.title}</h3>
                      </div>
                      <p className="text-zinc-500 text-sm">{lesson.description}</p>
                    </div>
                  </div>
                  <ChevronRight size={20} className="text-zinc-300" />
                </motion.button>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-8">
            <header className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-medium">{selectedLesson.title}</h2>
                <p className="text-zinc-500 text-sm">{selectedLesson.level} Lesson</p>
              </div>
              <button 
                onClick={() => { setSelectedLesson(null); setLessonContent(null); }}
                className="text-zinc-400 hover:text-black"
              >
                Close
              </button>
            </header>

            {isLoading ? (
              <div className="h-64 flex flex-col items-center justify-center gap-4">
                <Loader2 className="animate-spin text-zinc-300" size={32} />
                <p className="text-zinc-400 text-sm italic">Generating your personalized lesson...</p>
              </div>
            ) : lessonContent ? (
              <div className="space-y-8">
                {/* Grammar Spotlight */}
                <div className="p-8 bg-indigo-600 text-white rounded-[40px] shadow-xl shadow-indigo-100 space-y-4">
                  <div className="flex items-center gap-2 text-indigo-200">
                    <BookOpen size={20} />
                    <span className="text-xs font-bold uppercase tracking-widest">Grammar Spotlight</span>
                  </div>
                  <h3 className="text-2xl font-medium">{lessonContent.grammarSpotlight?.title}</h3>
                  <p className="text-indigo-50 leading-relaxed italic font-serif">
                    {lessonContent.grammarSpotlight?.explanation}
                  </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  {lessonContent.phrases?.map((item: any, i: number) => (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.05 }}
                      key={i}
                      className="p-6 bg-white rounded-3xl border border-zinc-100 shadow-sm"
                    >
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <h4 className="text-2xl font-serif italic text-indigo-600 mb-1">{item.phrase}</h4>
                          <p className="text-zinc-400 text-xs font-mono">[{item.pronunciation}]</p>
                        </div>
                        <button className="w-10 h-10 rounded-full bg-zinc-50 flex items-center justify-center text-zinc-400 hover:bg-zinc-900 hover:text-white transition-all">
                          <Play size={16} />
                        </button>
                      </div>
                      <div className="space-y-2">
                        <p className="text-zinc-700 font-medium">{item.naturalTranslation}</p>
                        <p className="text-zinc-400 text-xs italic">Literal: {item.meaning}</p>
                        <p className="text-zinc-400 text-sm italic">"{item.usage}"</p>
                      </div>
                    </motion.div>
                  ))}
                </div>

                <div className="grid gap-8 md:grid-cols-2">
                  <div className="p-8 bg-white rounded-[40px] border border-zinc-100 space-y-6">
                    <h3 className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">Common Mistakes</h3>
                    <div className="space-y-4">
                      {lessonContent.commonMistakes?.map((mistake: string, i: number) => (
                        <div key={i} className="flex gap-4 items-start">
                          <div className="w-6 h-6 rounded-full bg-red-50 text-red-500 flex items-center justify-center flex-shrink-0 text-xs font-bold">!</div>
                          <p className="text-zinc-600 text-sm italic">{mistake}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="p-8 bg-zinc-900 text-white rounded-[40px] space-y-6">
                    <h3 className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">Cultural Context</h3>
                    <p className="text-zinc-300 leading-relaxed italic font-serif">
                      {lessonContent.culturalTip}
                    </p>
                  </div>
                </div>

                <button 
                  onClick={() => {
                    toggleComplete(selectedLesson.id);
                    setSelectedLesson(null);
                    setLessonContent(null);
                  }}
                  className={`w-full py-6 rounded-full font-bold uppercase tracking-widest transition-all ${completedLessons.has(selectedLesson.id) ? 'bg-zinc-100 text-zinc-400' : 'bg-emerald-500 text-white shadow-xl shadow-emerald-100 hover:scale-[1.02]'}`}
                >
                  {completedLessons.has(selectedLesson.id) ? 'Mark Incomplete' : 'Complete Lesson'}
                </button>
              </div>
            ) : null}
          </div>
        )}
      </div>
    </div>
  );
};

const ChevronRight = ({ size, className }: { size: number, className?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="m9 18 6-6-6-6"/>
  </svg>
);

export default LessonView;
