import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { LanguageProvider } from './context/LanguageContext.tsx';

// Global fetch interceptor to support dynamic backend API base URL (Vercel to Render proxy)
const originalFetch = window.fetch;
try {
  Object.defineProperty(window, "fetch", {
    configurable: true,
    enumerable: true,
    writable: true,
    value: async (input: RequestInfo | URL, init?: RequestInit) => {
      const rawBase = (import.meta as any).env.VITE_API_URL || "";
      const apiBase = typeof rawBase === "string" ? rawBase.replace(/\/+$/, "") : "";
      if (apiBase && typeof input === "string" && input.startsWith("/api")) {
        return originalFetch(`${apiBase}${input}`, init);
      }
      return originalFetch(input, init);
    }
  });
} catch (e) {
  console.error("Failed to safely define window.fetch, falling back:", e);
}

// Suppress benign Vite WebSocket and HMR errors
if (typeof window !== "undefined") {
  window.addEventListener("unhandledrejection", (event) => {
    const reason = event.reason?.toString() || "";
    if (reason.includes("WebSocket") || reason.includes("vite") || reason.includes("HMR")) {
      event.preventDefault();
      event.stopPropagation();
    }
  });

  window.addEventListener("error", (event) => {
    const message = event.message || "";
    if (message.includes("WebSocket") || message.includes("vite") || message.includes("HMR")) {
      event.preventDefault();
      event.stopPropagation();
    }
  });
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LanguageProvider>
      <App />
    </LanguageProvider>
  </StrictMode>,
);
