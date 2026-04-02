"use client";

import { useState, useEffect, useRef } from "react";

interface Message {
  id: string;
  text: string;
  timestamp: string;
  color: string;
}

const COLORS = [
  "from-blue-400 to-blue-600",
  "from-purple-400 to-purple-600",
  "from-pink-400 to-pink-600",
  "from-emerald-400 to-emerald-600",
  "from-orange-400 to-orange-600",
];

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  // Scroll to bottom when new messages arrive
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    const newMessage: Message = {
      id: Date.now().toString(),
      text: inputValue.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
    };

    setMessages((prev) => [...prev, newMessage]);
    setInputValue("");
  };

  return (
    <div className="min-h-screen bg-[#0f172a] text-white flex flex-col items-center p-4 md:p-8 font-sans selection:bg-blue-500/30">
      {/* Background Decorative Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-blue-600/20 blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-purple-600/20 blur-[120px]" />
      </div>

      {/* Content Container */}
      <main className="relative z-10 w-full max-w-2xl flex flex-col h-[85vh] bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl shadow-2xl overflow-hidden">
        {/* Header */}
        <header className="p-6 border-b border-white/10 flex items-center justify-between bg-white/5">
          <div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
              Live Message Board
            </h1>
            <p className="text-sm text-slate-400">당신의 메시지를 남겨보세요.</p>
          </div>
          <div className="px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-xs font-medium text-blue-400 animate-pulse">
            LIVE
          </div>
        </header>

        {/* Message List */}
        <div 
          ref={scrollRef}
          className="flex-1 overflow-y-auto p-6 space-y-6 scroll-smooth"
        >
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-slate-500 space-y-4">
              <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center border border-white/10">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
              </div>
              <p>아직 메시지가 없습니다. 첫 메시지를 남겨보세요!</p>
            </div>
          ) : (
            messages.map((msg) => (
              <div 
                key={msg.id} 
                className="group flex flex-col items-start animate-in fade-in slide-in-from-bottom-4 duration-500"
              >
                <div className="flex items-end space-x-2">
                  <div className={`px-4 py-3 rounded-2xl rounded-bl-none bg-gradient-to-br ${msg.color} shadow-lg shadow-blue-500/10`}>
                    <p className="text-sm md:text-base font-medium">{msg.text}</p>
                  </div>
                  <span className="text-[10px] text-slate-500 font-mono mb-1">{msg.timestamp}</span>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Input Form */}
        <form 
          onSubmit={handleSendMessage}
          className="p-6 bg-white/5 border-t border-white/10"
        >
          <div className="flex items-center space-x-3">
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="메시지를 입력하세요..."
              className="flex-1 bg-white/5 border border-white/10 rounded-2xl px-6 py-4 outline-none focus:ring-2 focus:ring-blue-500/50 transition-all placeholder:text-slate-500 text-sm md:text-base focus:bg-white/10"
            />
            <button
              type="submit"
              disabled={!inputValue.trim()}
              className="p-4 rounded-2xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:hover:bg-blue-600 transition-all shadow-lg shadow-blue-600/20 group"
            >
              <svg 
                className="w-6 h-6 rotate-90 transform group-hover:translate-x-1 transition-transform" 
                fill="none" 
                stroke="currentColor" 
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
              </svg>
            </button>
          </div>
        </form>
      </main>

      {/* Footer Info */}
      <footer className="mt-8 text-center text-slate-500 text-sm">
        <p>© 2026 Interactive Message App • Built with Next.js</p>
      </footer>
    </div>
  );
}
