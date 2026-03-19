import React from 'react';
import { motion } from 'motion/react';
import { Home, BookOpen, GraduationCap, Search, Mic2 } from 'lucide-react';

interface BottomNavProps {
  activeView: 'home' | 'practice' | 'lessons' | 'quiz' | 'dictionary';
  onViewChange: (view: 'home' | 'practice' | 'lessons' | 'quiz' | 'dictionary') => void;
}

const BottomNav: React.FC<BottomNavProps> = ({ activeView, onViewChange }) => {
  const navItems = [
    { id: 'home', label: 'Home', icon: Home },
    // { id: 'practice', label: 'Practice', icon: Mic2 }, // Hidden for now
    { id: 'lessons', label: 'Lessons', icon: BookOpen },
    { id: 'quiz', label: 'Quiz', icon: GraduationCap },
    { id: 'dictionary', label: 'Dict', icon: Search },
  ] as const;

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white/80 backdrop-blur-xl border-t border-zinc-100 px-4 py-2 pb-safe-area-inset-bottom z-50 md:top-0 md:bottom-auto md:left-0 md:w-20 md:h-screen md:flex-col md:border-t-0 md:border-r md:px-0 md:py-8">
      <div className="flex justify-around items-center md:flex-col md:gap-8">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.id;

          return (
            <button
              key={item.id}
              onClick={() => onViewChange(item.id)}
              className="relative flex flex-col items-center gap-1 p-2 group"
            >
              <div className={`
                w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-300
                ${isActive ? 'bg-zinc-900 text-white shadow-lg shadow-zinc-200' : 'text-zinc-400 hover:bg-zinc-50 hover:text-zinc-900'}
              `}>
                <Icon size={24} />
              </div>
              <span className={`text-[10px] font-bold uppercase tracking-widest transition-colors ${isActive ? 'text-zinc-900' : 'text-zinc-400'} md:hidden`}>
                {item.label}
              </span>
              
              {isActive && (
                <motion.div
                  layoutId="activeNav"
                  className="absolute -bottom-1 w-1 h-1 bg-zinc-900 rounded-full md:hidden"
                />
              )}
              
              {isActive && (
                <motion.div
                  layoutId="activeNavDesktop"
                  className="hidden md:block absolute -left-0 w-1 h-8 bg-zinc-900 rounded-r-full"
                />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
};

export default BottomNav;
