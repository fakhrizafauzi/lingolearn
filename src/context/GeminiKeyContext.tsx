import React, { createContext, useContext, useState, useEffect } from 'react';

interface GeminiKeyContextType {
  apiKey: string;
  setApiKey: (key: string) => void;
  resetApiKey: () => void;
  isUsingCustomKey: boolean;
}

const GeminiKeyContext = createContext<GeminiKeyContextType | undefined>(undefined);

export const GeminiKeyProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [apiKey, setInternalApiKey] = useState<string>('');
  const [isUsingCustomKey, setIsUsingCustomKey] = useState(false);

  useEffect(() => {
    const savedKey = localStorage.getItem('gemini_api_key');
    if (savedKey) {
      setInternalApiKey(savedKey);
      setIsUsingCustomKey(true);
    }
  }, []);

  const setApiKey = (key: string) => {
    if (key.trim()) {
      localStorage.setItem('gemini_api_key', key.trim());
      setInternalApiKey(key.trim());
      setIsUsingCustomKey(true);
    } else {
      resetApiKey();
    }
  };

  const resetApiKey = () => {
    localStorage.removeItem('gemini_api_key');
    setInternalApiKey('');
    setIsUsingCustomKey(false);
  };

  return (
    <GeminiKeyContext.Provider value={{ apiKey, setApiKey, resetApiKey, isUsingCustomKey }}>
      {children}
    </GeminiKeyContext.Provider>
  );
};

export const useGeminiKey = () => {
  const context = useContext(GeminiKeyContext);
  if (context === undefined) {
    throw new Error('useGeminiKey must be used within a GeminiKeyProvider');
  }
  return context;
};
