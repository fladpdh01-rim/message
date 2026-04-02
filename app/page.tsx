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
  const [isSending, setIsSending] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Fetch messages from Google Sheets via Next.js API
  const fetchMessages = async () => {
    try {
      const response = await fetch("/api/messages");
      if (response.ok) {
        const data = await response.json();
        // Assume data is array of { message: string, timestamp: string }
        const formatted = data.map((item: any, index: number) => ({
          id: index.toString(),
          text: item.message,
          timestamp: item.timestamp || "",
          color: COLORS[index % COLORS.length]
        }));
        setMessages(formatted);
      }
    } catch (err) {
      console.error("Fetch error:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchMessages();
    const interval = setInterval(fetchMessages, 5000); // Poll every 5s
    return () => clearInterval(interval);
  }, []);

  // Scroll to bottom when new messages arrive
  useEffect(() => {
    if (scrollRef.current) {
      const { scrollHeight, clientHeight } = scrollRef.current;
      scrollRef.current.scrollTo({ top: scrollHeight - clientHeight, behavior: 'smooth' });
    }
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim() || isSending) return;

    setIsSending(true);
    const textToSend = inputValue.trim();
    setInputValue(""); // Clear input early

    try {
      const response = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: textToSend }),
      });

      if (response.ok) {
        await fetchMessages(); // Refresh list
      } else {
        alert("메시지 저장에 실패했습니다. API 설정을 확인하세요.");
        setInputValue(textToSend); // Restore if failed
      }
    } catch (err) {
      console.error("Send error:", err);
      alert("네트워크 오류가 발생했습니다.");
      setInputValue(textToSend);
    } finally {
      setIsSending(false);
    }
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
            <p className="text-sm text-slate-400">메시지가 Google Sheets에 저장됩니다.</p>
          </div>
          <div className="px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-xs font-medium text-blue-400 flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse" />
            LIVE
          </div>
        </header>

        {/* Message List */}
        <div 
          ref={scrollRef}
          className="flex-1 overflow-y-auto p-6 space-y-6 scroll-smooth"
        >
          {isLoading ? (
            <div className="h-full flex flex-col items-center justify-center space-y-4">
              <div className="w-8 h-8 border-2 border-blue-500/20 border-t-blue-500 rounded-full animate-spin" />
              <p className="text-slate-500 animate-pulse">로딩 중...</p>
            </div>
          ) : messages.length === 0 ? (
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
              disabled={isSending}
              placeholder={isSending ? "메시지 전송 중..." : "메시지를 입력하세요..."}
              className="flex-1 bg-white/5 border border-white/10 rounded-2xl px-6 py-4 outline-none focus:ring-2 focus:ring-blue-500/50 transition-all placeholder:text-slate-500 text-sm md:text-base focus:bg-white/10 disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={!inputValue.trim() || isSending}
              className="p-4 rounded-2xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:hover:bg-blue-600 transition-all shadow-lg shadow-blue-600/20 group"
            >
              {isSending ? (
                <div className="w-6 h-6 border-2 border-white/20 border-t-white rounded-full animate-spin" />
              ) : (
                <svg 
                  className="w-6 h-6 rotate-90 transform group-hover:translate-x-1 transition-transform" 
                  fill="none" 
                  stroke="currentColor" 
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                </svg>
              )}
            </button>
          </div>
        </form>
      </main>

      {/* Footer Info */}
      <footer className="mt-8 text-center text-slate-500 text-sm max-w-md">
        <p>© 2026 Interactive Message App • Built with Next.js</p>
        <p className="mt-2 text-xs opacity-75">주의: .env.local에 NEXT_PUBLIC_GAS_URL이 설정되어 있어야 실시간 동기화가 작동합니다.</p>
      </footer>
    </div>
  );
}
