import React, { useState, useRef, useEffect } from "react";
import { MessageSquare, X, Send, Sparkles } from "lucide-react";
import { useLanguage } from "../context/LanguageContext";

interface Message {
  sender: "user" | "ai";
  text: string;
}

const QUICK_REPLIES = [
  "Which cities do you deliver to?",
  "Do you have nut-free options?",
  "How far in advance should I book?",
  "What cake sizes do you offer?",
];

const QUICK_REPLIES_NL = [
  "Naar welke steden bezorgen jullie?",
  "Hebben jullie notenvrije opties?",
  "Hoe ver van tevoren moet ik boeken?",
  "Welke taartformaten bieden jullie aan?",
];

interface AiCakeAssistantProps {
  currentSelection?: any;
  onApplySelection?: (suggestion: any) => void;
}

export default function AiCakeAssistant({ currentSelection }: AiCakeAssistantProps) {
  const { t, lang } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { sender: "ai", text: t("chatbot_greeting") }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isOpen]);

  const handleSend = async (messageText?: string) => {
    const userMessage = (messageText || input).trim();
    if (!userMessage || loading) return;

    setInput("");
    setMessages((prev) => [...prev, { sender: "user", text: userMessage }]);
    setLoading(true);

    try {
      const history = messages.slice(1).map((m) => ({
        sender: m.sender === "user" ? "user" : "ai",
        text: m.text,
      }));

      const res = await fetch("/api/gemini/cake-assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: userMessage, history, currentSelection }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setMessages((prev) => [...prev, { sender: "ai", text: data.text }]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { sender: "ai", text: "Namaste! 🙏 I'm Priya. We deliver to Amsterdam, Utrecht & Rotterdam, and all bookings must be 2 weeks in advance. How can I help?" },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const quickReplies = lang === "nl" ? QUICK_REPLIES_NL : QUICK_REPLIES;

  return (
    <>
      {/* Floating Chat Button */}
      <button
        onClick={() => setIsOpen((p) => !p)}
        className="fixed bottom-6 right-6 z-50 w-14 h-14 bg-rose-700 hover:bg-rose-800 text-white rounded-full shadow-2xl shadow-rose-300/60 flex items-center justify-center transition-all hover:scale-110 active:scale-95 cursor-pointer"
        aria-label="Open Namaste Cake chat assistant"
      >
        {isOpen ? <X size={22} /> : <MessageSquare size={22} />}
        {!isOpen && (
          <span className="absolute -top-1 -right-1 w-4 h-4 bg-amber-400 rounded-full animate-ping opacity-75"></span>
        )}
      </button>

      {/* Chat Panel */}
      {isOpen && (
        <div className="fixed bottom-24 right-6 z-50 w-80 sm:w-96 bg-white rounded-3xl shadow-2xl border border-pink-100 flex flex-col overflow-hidden animate-in slide-in-from-bottom-4 duration-200" style={{ maxHeight: "520px" }}>

          {/* Header */}
          <div className="bg-gradient-to-r from-rose-700 to-pink-600 px-4 py-3 flex items-center gap-3">
            <img src="/logo.png" alt="Namaste Cake" className="w-9 h-9 rounded-full border-2 border-white/50 object-contain bg-white" onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }} />
            <div className="flex-1">
              <p className="text-white font-bold text-sm">Priya <span className="text-pink-200 font-normal text-xs">— Namaste Cake</span></p>
              <div className="flex items-center gap-1">
                <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
                <span className="text-pink-100 text-[10px]">Online — Ready to help</span>
              </div>
            </div>
            <button onClick={() => setIsOpen(false)} className="text-white/70 hover:text-white transition-colors cursor-pointer">
              <X size={16} />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-amber-50/20">
            {messages.map((msg, i) => (
              <div key={i} className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}>
                {msg.sender === "ai" && (
                  <div className="w-7 h-7 rounded-full bg-rose-100 border border-rose-200 flex items-center justify-center shrink-0 mr-2 mt-0.5">
                    <Sparkles size={12} className="text-rose-600" />
                  </div>
                )}
                <div
                  className={`max-w-[78%] px-3.5 py-2.5 rounded-2xl text-xs leading-relaxed ${
                    msg.sender === "user"
                      ? "bg-rose-700 text-white rounded-br-sm"
                      : "bg-white text-amber-950 border border-amber-100 shadow-sm rounded-bl-sm"
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="w-7 h-7 rounded-full bg-rose-100 border border-rose-200 flex items-center justify-center shrink-0 mr-2">
                  <Sparkles size={12} className="text-rose-600 animate-pulse" />
                </div>
                <div className="bg-white text-amber-950 border border-amber-100 shadow-sm px-3.5 py-2.5 rounded-2xl rounded-bl-sm">
                  <span className="inline-flex gap-1">
                    <span className="w-1.5 h-1.5 bg-rose-400 rounded-full animate-bounce" style={{ animationDelay: "0ms" }}></span>
                    <span className="w-1.5 h-1.5 bg-rose-400 rounded-full animate-bounce" style={{ animationDelay: "150ms" }}></span>
                    <span className="w-1.5 h-1.5 bg-rose-400 rounded-full animate-bounce" style={{ animationDelay: "300ms" }}></span>
                  </span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Reply Chips */}
          {messages.length <= 1 && (
            <div className="px-3 pt-2 pb-1 flex flex-wrap gap-1.5 bg-amber-50/20 border-t border-amber-100">
              {quickReplies.map((reply) => (
                <button
                  key={reply}
                  onClick={() => handleSend(reply)}
                  className="text-[10px] font-semibold bg-white border border-pink-200 text-rose-700 hover:bg-rose-50 px-2.5 py-1 rounded-full transition-colors cursor-pointer"
                >
                  {reply}
                </button>
              ))}
            </div>
          )}

          {/* Input */}
          <form
            onSubmit={(e) => { e.preventDefault(); handleSend(); }}
            className="p-3 border-t border-amber-100 bg-white flex gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t("chatbot_placeholder")}
              className="flex-1 px-3 py-2 text-xs bg-amber-50 border border-amber-200 focus:border-pink-300 rounded-xl focus:outline-none text-amber-950"
              disabled={loading}
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="p-2.5 bg-rose-700 hover:bg-rose-800 disabled:opacity-40 text-white rounded-xl transition-colors cursor-pointer"
            >
              <Send size={14} />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
