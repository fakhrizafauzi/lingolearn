import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, CheckCircle2, XCircle, Loader2, Trophy, RefreshCw } from 'lucide-react';
import { GoogleGenAI, Type } from '@google/genai';
import { useGeminiKey } from '../context/GeminiKeyContext';
import { Language, QuizQuestion } from '../types';

interface QuizViewProps {
  targetLanguage: Language;
  nativeLanguage: Language;
  onBack: () => void;
}

const QuizView: React.FC<QuizViewProps> = ({ targetLanguage, nativeLanguage, onBack }) => {
  const { apiKey: globalApiKey } = useGeminiKey();
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isFinished, setIsFinished] = useState(false);

  const fetchQuiz = async () => {
    setIsLoading(true);
    setIsFinished(false);
    setScore(0);
    setCurrentQuestionIndex(0);
    try {
      const apiKey = globalApiKey || 
                     (import.meta as any).env?.VITE_GEMINI_API_KEY || 
                     (process.env as any).GEMINI_API_KEY || 
                     (process.env as any).API_KEY || 
                     "";
      const ai = new GoogleGenAI({ apiKey });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Generate 5 multiple-choice quiz questions for learning ${targetLanguage.name} (for a ${nativeLanguage.name} speaker). 
        Focus on common vocabulary and basic sentence structure. 
        Provide the question, 4 options, the correct answer, and a brief explanation.`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                question: { type: Type.STRING },
                options: { type: Type.ARRAY, items: { type: Type.STRING } },
                correctAnswer: { type: Type.STRING },
                explanation: { type: Type.STRING }
              }
            }
          }
        }
      });
      
      const data = JSON.parse(response.text || '[]');
      setQuestions(data);
    } catch (err) {
      console.error("Failed to fetch quiz:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchQuiz();
  }, [targetLanguage, nativeLanguage]);

  const handleOptionSelect = (option: string) => {
    if (isAnswered) return;
    setSelectedOption(option);
    setIsAnswered(true);
    if (option === questions[currentQuestionIndex].correctAnswer) {
      setScore(score + 1);
    }
  };

  const handleNext = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
      setSelectedOption(null);
      setIsAnswered(false);
    } else {
      setIsFinished(true);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8f9fa] text-zinc-900 p-6 md:p-12 flex flex-col items-center justify-center">
      <div className="w-full max-w-2xl">
        <div className="flex items-center justify-between mb-8">
          <button onClick={onBack} className="flex items-center gap-2 text-zinc-500 hover:text-black transition-colors">
            <ArrowLeft size={20} />
            <span className="hidden sm:inline">Back to Home</span>
          </button>
          <div className="flex items-center gap-3 bg-white px-4 py-2 rounded-full border border-zinc-100 shadow-sm">
            <div className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse" />
            <span className="text-xs font-bold uppercase tracking-widest text-zinc-500">
              Quiz Mode
            </span>
          </div>
        </div>

        {isLoading ? (
          <div className="h-64 flex flex-col items-center justify-center gap-4">
            <Loader2 className="animate-spin text-zinc-300" size={32} />
            <p className="text-zinc-400 text-sm italic">Generating your quiz...</p>
          </div>
        ) : isFinished ? (
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-[40px] p-12 shadow-2xl shadow-zinc-200/50 text-center space-y-8 border border-zinc-100"
          >
            <div className="w-20 h-20 bg-indigo-50 rounded-full flex items-center justify-center text-indigo-500 mx-auto">
              <Trophy size={40} />
            </div>
            <div className="space-y-2">
              <h2 className="text-3xl font-light tracking-tight">Quiz Complete!</h2>
              <p className="text-zinc-500">You scored {score} out of {questions.length}</p>
            </div>
            <div className="flex gap-4 justify-center">
              <button 
                onClick={fetchQuiz}
                className="px-8 py-4 bg-black text-white rounded-full font-medium hover:scale-105 active:scale-95 transition-all flex items-center gap-2"
              >
                <RefreshCw size={18} />
                Try Again
              </button>
              <button 
                onClick={onBack}
                className="px-8 py-4 bg-zinc-100 text-zinc-900 rounded-full font-medium hover:scale-105 active:scale-95 transition-all"
              >
                Go Home
              </button>
            </div>
          </motion.div>
        ) : questions.length > 0 ? (
          <div className="space-y-8">
            <div className="flex items-center justify-between text-xs font-bold uppercase tracking-widest text-zinc-400">
              <span>Question {currentQuestionIndex + 1} of {questions.length}</span>
              <span>Score: {score}</span>
            </div>

            <div className="bg-white rounded-[40px] p-10 shadow-2xl shadow-zinc-200/50 border border-zinc-100 space-y-8">
              <h3 className="text-2xl font-medium leading-tight">
                {questions[currentQuestionIndex].question}
              </h3>

              <div className="grid gap-3">
                {questions[currentQuestionIndex]?.options?.map((option, i) => {
                  const isCorrect = option === questions[currentQuestionIndex].correctAnswer;
                  const isSelected = option === selectedOption;
                  
                  let buttonClass = "bg-zinc-50 border-zinc-100 text-zinc-700 hover:border-zinc-300";
                  if (isAnswered) {
                    if (isCorrect) buttonClass = "bg-emerald-50 border-emerald-200 text-emerald-700";
                    else if (isSelected) buttonClass = "bg-red-50 border-red-200 text-red-700";
                    else buttonClass = "bg-zinc-50 border-zinc-100 text-zinc-300 opacity-50";
                  }

                  return (
                    <motion.button
                      whileHover={!isAnswered ? { x: 4 } : {}}
                      key={i}
                      onClick={() => handleOptionSelect(option)}
                      disabled={isAnswered}
                      className={`w-full p-4 rounded-2xl border transition-all text-left flex items-center justify-between ${buttonClass}`}
                    >
                      <span className="font-medium">{option}</span>
                      {isAnswered && isCorrect && <CheckCircle2 size={18} />}
                      {isAnswered && isSelected && !isCorrect && <XCircle size={18} />}
                    </motion.button>
                  );
                })}
              </div>

              <AnimatePresence>
                {isAnswered && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-6 bg-indigo-50 rounded-2xl border border-indigo-100 space-y-2"
                  >
                    <p className="text-indigo-900 text-sm font-medium">Explanation</p>
                    <p className="text-indigo-700 text-sm italic font-serif leading-relaxed">
                      {questions[currentQuestionIndex].explanation}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>

              {isAnswered && (
                <button 
                  onClick={handleNext}
                  className="w-full py-4 bg-black text-white rounded-full font-medium hover:scale-[1.02] active:scale-[0.98] transition-all"
                >
                  {currentQuestionIndex === questions.length - 1 ? 'Finish Quiz' : 'Next Question'}
                </button>
              )}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
};

export default QuizView;
