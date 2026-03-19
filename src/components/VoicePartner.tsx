import React, { useEffect, useRef, useState, useCallback } from 'react';
import { GoogleGenAI, Modality, LiveServerMessage, Type, ThinkingLevel } from '@google/genai';
import { motion, AnimatePresence } from 'motion/react';
import ReactMarkdown from 'react-markdown';
import { Mic, MicOff, Volume2, VolumeX, Loader2, Languages, ArrowLeft, Settings, FileText, X, Square, Key, AlertCircle } from 'lucide-react';
import { useGeminiKey } from '../context/GeminiKeyContext';
import { Language, VoiceName } from '../types';
import { arrayBufferToBase64, base64ToArrayBuffer, float32ToInt16, int16ToFloat32 } from '../services/audioUtils';
import { VOICE_OPTIONS } from '../constants';

interface VoicePartnerProps {
  nativeLanguage: Language;
  targetLanguage: Language;
  onBack: () => void;
}

const VoicePartner: React.FC<VoicePartnerProps> = ({ nativeLanguage, targetLanguage, onBack }) => {
  const [isConnected, setIsConnected] = useState(false);
  const isConnectedRef = useRef(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isUserSpeaking, setIsUserSpeaking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [transcription, setTranscription] = useState<string>('');
  const [modelText, setModelText] = useState<string>('');
  const [modelTranslation, setModelTranslation] = useState<string>('');
  const currentTurnTextRef = useRef<string>('');
  const translationTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const lastTranslatedTextRef = useRef<string>('');
  const [selectedVoice, setSelectedVoice] = useState<VoiceName>('Zephyr');
  const [showSettings, setShowSettings] = useState(false);
  const { apiKey: globalApiKey } = useGeminiKey();
  const [summary, setSummary] = useState<string | null>(null);
  const [isSummarizing, setIsSummarizing] = useState(false);
  const [conversationHistory, setConversationHistory] = useState<{id: string, role: 'user' | 'model', text: string, translation?: string}[]>([]);
  const currentUserTextRef = useRef<string>('');

  const sessionPromiseRef = useRef<Promise<any> | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const audioQueueRef = useRef<Float32Array[]>([]);
  const isPlayingRef = useRef(false);

  const stopAudio = useCallback(() => {
    if (processorRef.current) {
      processorRef.current.disconnect();
      processorRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }
    isPlayingRef.current = false;
    audioQueueRef.current = [];
  }, []);

  const playNextInQueue = useCallback(() => {
    if (!audioContextRef.current || isPlayingRef.current) {
      return;
    }

    if (audioQueueRef.current.length === 0) {
      setIsSpeaking(false);
      return;
    }

    isPlayingRef.current = true;
    setIsSpeaking(true);
    const chunk = audioQueueRef.current.shift()!;
    const buffer = audioContextRef.current.createBuffer(1, chunk.length, 24000);
    buffer.getChannelData(0).set(chunk);

    const source = audioContextRef.current.createBufferSource();
    source.buffer = buffer;
    source.connect(audioContextRef.current.destination);
    source.onended = () => {
      isPlayingRef.current = false;
      playNextInQueue();
    };
    source.start();
  }, []);

  const getApiKey = () => {
    // Priority: 1. Custom key from settings, 2. Env variable (try different names)
    return globalApiKey || 
           (import.meta as any).env?.VITE_GEMINI_API_KEY || 
           (process.env as any).GEMINI_API_KEY || 
           (process.env as any).API_KEY || 
           "";
  };

  const getAI = () => {
    return new GoogleGenAI({ apiKey: getApiKey() });
  };

  const translateText = useCallback(async (text: string, role: 'user' | 'model', id: string) => {
    try {
      const ai = getAI();
      const prompt = role === 'model' 
        ? `Translate this ${targetLanguage.name} text to ${nativeLanguage.name}. Provide ONLY the translation: "${text}"`
        : `Translate this ${nativeLanguage.name} text to ${targetLanguage.name}. Provide ONLY the translation: "${text}"`;
      
      const response = await ai.models.generateContent({
        model: "gemini-2.0-flash",
        contents: prompt,
      });
      
      const translation = response.text?.trim() || '';
      
      setConversationHistory(prev => {
        return prev.map(item => {
          if (item.id === id) {
            return { ...item, translation };
          }
          return item;
        });
      });
    } catch (err) {
      console.error("History translation error:", err);
    }
  }, [targetLanguage.name, nativeLanguage.name]);

  const finalizeModelTurn = useCallback(() => {
    if (currentTurnTextRef.current.trim()) {
      const text = currentTurnTextRef.current.trim();
      const id = Math.random().toString(36).substring(7);
      setConversationHistory(prev => [...prev, { id, role: 'model', text }]);
      currentTurnTextRef.current = '';
      setModelText('');
      translateText(text, 'model', id);
    }
  }, [translateText]);

  const finalizeUserTurn = useCallback(() => {
    if (currentUserTextRef.current.trim()) {
      const text = currentUserTextRef.current.trim();
      const id = Math.random().toString(36).substring(7);
      setConversationHistory(prev => [...prev, { id, role: 'user', text }]);
      currentUserTextRef.current = '';
      setTranscription('');
      translateText(text, 'user', id);
    }
  }, [translateText]);

  const startSession = async () => {
    try {
      setIsConnecting(true);
      setError(null);
      
      const apiKey = getApiKey();
      if (!apiKey) {
        setIsConnecting(false);
        setError("API Key is missing. Please set it in Settings (top right).");
        return;
      }

      setConversationHistory([]);
      setSummary(null);

      // Ensure AudioContext is resumed
      if (audioContextRef.current?.state === 'suspended') {
        await audioContextRef.current.resume();
      }

      const ai = new GoogleGenAI({ apiKey, apiVersion: "v1alpha" });
      
      const session = ai.live.connect({
        model: "gemini-2.0-flash-exp",
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: selectedVoice } },
          },
          systemInstruction: {
            parts: [{
              text: `You are a friendly language learning partner. 
              The user's native language is ${nativeLanguage.name} and they want to practice ${targetLanguage.name}.
              
              STRICT RULES:
              1. Speak ONLY in ${targetLanguage.name}.
              2. DO NOT output any internal monologue, thinking, reasoning, or meta-commentary.
              3. Your output MUST ONLY contain the exact words you are speaking to the user.
              4. If you need to correct the user, do it naturally within the conversation in ${targetLanguage.name}.
              
              Start by greeting the user in ${targetLanguage.name} and asking them how their day is going.`
            }]
          },
          outputAudioTranscription: {},
        },
        callbacks: {
          onopen: () => {
            setIsConnected(true);
            isConnectedRef.current = true;
            setIsConnecting(false);
            startAudioCapture();
          },
          onmessage: async (message: LiveServerMessage) => {
            const serverContent = message.serverContent;
            if (!serverContent) return;

            // 1. Handle User Transcription
            if (serverContent.inputTranscription?.text) {
              // Guard: Ignore user transcription if the AI is currently speaking
              // This helps prevent echo/feedback from being recorded as user speech
              if (isPlayingRef.current) return;

              const text = serverContent.inputTranscription.text.trim();
              if (text) {
                // If model was speaking, finalize its turn before starting user turn
                if (currentTurnTextRef.current.trim()) {
                  finalizeModelTurn();
                }
                currentUserTextRef.current = text;
                setTranscription(text);
              }
            }

            // 2. Handle Model Turn
            if (serverContent.modelTurn) {
              // Any model activity means the user's turn is over
              if (currentUserTextRef.current.trim()) {
                finalizeUserTurn();
              }

              if (serverContent.modelTurn.parts) {
                const parts = serverContent.modelTurn.parts;
                const audioPart = parts.find(p => p.inlineData);
                const textPart = parts.find(p => p.text);

                if (audioPart?.inlineData?.data) {
                  const pcmData = new Int16Array(base64ToArrayBuffer(audioPart.inlineData.data));
                  const float32Data = int16ToFloat32(pcmData);
                  audioQueueRef.current.push(float32Data);
                  if (!isPlayingRef.current) {
                    playNextInQueue();
                  }
                }

                if (textPart?.text) {
                  const text = textPart.text;
                  // Remove thinking tags
                  const filteredText = text.replace(/<thinking>[\s\S]*?<\/thinking>/gi, '').trim();
                  
                  if (filteredText) {
                    // Avoid duplicate appends if the API sends cumulative text (though usually it's chunks)
                    // For safety, we'll check if the filteredText is already at the end
                    if (!currentTurnTextRef.current.endsWith(filteredText)) {
                      if (currentTurnTextRef.current && !currentTurnTextRef.current.endsWith(' ')) {
                        currentTurnTextRef.current += ' ';
                      }
                      currentTurnTextRef.current += filteredText;
                      setModelText(currentTurnTextRef.current);
                    }
                  }
                }
              }
            }

            // 3. Handle Interruption
            if (serverContent.interrupted) {
              // Finalize what was said before clearing
              if (currentTurnTextRef.current.trim()) {
                finalizeModelTurn();
              }
              
              audioQueueRef.current = [];
              isPlayingRef.current = false;
              setIsSpeaking(false);
              currentTurnTextRef.current = '';
              setModelText('');
              setModelTranslation('');
              setTranscription('');
              currentUserTextRef.current = '';
            }

            // 4. Handle Turn Complete
            if (serverContent.turnComplete) {
              finalizeModelTurn();
            }
          },
          onclose: () => {
            setIsConnected(false);
            isConnectedRef.current = false;
            stopAudio();
          },
          onerror: (err) => {
            console.error("Live API Error:", err);
            setError(`Connection error: ${err instanceof Error ? err.message : 'Unknown error'}. Please check your API key and connection.`);
            setIsConnected(false);
            isConnectedRef.current = false;
            stopAudio();
          }
        }
      });

      sessionPromiseRef.current = session;
    } catch (err) {
      console.error("Failed to start session:", err);
      setError(`Failed to connect: ${err instanceof Error ? err.message : 'Unknown error'}. Please verify your API key and network.`);
      setIsConnecting(false);
    }
  };

  const generateSummary = async () => {
    // Calculate final history locally to avoid stale state issues
    let finalHistory = [...conversationHistory];
    
    if (currentTurnTextRef.current.trim()) {
      const text = currentTurnTextRef.current.trim();
      finalHistory.push({ id: 'final-model-' + Date.now(), role: 'model', text });
      finalizeModelTurn();
    }
    
    if (currentUserTextRef.current.trim()) {
      const text = currentUserTextRef.current.trim();
      finalHistory.push({ id: 'final-user-' + Date.now(), role: 'user', text });
      finalizeUserTurn();
    }

    if (finalHistory.length === 0) {
      setError("No conversation history to summarize yet.");
      return;
    }
    
    setIsSummarizing(true);
    try {
      const ai = getAI();
      const historyText = finalHistory.map(h => `${h.role}: ${h.text}`).join('\n');
      const response = await ai.models.generateContent({
        model: "gemini-2.0-flash",
        contents: `You are an expert language tutor. Analyze this conversation history and provide a structured, encouraging feedback report in ${nativeLanguage.name}.
        
        Use the following Markdown structure:
        # 🌟 Session Overview
        [A brief, warm summary of the conversation]
        
        ## 📚 New Vocabulary
        * [Word/Phrase] - [Meaning]
        
        ## 💡 Grammar & Usage Tips
        * [Specific feedback on how to improve]
        
        ## 🎯 Next Steps
        * [Actionable advice for the next session]
        
        Conversation history:
        ${historyText}`,
      });
      setSummary(response.text || "No summary available.");
    } catch (err) {
      console.error("Failed to generate summary:", err);
    } finally {
      setIsSummarizing(false);
    }
  };

  const startAudioCapture = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      if (!audioContextRef.current) {
        audioContextRef.current = new AudioContext({ sampleRate: 16000 });
      }
      const audioContext = audioContextRef.current;

      const source = audioContext.createMediaStreamSource(stream);
      const processor = audioContext.createScriptProcessor(4096, 1, 1);
      processorRef.current = processor;

      source.connect(processor);
      processor.connect(audioContext.destination);

      processor.onaudioprocess = (e) => {
        if (isConnectedRef.current && sessionPromiseRef.current) {
          try {
            const inputData = e.inputBuffer.getChannelData(0);
            const pcmData = float32ToInt16(inputData);
            const base64Data = arrayBufferToBase64(pcmData.buffer);
            
            const session = sessionPromiseRef.current;
            // Standard format and alternative formats for sending audio chunks to Multimodal Live API
            // Try different structures based on common SDK patterns
            try {
              if (typeof (session as any).send === 'function') {
                (session as any).send({
                  realtime_input: {
                    media_chunks: [{ data: base64Data, mime_type: 'audio/pcm;rate=16000' }]
                  }
                });
              } else if (typeof (session as any).sendRealtimeInput === 'function') {
                (session as any).sendRealtimeInput({
                  mediaChunks: [{ data: base64Data, mimeType: 'audio/pcm;rate=16000' }]
                });
              }
            } catch (sendErr) {
              // Try simpler payload as last resort
              (session as any).send?.({
                media_chunks: [{ data: base64Data, mime_type: 'audio/pcm;rate=16000' }]
              });
            }
            
            // Simple visual feedback for user speaking
            const volume = inputData.reduce((acc, val) => acc + Math.abs(val), 0) / inputData.length;
            setIsUserSpeaking(volume > 0.002);
          } catch (err) {
            console.error("Audio processing error:", err);
          }
        }
      };
    } catch (err) {
      console.error("Microphone access denied:", err);
      setError("Microphone access is required for voice practice.");
    }
  };

  const handleToggleConnection = async () => {
    if (isConnected) {
      if (sessionPromiseRef.current) {
        const session = await sessionPromiseRef.current;
        session.close();
      }
      setIsConnected(false);
      isConnectedRef.current = false;
      stopAudio();
      generateSummary();
    } else {
      // Initialize AudioContext on user gesture
      if (!audioContextRef.current) {
        audioContextRef.current = new AudioContext({ sampleRate: 16000 });
      }
      startSession();
    }
  };

  useEffect(() => {
    if (!modelText || !isConnected || modelText === lastTranslatedTextRef.current) return;

    if (translationTimeoutRef.current) {
      clearTimeout(translationTimeoutRef.current);
    }

    translationTimeoutRef.current = setTimeout(async () => {
      try {
        const ai = getAI();
        const response = await ai.models.generateContent({
          model: "gemini-3-flash-preview",
          contents: `Translate this ${targetLanguage.name} text to ${nativeLanguage.name}. Provide ONLY the translation, no extra text: "${modelText}"`,
        });
        const translation = response.text?.trim() || '';
        setModelTranslation(translation);
        lastTranslatedTextRef.current = modelText;
      } catch (err) {
        console.error("Translation error:", err);
      }
    }, 400); // Debounce for 400ms

    return () => {
      if (translationTimeoutRef.current) {
        clearTimeout(translationTimeoutRef.current);
      }
    };
  }, [modelText, isConnected, targetLanguage.name, nativeLanguage.name]);

  useEffect(() => {
    return () => {
      if (sessionPromiseRef.current) {
        sessionPromiseRef.current.then(s => s.close());
      }
      stopAudio();
    };
  }, [stopAudio]);

  return (
    <div className="min-h-screen bg-zinc-950 text-white flex flex-col items-center justify-center p-4 sm:p-8 relative overflow-hidden">
      {/* Background Atmosphere */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className={`
          absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] rounded-full blur-[120px] transition-all duration-1000 opacity-20
          ${isConnected ? (isSpeaking ? 'bg-indigo-500 scale-110' : 'bg-emerald-500 scale-100') : 'bg-zinc-800 scale-90'}
        `} />
      </div>

      <header className="absolute top-8 left-8 right-8 flex justify-between items-center z-20">
        <div className="flex items-center gap-3">
          <button 
            onClick={onBack}
            className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-white/5 border border-white/10 flex items-center justify-center hover:bg-white/10 transition-all"
            title="Back to Home"
          >
            <ArrowLeft size={20} />
          </button>
          
          <button 
            onClick={() => setShowSettings(!showSettings)}
            className={`w-10 h-10 sm:w-12 sm:h-12 rounded-full border flex items-center justify-center transition-all ${showSettings ? 'bg-indigo-600 border-indigo-500 text-white' : 'bg-white/5 border-white/10 text-white hover:bg-white/10'}`}
            title="Voice Settings"
          >
            <Settings size={20} />
          </button>

          {conversationHistory.length > 0 && (
            <button 
              onClick={generateSummary}
              disabled={isSummarizing}
              className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center hover:bg-indigo-600/30 transition-all text-indigo-400 disabled:opacity-50"
              title="Generate Summary"
            >
              {isSummarizing ? <Loader2 size={20} className="animate-spin" /> : <FileText size={20} />}
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          {/* We keep this side empty for now to avoid overlap with Global Settings button which is at top-6 right-6 */}
        </div>
      </header>

      <AnimatePresence>
        {showSettings && (
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="absolute top-24 left-8 w-64 bg-zinc-900 border border-zinc-800 rounded-3xl p-6 z-30 shadow-2xl"
          >
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xs font-bold uppercase tracking-widest text-zinc-500">Voice Settings</h3>
              <button onClick={() => setShowSettings(false)} className="text-zinc-600 hover:text-white">
                <X size={16} />
              </button>
            </div>
            <div className="space-y-4">
              <div className="space-y-2">
                <h4 className="text-[10px] uppercase tracking-widest text-zinc-500 font-bold px-1">Voice Selection</h4>
                {VOICE_OPTIONS.map((voice) => (
                  <button
                    key={voice.id}
                    onClick={() => { setSelectedVoice(voice.id); setShowSettings(false); }}
                    className={`w-full p-3 rounded-xl text-left text-sm transition-all ${selectedVoice === voice.id ? 'bg-indigo-600 text-white' : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700'}`}
                  >
                    {voice.name}
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <main className="flex-1 flex flex-col items-center justify-center max-w-4xl mx-auto w-full p-6 gap-12 relative">
        {/* Central Visualizer Section */}
        <div className="relative w-full flex flex-col items-center justify-center">
          {/* Ambient Glow */}
          <AnimatePresence>
            {isConnected && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ 
                  opacity: isSpeaking ? 0.4 : 0.15,
                  scale: isSpeaking ? 1.2 : 1,
                }}
                exit={{ opacity: 0, scale: 0.8 }}
                className={`absolute w-64 h-64 rounded-full blur-[100px] transition-colors duration-1000 ${
                  isSpeaking ? 'bg-indigo-500' : isUserSpeaking ? 'bg-emerald-500' : 'bg-zinc-700'
                }`}
              />
            )}
          </AnimatePresence>

          {/* Main Spectrum */}
          <div className="relative h-48 flex items-center justify-center gap-2 z-10">
            <AnimatePresence>
              {isConnected ? (
                [...Array(40)].map((_, i) => (
                  <motion.div
                    key={i}
                    animate={{
                      height: isSpeaking || isUserSpeaking ? [12, Math.random() * 120 + 20, 12] : 12,
                      opacity: isSpeaking || isUserSpeaking ? 1 : 0.3,
                      backgroundColor: isSpeaking ? '#6366f1' : isUserSpeaking ? '#10b981' : '#3f3f46'
                    }}
                    transition={{
                      duration: 0.25,
                      repeat: Infinity,
                      delay: i * 0.01
                    }}
                    className="w-2 rounded-full shadow-[0_0_20px_rgba(99,102,241,0.15)]"
                  />
                ))
              ) : (
                <div className="flex flex-col items-center gap-6 text-zinc-600">
                  <div className="w-24 h-24 rounded-full bg-zinc-900/50 border border-zinc-800 flex items-center justify-center">
                    <Mic className="w-10 h-10 opacity-20" />
                  </div>
                  <div className="text-center space-y-2">
                    <p className="text-xl font-light tracking-widest uppercase">Ready to Practice</p>
                    <p className="text-xs opacity-50 tracking-[0.2em]">Tap the microphone to begin</p>
                  </div>
                </div>
              )}
            </AnimatePresence>
          </div>

          {/* Status Indicator */}
          <AnimatePresence>
            {isConnected && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="mt-12 flex flex-col items-center gap-2"
              >
                <div className="flex items-center gap-3 px-4 py-2 rounded-full bg-zinc-900/50 border border-white/5 backdrop-blur-md">
                  <div className={`w-2 h-2 rounded-full ${isSpeaking ? 'bg-indigo-500 animate-pulse' : isUserSpeaking ? 'bg-emerald-500 animate-pulse' : 'bg-zinc-700'}`} />
                  <span className="text-[10px] uppercase tracking-[0.3em] font-black text-zinc-400">
                    {isSpeaking ? 'AI Speaking' : isUserSpeaking ? 'Listening' : 'Waiting'}
                  </span>
                </div>
                
              </motion.div>
            )}
          </AnimatePresence>
          
          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="mt-8 p-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs text-center max-w-sm flex items-center gap-3 z-30"
              >
                <AlertCircle size={16} className="shrink-0" />
                <p>{error}</p>
                <button onClick={() => setError(null)} className="ml-auto text-red-400/50 hover:text-red-400" title="Dismiss">
                  <X size={14} />
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Action Button */}
        <div className="flex flex-col items-center gap-8">
          <button
            onClick={handleToggleConnection}
            disabled={isConnecting || isSummarizing}
            className={`
              group relative flex items-center justify-center w-24 h-24 rounded-full transition-all duration-500
              ${isConnected 
                ? 'bg-zinc-900 border border-zinc-800 hover:bg-red-950/30 hover:border-red-500/50 text-red-500' 
                : 'bg-white text-black hover:scale-110 active:scale-95 shadow-[0_0_40px_rgba(255,255,255,0.1)]'}
              ${(isConnecting || isSummarizing) ? 'opacity-50 cursor-not-allowed' : ''}
            `}
          >
            {isConnecting || isSummarizing ? (
              <Loader2 className="animate-spin w-8 h-8" />
            ) : isConnected ? (
              <Square size={28} fill="currentColor" />
            ) : (
              <Mic size={32} />
            )}
            
            {/* Tooltip-like label */}
            <span className="absolute -bottom-12 text-[10px] uppercase tracking-[0.4em] text-zinc-500 font-black whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-300">
              {isConnected ? 'End Session' : 'Start Practice'}
            </span>
          </button>
        </div>

        {/* Loading Summary Overlay */}
        <AnimatePresence>
          {isSummarizing && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-40 bg-zinc-950/80 backdrop-blur-xl flex flex-col items-center justify-center gap-6"
            >
              <div className="relative">
                <Loader2 className="w-16 h-16 text-indigo-500 animate-spin" />
                <div className="absolute inset-0 bg-indigo-500/20 blur-2xl rounded-full animate-pulse" />
              </div>
              <div className="text-center space-y-2">
                <p className="text-xs uppercase tracking-[0.4em] font-black text-indigo-400">Analyzing Session</p>
                <p className="text-zinc-500 text-[10px] uppercase tracking-widest">Preparing your feedback report...</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Summary Modal */}
      <AnimatePresence>
        {summary && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 bg-black/90 backdrop-blur-md z-50 flex items-center justify-center p-6"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="bg-zinc-900 border border-zinc-800 rounded-[40px] p-10 w-full max-w-2xl max-h-[80vh] overflow-y-auto space-y-8"
            >
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-3 text-indigo-400">
                  <FileText size={24} />
                  <h2 className="text-2xl font-light tracking-tight text-white">Session Summary</h2>
                </div>
                <button onClick={() => setSummary(null)} className="text-zinc-500 hover:text-white">
                  <X size={24} />
                </button>
              </div>
              
              <div className="prose prose-invert max-w-none">
                <div className="text-zinc-300 leading-relaxed font-sans">
                  <ReactMarkdown>{summary}</ReactMarkdown>
                </div>
              </div>

              <button 
                onClick={() => setSummary(null)}
                className="w-full py-4 bg-white text-black rounded-full font-medium hover:scale-[1.02] transition-all"
              >
                Got it
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Footer Info */}
      <footer className="absolute bottom-8 hidden sm:flex gap-8 text-[10px] text-zinc-600 uppercase tracking-[0.2em]">
        <div className="flex items-center gap-2">
          <div className={`w-1.5 h-1.5 rounded-full ${isConnected ? 'bg-emerald-500 animate-pulse' : 'bg-zinc-800'}`} />
          <span>Live Session</span>
        </div>
        <div>Gemini 2.0 Multimodal Live</div>
      </footer>
    </div>
  );
};

export default VoicePartner;
