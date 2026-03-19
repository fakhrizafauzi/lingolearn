export interface Language {
  code: string;
  name: string;
  flag: string;
}

export interface AppState {
  nativeLanguage: Language;
  targetLanguage: Language;
  isPracticing: boolean;
  view: 'home' | 'practice' | 'lessons' | 'quiz' | 'dictionary';
}

export interface Lesson {
  id: string;
  title: string;
  description: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
}

export type VoiceName = 'Puck' | 'Charon' | 'Kore' | 'Fenrir' | 'Zephyr';

export interface VoiceOption {
  id: VoiceName;
  name: string;
  gender: 'Male' | 'Female' | 'Neutral';
}
