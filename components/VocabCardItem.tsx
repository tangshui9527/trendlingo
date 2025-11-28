import React, { useState, useEffect, useCallback, useRef } from 'react';
import { VocabCard } from '../types';
import { BookOpen, Quote, Volume2 } from 'lucide-react';

interface Props {
  card: VocabCard;
  index: number;
  isActive: boolean;
  onSelect: () => void;
}

export const VocabCardItem: React.FC<Props> = ({ card, index, isActive, onSelect }) => {
  const [activeAudio, setActiveAudio] = useState<'none' | 'word' | 'sentence' | 'definition'>('none');
  const cardRef = useRef<HTMLDivElement>(null);

  // Scroll into view when active (useful for keyboard navigation)
  useEffect(() => {
    if (isActive && cardRef.current) {
      // Changed to 'center' to solve the issue where users want it to "auto pagedown" 
      // when selecting items lower in the list (like card #6).
      // 'nearest' often leaves it at the bottom edge. 'center' brings it to focus.
      cardRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [isActive]);

  // Text-to-Speech Helper
  const speak = useCallback((text: string, type: 'word' | 'sentence' | 'definition') => {
    if (!window.speechSynthesis) return;

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    utterance.rate = 0.9;

    utterance.onstart = () => setActiveAudio(type);
    utterance.onend = () => setActiveAudio('none');
    utterance.onerror = () => setActiveAudio('none');

    window.speechSynthesis.speak(utterance);
  }, []);

  // Keyboard Shortcuts Listener (W / S / M)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Only trigger if this card is the active one
      if (!isActive) return;

      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

      const key = e.key.toLowerCase();
      if (key === 'w') {
        speak(card.word, 'word');
      } else if (key === 's') {
        speak(card.sentence, 'sentence');
      } else if (key === 'm') {
        speak(card.definition, 'definition');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isActive, card, speak]);

  // Cleanup speech on unmount
  useEffect(() => {
    return () => {
      window.speechSynthesis.cancel();
    };
  }, []);

  const getHighlightedSentence = () => {
    const parts = card.sentence.split(new RegExp(`(${card.word})`, 'gi'));
    return (
      <>
        {parts.map((part, i) => 
          part.toLowerCase() === card.word.toLowerCase() ? (
            <span key={i} className="text-amber-400 font-bold bg-amber-400/10 px-1 rounded">
              {part}
            </span>
          ) : (
            part
          )
        )}
      </>
    );
  };

  return (
    <div 
      ref={cardRef}
      className={`relative bg-slate-800 rounded-xl p-6 border transition-all duration-300 shadow-sm group
        ${isActive 
          ? 'border-emerald-500 shadow-lg shadow-emerald-500/20 scale-[1.02] z-10' 
          : 'border-slate-700 hover:border-emerald-500/50'
        }
      `}
      onMouseEnter={onSelect}
    >
      {/* Shortcut Indicators (Visible when Active) */}
      <div className={`absolute top-4 right-4 flex gap-2 transition-opacity duration-200 ${isActive ? 'opacity-100' : 'opacity-0'}`}>
        <span className="text-[10px] font-mono bg-slate-900 text-slate-400 px-1.5 py-0.5 rounded border border-slate-700 shadow-sm">
          W: Word
        </span>
        <span className="text-[10px] font-mono bg-slate-900 text-slate-400 px-1.5 py-0.5 rounded border border-slate-700 shadow-sm">
          S: Sentence
        </span>
        <span className="text-[10px] font-mono bg-slate-900 text-slate-400 px-1.5 py-0.5 rounded border border-slate-700 shadow-sm">
          M: Meaning
        </span>
      </div>

      {/* Word Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <span className="flex items-center justify-center w-8 h-8 rounded-full bg-slate-700 text-indigo-400 font-bold text-sm border border-slate-600">
            {index + 1}
          </span>
          <h3 className="text-xl font-bold text-white tracking-wide capitalize">{card.word}</h3>
          
          <button
            onClick={() => speak(card.word, 'word')}
            className={`p-1.5 rounded-full transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 ${
              activeAudio === 'word' 
                ? 'text-emerald-400 bg-emerald-400/10' 
                : 'text-slate-500 hover:text-white hover:bg-slate-700'
            }`}
            title="Listen to word (Press W)"
            aria-label="Listen to word"
          >
            <Volume2 className={`w-5 h-5 ${activeAudio === 'word' ? 'animate-pulse' : ''}`} />
          </button>
        </div>
      </div>

      <div className="space-y-4">
        {/* Sentence Section */}
        <div 
          className="flex gap-3 items-start group/sentence cursor-pointer"
          onClick={() => speak(card.sentence, 'sentence')}
          title="Listen to sentence (Press S)"
        >
          <div className={`mt-1 transition-colors duration-200 ${
            activeAudio === 'sentence' 
              ? 'text-emerald-400' 
              : 'text-slate-500 group-hover/sentence:text-emerald-400'
          }`}>
            <Quote className={`w-5 h-5 ${activeAudio === 'sentence' ? 'opacity-0 absolute' : 'opacity-100'}`} />
            <Volume2 className={`w-5 h-5 ${activeAudio === 'sentence' ? 'opacity-100 animate-pulse' : 'opacity-0 absolute'}`} />
          </div>
          <p className={`text-slate-300 italic leading-relaxed transition-colors ${
            activeAudio === 'sentence' ? 'text-emerald-100' : ''
          }`}>
            "{getHighlightedSentence()}"
          </p>
        </div>

        {/* Definition Section */}
        <div 
          className={`flex gap-3 items-start bg-slate-900/50 p-3 rounded-lg border transition-colors cursor-pointer group/definition ${
             activeAudio === 'definition' ? 'border-emerald-500/50 bg-emerald-900/10' : 'border-slate-700/50 hover:border-slate-600'
          }`}
          onClick={() => speak(card.definition, 'definition')}
          title="Listen to definition (Press M)"
        >
          <div className={`mt-0.5 transition-colors duration-200 ${
            activeAudio === 'definition' 
              ? 'text-emerald-400' 
              : 'text-slate-500 group-hover/definition:text-emerald-500'
          }`}>
             {activeAudio === 'definition' ? (
                <Volume2 className="w-5 h-5 animate-pulse" />
             ) : (
                <BookOpen className="w-5 h-5 shrink-0" />
             )}
          </div>
          <div>
            <span className="text-xs uppercase tracking-wider text-slate-500 font-semibold mb-1 block">Meaning</span>
            <p className={`font-medium transition-colors ${
              activeAudio === 'definition' ? 'text-emerald-100' : 'text-slate-200'
            }`}>
              {card.definition}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};