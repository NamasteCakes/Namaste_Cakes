import React, { useState, useRef, useEffect } from "react";
import { MessageSquare, X, Send, Sparkles, HelpCircle } from "lucide-react";
import { useLanguage } from "../context/LanguageContext";

interface Message {
  sender: "user" | "ai";
  text: string;
}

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

  // Synchronize initial greeting when language changes
  useEffect(() => {
    setMessages((prev) => {
      if (prev.length <= 1) {
        return [{ sender: "ai", text: t("chatbot_greeting") }];
      }
      return prev;
    });
  }, [lang, t]);

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isOpen]);

  // Standard Q&A items requested in sheet rows 3 & 15
  const standardQuestions = [
    {
      id: "advance",
      label: t("chatbot_quick_advance"),
      answer: t("chatbot_ans_advance"),
    },
    {
      id: "hours",
      label: t("chatbot_quick_hours"),
      answer: t("chatbot_ans_hours"),
    },
    {
      id: "pickup",
      label: t("chatbot_quick_pickup"),
      answer: t("chatbot_ans_pickup"),
    },
    {
      id: "allergens",
      label: t("chatbot_quick_allergens"),
      answer: t("chatbot_ans_allergens"),
    },
  ];

  const handleSelectQuestion = (q: typeof standardQuestions[0]) => {
    setMessages((prev) => [
      ...prev,
      { sender: "user", text: q.label },
      { sender: "ai", text: q.answer }
    ]);
  };

  const handleSend = async (messageText?: string) => {
    const userMessage = (messageText || input).trim();
    if (!userMessage || loading) return;

    setInput("");
    setMessages((prev) => [...prev, { sender: "user", text: userMessage }]);
    setLoading(true);

    const lower = userMessage.toLowerCase();

    // Check for deterministic standard Q&A matches
    if (
      lower.includes("advance") ||
      lower.includes("book") ||
      lower.includes("boeken") ||
      lower.includes("vooraf") ||
      lower.includes("notice")
    ) {
      setTimeout(() => {
        setMessages((prev) => [...prev, { sender: "ai", text: t("chatbot_ans_advance") }]);
        setLoading(false);
      }, 300);
      return;
    }

    if (
      lower.includes("hour") ||
      lower.includes("open") ||
      lower.includes("day") ||
      lower.includes("tijd") ||
      lower.includes("dag") ||
      lower.includes("opening")
    ) {
      setTimeout(() => {
        setMessages((prev) => [...prev, { sender: "ai", text: t("chatbot_ans_hours") }]);
        setLoading(false);
      }, 300);
      return;
    }

    if (
      lower.includes("deliver") ||
      lower.includes("pickup") ||
      lower.includes("location") ||
      lower.includes("where") ||
      lower.includes("bezorg") ||
      lower.includes("ophaal") ||
      lower.includes("adres") ||
      lower.includes("city") ||
      lower.includes("stad")
    ) {
      setTimeout(() => {
        setMessages((prev) => [...prev, { sender: "ai", text: t("chatbot_ans_pickup") }]);
        setLoading(false);
      }, 300);
      return;
    }

    if (
      lower.includes("allergy") ||
      lower.includes("allerg") ||
      lower.includes("nut") ||
      lower.includes("gluten") ||
      lower.includes("egg") ||
      lower.includes("vegan") ||
      lower.includes("noten") ||
      lower.includes("ei") ||
      lower.includes("dieet")
    ) {
      setTimeout(() => {
        setMessages((prev) => [...prev, { sender: "ai", text: t("chatbot_ans_allergens") }]);
        setLoading(false);
      }, 300);
      return;
    }

    // Try backend AI service if available
    try {
      const history = messages.slice(1).map((m) => ({
        sender: m.sender === "user" ? "user" : "ai",
        text: m.text,
      }));

      const res = await fetch("/api/gemini/cake-assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: userMessage, history, currentSelection, lang }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setMessages((prev) => [...prev, { sender: "ai", text: data.text }]);
    } catch {
      // Friendly, reliable fallback from Muffin
      const fallbackReply =
        lang === "nl"
          ? "Namaste! 🙏🧁 Ik ben Muffin van Namaste Cake. Wij zijn elke dag geopend van 10:00 tot 13:00 uur voor winkelafhaal in Amsterdam, Utrecht en Rotterdam. Kant-en-klare bento-taarten zijn klaar met 24 uur vooraf, en maatwerk taarten vereisen 14 dagen. Waarmee kan ik u helpen?"
          : "Namaste! 🙏🧁 I'm Muffin from Namaste Cake. We are open all days from 10:00 AM – 1:00 PM for store pickup in Amsterdam, Utrecht, and Rotterdam. Bento cakes require 24 hours advance notice, and custom cakes require 14 days. How can I help you?";

      setMessages((prev) => [...prev, { sender: "ai", text: fallbackReply }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Floating Chat Button */}
      <button
        onClick={() => setIsOpen((p) => !p)}
        className="fixed bottom-6 right-6 z-50 w-14 h-14 bg-gradient-to-r from-rose-700 to-amber-700 hover:from-rose-800 hover:to-amber-800 text-white rounded-full shadow-2xl shadow-rose-300/60 flex items-center justify-center transition-all hover:scale-110 active:scale-95 cursor-pointer ring-4 ring-white"
        aria-label="Open Namaste Cake Muffin assistant"
        title={lang === "nl" ? "Chat met Muffin" : "Chat with Muffin"}
      >
        {isOpen ? <X size={22} /> : <MessageSquare size={22} />}
        {!isOpen && (
          <span className="absolute -top-1 -right-1 w-4 h-4 bg-amber-400 rounded-full animate-ping opacity-75"></span>
        )}
      </button>

      {/* Chat Panel */}
      {isOpen && (
        <div
          className="fixed bottom-24 right-4 sm:right-6 z-50 w-[calc(100vw-2rem)] sm:w-96 bg-white rounded-3xl shadow-2xl border border-amber-200 flex flex-col overflow-hidden animate-in slide-in-from-bottom-4 duration-200"
          style={{ maxHeight: "540px" }}
        >
          {/* Header with Muffin Branding */}
          <div className="bg-gradient-to-r from-rose-700 via-rose-600 to-amber-700 px-4 py-3 flex items-center gap-3 shadow-sm">
            <div className="w-10 h-10 rounded-full bg-white/20 border-2 border-white/60 flex items-center justify-center text-xl shadow-inner">
              🧁
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-1.5">
                <p className="text-white font-serif font-bold text-base leading-none">Muffin</p>
                <span className="text-[10px] font-mono uppercase bg-amber-300 text-amber-950 font-bold px-1.5 py-0.5 rounded-full">
                  AI Baker
                </span>
              </div>
              <p className="text-pink-100 text-[11px] mt-0.5 font-medium">Namaste Cake • Baked with love</p>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="text-white/80 hover:text-white p-1 rounded-full hover:bg-white/10 transition-colors cursor-pointer"
            >
              <X size={18} />
            </button>
          </div>

          {/* Messages Container */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-amber-50/30">
            {messages.map((msg, i) => (
              <div key={i} className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}>
                {msg.sender === "ai" && (
                  <div className="w-7 h-7 rounded-full bg-rose-100 border border-rose-200 flex items-center justify-center shrink-0 mr-2 mt-0.5 text-xs">
                    🧁
                  </div>
                )}
                <div
                  className={`max-w-[80%] px-3.5 py-2.5 rounded-2xl text-xs leading-relaxed ${
                    msg.sender === "user"
                      ? "bg-rose-700 text-white rounded-br-xs shadow-xs"
                      : "bg-white text-amber-950 border border-amber-100 shadow-sm rounded-bl-xs"
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex justify-start">
                <div className="w-7 h-7 rounded-full bg-rose-100 border border-rose-200 flex items-center justify-center shrink-0 mr-2 text-xs">
                  🧁
                </div>
                <div className="bg-white text-amber-950 border border-amber-100 shadow-sm px-3.5 py-2.5 rounded-2xl rounded-bl-xs">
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

          {/* Quick Select Questions (Always Available for Quick Answers) */}
          <div className="px-3 pt-2.5 pb-2 bg-white border-t border-amber-100 space-y-1.5">
            <div className="flex items-center gap-1 text-[10px] font-bold text-amber-900/70 uppercase tracking-wider">
              <HelpCircle size={12} className="text-amber-700" />
              <span>{t("chatbot_select_questions_title")}</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {standardQuestions.map((q) => (
                <button
                  key={q.id}
                  onClick={() => handleSelectQuestion(q)}
                  className="text-[11px] font-semibold bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-900 px-2.5 py-1 rounded-full transition-all cursor-pointer hover:scale-[1.02] shadow-2xs"
                >
                  {q.label}
                </button>
              ))}
            </div>
          </div>

          {/* Input Form */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="p-3 border-t border-amber-100 bg-white flex gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t("chatbot_placeholder")}
              className="flex-1 px-3 py-2 text-xs bg-amber-50/50 border border-amber-200 focus:border-rose-400 rounded-xl focus:outline-none text-amber-950 placeholder:text-amber-900/40"
              disabled={loading}
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="p-2.5 bg-rose-700 hover:bg-rose-800 disabled:opacity-40 text-white rounded-xl transition-colors cursor-pointer shadow-sm"
              title={lang === "nl" ? "Versturen" : "Send"}
            >
              <Send size={14} />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
