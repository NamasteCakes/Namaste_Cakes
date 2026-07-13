import React, { useState, useRef, useEffect } from "react";
import { MessageSquare, X, Send, Sparkles, Smile, Coffee } from "lucide-react";

interface Message {
  sender: "user" | "ai";
  text: string;
}

interface AiCakeAssistantProps {
  currentSelection?: any; // The customizer specifications, to provide context
  onApplySelection?: (suggestion: any) => void; // Optional callback to apply choices
}

export default function AiCakeAssistant({ currentSelection }: AiCakeAssistantProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      sender: "ai",
      text: "Hi there! I'm Sugarplum, your virtual cake companion at Sweet Delight. 🍰 Tell me, what beautiful event or milestone are we celebrating today? I can help you select flavor pairings, sizes, or design your perfect cake!"
    }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom of chat
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isOpen]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage = input.trim();
    setInput("");
    setMessages((prev) => [...prev, { sender: "user", text: userMessage }]);
    setLoading(true);

    try {
      // Map history
      const history = messages.slice(1).map((m) => ({
        sender: m.sender === "user" ? "user" : "ai",
        text: m.text,
      }));

      const res = await fetch("/api/gemini/cake-assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: userMessage,
          history,
          currentSelection,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setMessages((prev) => [...prev, { sender: "ai", text: data.text }]);
    } catch (error) {
      console.error("Assistant Error:", error);
      setMessages((prev) => [
        ...prev,
        {
          sender: "ai",
          text: "I apologize, but my oven timers are ringing in the pastry kitchen right now! I highly recommend a Classic Round cake layered with Madagascar Vanilla sponge and fresh strawberry. It's simply heavenly!"
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-40 font-sans">
      
      {/* Floating Trigger Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="flex items-center gap-2 px-5 py-3.5 bg-pink-600 hover:bg-pink-700 text-white font-medium rounded-full shadow-lg shadow-pink-200 hover:scale-105 active:scale-95 transition-all cursor-pointer animate-bounce"
        >
          <Sparkles size={20} className="text-amber-100 fill-amber-100/20" />
          <span className="text-sm">Chat with Sugarplum AI</span>
          <span className="flex h-2 w-2 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-pink-100 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-pink-200"></span>
          </span>
        </button>
      )}

      {/* Chat Window */}
      {isOpen && (
        <div className="w-80 sm:w-96 h-[480px] bg-amber-50 border-2 border-pink-100 rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-8 duration-200">
          
          {/* Header */}
          <div className="p-4 bg-pink-600 text-white flex justify-between items-center">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-pink-500/50 rounded-xl">
                <Coffee size={18} className="text-pink-100" />
              </div>
              <div>
                <h3 className="font-serif font-semibold text-sm leading-tight flex items-center gap-1">
                  Sugarplum Assistant
                  <Sparkles size={12} className="text-yellow-200 fill-yellow-200" />
                </h3>
                <p className="text-[10px] text-pink-100 leading-none mt-0.5">Sweet Delight AI Advisor</p>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="p-1.5 text-pink-100 hover:text-white hover:bg-pink-500/40 rounded-full transition-colors"
            >
              <X size={18} />
            </button>
          </div>

          {/* Messages Body */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3.5 bg-amber-50/50">
            {messages.map((m, index) => (
              <div
                key={index}
                className={`flex ${m.sender === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] px-3.5 py-2.5 rounded-2xl text-xs sm:text-sm leading-relaxed ${
                    m.sender === "user"
                      ? "bg-amber-950 text-amber-50 rounded-tr-none"
                      : "bg-white border border-amber-100 text-amber-950 rounded-tl-none shadow-sm"
                  }`}
                >
                  {m.text}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="bg-white border border-amber-100 text-amber-950/60 px-4 py-2.5 rounded-2xl rounded-tl-none shadow-sm flex items-center gap-1.5 text-xs">
                  <span className="w-1.5 h-1.5 bg-pink-500 rounded-full animate-bounce"></span>
                  <span className="w-1.5 h-1.5 bg-pink-500 rounded-full animate-bounce [animation-delay:0.2s]"></span>
                  <span className="w-1.5 h-1.5 bg-pink-500 rounded-full animate-bounce [animation-delay:0.4s]"></span>
                  Sugarplum is drafting suggestions...
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Customizer Selection Info Bar */}
          {currentSelection && (
            <div className="px-4 py-1.5 bg-pink-50 border-t border-pink-100 text-[10px] text-pink-700/80 flex items-center justify-between">
              <span>Sugarplum reads your builder configuration:</span>
              <span className="font-mono bg-pink-100 px-1.5 py-0.5 rounded text-pink-800 font-bold uppercase text-[9px]">
                Active Context
              </span>
            </div>
          )}

          {/* Quick Reply Bubbles */}
          <div className="px-3 py-2 border-t border-amber-100/60 bg-amber-50/20 flex gap-1.5 overflow-x-auto whitespace-nowrap scrollbar-none">
            {[
              "Recommend strawberry pairings 🍓",
              "Which sizes are best for 15 guests? 🎂",
              "Do you have eggless options? 🌱",
              "Describe custom wedding pricing 👰"
            ].map((bubble, i) => (
              <button
                key={i}
                onClick={() => {
                  setInput(bubble);
                }}
                className="px-2.5 py-1 bg-white border border-amber-200/60 rounded-full text-[10px] text-amber-950 hover:bg-pink-50 hover:border-pink-200 transition-colors cursor-pointer shrink-0"
              >
                {bubble}
              </button>
            ))}
          </div>

          {/* Chat Form Input */}
          <form onSubmit={handleSend} className="p-3 border-t border-amber-100 bg-white flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask Sugarplum anything..."
              className="flex-1 px-3 py-2 text-xs bg-amber-100/20 focus:bg-amber-100/45 border border-amber-200/80 focus:border-pink-300 focus:outline-none rounded-xl text-amber-950 placeholder:text-amber-900/40"
            />
            <button
              type="submit"
              disabled={!input.trim() || loading}
              className="p-2.5 bg-pink-600 hover:bg-pink-700 text-white rounded-xl transition-colors disabled:opacity-40 cursor-pointer flex items-center justify-center shrink-0"
            >
              <Send size={14} />
            </button>
          </form>

        </div>
      )}
    </div>
  );
}
