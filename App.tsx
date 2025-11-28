import React, { useState, useEffect } from 'react';
import { Globe2, BrainCircuit, AlertCircle, Loader2, Newspaper, RefreshCcw } from 'lucide-react';
import { Button } from './components/Button';
import { VocabCardItem } from './components/VocabCardItem';
import { generateTrendingVocab } from './services/geminiService';
import { Tab, VocabCard, LoadingState } from './types';

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>(Tab.INPUT);
  const [vocabList, setVocabList] = useState<VocabCard[]>([]);
  const [selectedCardIndex, setSelectedCardIndex] = useState<number>(-1);
  
  const [loading, setLoading] = useState<LoadingState>({ isGenerating: false, message: '' });
  const [error, setError] = useState<string | null>(null);

  // Keyboard Navigation for Cards (N = Next, B = Before, J = PageDown, K = PageUp)
  useEffect(() => {
    if (activeTab !== Tab.STUDY) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      // Avoid interference with browser inputs
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

      const key = e.key.toLowerCase();
      
      if (key === 'n') {
        setSelectedCardIndex(prev => {
           // If nothing selected, select first (0)
           // If last selected, stay at last
           const next = prev + 1;
           return next < vocabList.length ? next : prev;
        });
      } else if (key === 'b') {
        setSelectedCardIndex(prev => {
            // If first selected, stay at first
            const next = prev - 1;
            return next >= 0 ? next : prev;
        });
      } else if (key === 'j') {
        // Scroll Down (Page Down simulation)
        window.scrollBy({ top: window.innerHeight / 2, behavior: 'smooth' });
      } else if (key === 'k') {
        // Scroll Up (Page Up simulation)
        window.scrollBy({ top: -(window.innerHeight / 2), behavior: 'smooth' });
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeTab, vocabList.length]);

  const handleGenerateTrending = async () => {
    setLoading({ isGenerating: true, message: 'Searching global news & extracting vocabulary...' });
    setError(null);
    setSelectedCardIndex(-1); // Reset selection

    try {
      const result = await generateTrendingVocab();
      if (result.length === 0) {
        setError("Could not generate vocabulary. Please try again.");
      } else {
        setVocabList(result);
        setActiveTab(Tab.STUDY);
      }
    } catch (err: any) {
      setError(err.message || "Failed to generate materials. Please check your API Key.");
    } finally {
      setLoading({ isGenerating: false, message: '' });
    }
  };

  const renderContent = () => {
    if (loading.isGenerating) {
      return (
        <div className="flex flex-col items-center justify-center h-64 space-y-6 animate-in fade-in duration-500">
          <div className="relative">
            <div className="absolute inset-0 bg-emerald-500/20 rounded-full blur-xl animate-pulse"></div>
            <Loader2 className="w-16 h-16 text-emerald-500 animate-spin relative z-10" />
          </div>
          <div className="text-center space-y-2">
            <p className="text-xl text-slate-300 font-medium">{loading.message}</p>
            <p className="text-sm text-slate-500">Scanning real-time events with Gemini 2.5</p>
          </div>
        </div>
      );
    }

    switch (activeTab) {
      case Tab.INPUT:
        return (
          <div className="max-w-xl mx-auto space-y-8 animate-in slide-in-from-bottom-4 duration-500 py-10">
            <div className="text-center space-y-4 mb-8">
              <div className="inline-flex items-center justify-center p-4 bg-emerald-600/10 rounded-full mb-2">
                <Globe2 className="w-12 h-12 text-emerald-500" />
              </div>
              <h2 className="text-3xl font-bold text-white">TrendLingo</h2>
              <p className="text-slate-400">
                Stay updated and learn English simultaneously. 
                <br />
                Generate vocabulary based on today's top global headlines.
              </p>
            </div>

            <div className="bg-slate-800/50 p-8 rounded-2xl border border-slate-700 shadow-xl space-y-6 backdrop-blur-sm">
              
              <div className="space-y-4">
                <div className="bg-slate-900/50 p-4 rounded-xl border border-slate-700/50">
                  <h3 className="text-indigo-400 font-semibold mb-2 flex items-center gap-2">
                    <Newspaper className="w-4 h-4" />
                    How it works
                  </h3>
                  <ul className="text-sm text-slate-400 space-y-2 list-disc pl-4">
                    <li>AI scans real-time global news events</li>
                    <li>Selects 10 relevant B1/B2 level words</li>
                    <li>Creates context sentences based on actual news</li>
                    <li>Provides simple A2 definitions</li>
                  </ul>
                </div>
              </div>

              {error && (
                <div className="bg-red-900/20 border border-red-500/50 text-red-200 p-4 rounded-lg flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 shrink-0 text-red-400 mt-0.5" />
                  <div className="text-sm">
                    <p className="font-semibold">Error</p>
                    <p>{error}</p>
                  </div>
                </div>
              )}

              <Button 
                onClick={handleGenerateTrending}
                variant="primary"
                className="w-full h-14 text-lg bg-emerald-600 hover:bg-emerald-500 shadow-emerald-500/20"
              >
                <RefreshCcw className="w-5 h-5 mr-2" />
                Generate Daily Vocabulary (10 Words)
              </Button>
            </div>
          </div>
        );

      case Tab.STUDY:
        return (
          <div className="animate-in fade-in zoom-in-95 duration-500">
             <div className="flex justify-between items-center mb-6">
              <div>
                <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                  <Newspaper className="text-emerald-500" />
                  Today's News Vocabulary
                </h2>
                <p className="text-slate-400 text-sm mt-1">10 words from current events (A2/B1 Level)</p>
                <p className="text-slate-500 text-xs mt-2 font-mono">
                  Shortcuts: [N] Next, [B] Prev, [J] PageDown, [K] PageUp
                </p>
              </div>
              <Button variant="ghost" onClick={() => setActiveTab(Tab.INPUT)}>
                Back to Home
              </Button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {vocabList.map((card, index) => (
                <VocabCardItem 
                  key={index} 
                  card={card} 
                  index={index}
                  isActive={index === selectedCardIndex}
                  onSelect={() => setSelectedCardIndex(index)}
                />
              ))}
            </div>
          </div>
        );
        
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-[#0f172a] bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-900 via-[#0f172a] to-black">
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-md sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-br from-emerald-500 to-teal-600 p-2 rounded-lg shadow-lg shadow-emerald-500/20">
              <BrainCircuit className="text-white w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
                TrendLingo
              </h1>
              <p className="text-xs text-slate-500 font-medium">Learn English from News</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
             {/* API Status Indicator */}
             <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-800/80 border border-slate-700 backdrop-blur-sm">
                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                <span className="text-xs text-emerald-200 font-medium">Gemini 2.5 Flash Live</span>
             </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-4 py-8">
        {renderContent()}
      </main>

      {/* Simple Footer */}
      <footer className="text-center py-8 text-slate-600 text-sm">
        <p>&copy; {new Date().getFullYear()} TrendLingo. Powered by Google Gemini 2.5.</p>
      </footer>
    </div>
  );
}