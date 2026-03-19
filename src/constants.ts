import { Language, VoiceOption, Lesson } from './types';

export const LANGUAGES: Language[] = [
  { code: 'en-US', name: 'English', flag: '🇺🇸' },
  { code: 'es-ES', name: 'Spanish', flag: '🇪🇸' },
  { code: 'fr-FR', name: 'French', flag: '🇫🇷' },
  { code: 'de-DE', name: 'German', flag: '🇩🇪' },
  { code: 'it-IT', name: 'Italian', flag: '🇮🇹' },
  { code: 'ja-JP', name: 'Japanese', flag: '🇯🇵' },
  { code: 'ko-KR', name: 'Korean', flag: '🇰🇷' },
  { code: 'zh-CN', name: 'Chinese', flag: '🇨🇳' },
  { code: 'pt-BR', name: 'Portuguese', flag: '🇧🇷' },
  { code: 'ru-RU', name: 'Russian', flag: '🇷🇺' },
  { code: 'ar-SA', name: 'Arabic', flag: '🇸🇦' },
  { code: 'hi-IN', name: 'Hindi', flag: '🇮🇳' },
  { code: 'id-ID', name: 'Indonesian', flag: '🇮🇩' },
  { code: 'tr-TR', name: 'Turkish', flag: '🇹🇷' },
  { code: 'nl-NL', name: 'Dutch', flag: '🇳🇱' },
  { code: 'pl-PL', name: 'Polish', flag: '🇵🇱' },
  { code: 'vi-VN', name: 'Vietnamese', flag: '🇻🇳' },
  { code: 'th-TH', name: 'Thai', flag: '🇹🇭' },
];

export const VOICE_OPTIONS: VoiceOption[] = [
  { id: 'Zephyr', name: 'Zephyr (Neutral)', gender: 'Neutral' },
  { id: 'Puck', name: 'Puck (Playful)', gender: 'Male' },
  { id: 'Charon', name: 'Charon (Deep)', gender: 'Male' },
  { id: 'Kore', name: 'Kore (Soft)', gender: 'Female' },
  { id: 'Fenrir', name: 'Fenrir (Strong)', gender: 'Male' },
];

export const SAMPLE_LESSONS: Lesson[] = [
  { id: '1', title: 'Basic Greetings', description: 'Learn how to say hello, goodbye, and introduce yourself.', level: 'Beginner' },
  { id: '2', title: 'Ordering Food', description: 'Practice common phrases used in restaurants and cafes.', level: 'Beginner' },
  { id: '3', title: 'Travel Essentials', description: 'Essential vocabulary for navigating airports, hotels, and public transport.', level: 'Intermediate' },
  { id: '4', title: 'Business Etiquette', description: 'Learn professional language for meetings and networking.', level: 'Advanced' },
];
