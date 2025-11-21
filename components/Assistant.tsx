import React, { useState, useRef, useEffect } from 'react';
import { askAssistant } from '../services/geminiService';
import { Language } from '../types';

interface AssistantProps {
  lang: Language;
}

const Assistant: React.FC<AssistantProps> = ({ lang }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [history, setHistory] = useState<{role: 'user'|'model', text: string}[]>([]);
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    const newHistory = [...history, { role: 'user' as const, text: query }];
    setHistory(newHistory);
    setQuery('');
    setLoading(true);

    try {
      // Map history format for Gemini API
      const apiHistory = newHistory.map(h => ({
        role: h.role,
        parts: [{ text: h.text }]
      }));
      
      const answer = await askAssistant(apiHistory, query, lang);
      setHistory([...newHistory, { role: 'model', text: answer }]);
    } catch (err) {
      console.error(err);
      setHistory([...newHistory, { role: 'model', text: 'Sorry, I am having trouble connecting right now.' }]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [history]);

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
      {isOpen && (
        <div className="mb-4 w-80 md:w-96 bg-white rounded-2xl shadow-2xl border border-gray-200 overflow-hidden flex flex-col h-[400px]">
          <div className="bg-primary p-4 text-white font-bold flex justify-between items-center">
             <span>{lang === 'en' ? 'AI Math Tutor' : 'AI 数学助手'}</span>
             <button onClick={() => setIsOpen(false)} className="hover:text-gray-200">✕</button>
          </div>
          
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50" ref={scrollRef}>
            {history.length === 0 && (
              <div className="text-center text-gray-400 text-sm mt-10">
                {lang === 'en' ? 'Ask me anything about math!' : '问我任何关于数学的问题！'}
              </div>
            )}
            {history.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[80%] rounded-xl p-3 text-sm ${msg.role === 'user' ? 'bg-primary text-white' : 'bg-white text-gray-800 shadow'}`}>
                  {msg.text}
                </div>
              </div>
            ))}
            {loading && <div className="text-xs text-gray-400 animate-pulse">Thinking...</div>}
          </div>

          <form onSubmit={handleSubmit} className="p-3 bg-white border-t">
            <div className="flex gap-2">
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={lang === 'en' ? "Type a question..." : "输入问题..."}
                className="flex-1 border rounded-full px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              />
              <button 
                type="submit" 
                disabled={loading}
                className="bg-primary text-white rounded-full w-10 h-10 flex items-center justify-center hover:bg-indigo-600 disabled:opacity-50"
              >
                ➤
              </button>
            </div>
          </form>
        </div>
      )}

      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-16 h-16 bg-gradient-to-tr from-primary to-secondary rounded-full shadow-lg flex items-center justify-center text-white text-3xl font-bold hover:scale-110 transition-transform"
      >
        {isOpen ? '✕' : '🤖'}
      </button>
    </div>
  );
};

export default Assistant;