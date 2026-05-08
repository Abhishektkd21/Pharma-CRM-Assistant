import React, { useState, useRef, useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { setBulkFields } from '../store/slices/interactionSlice';
import { Send, Bot, User as UserIcon, Loader2, Sparkles } from 'lucide-react';
import { createCRMAgent } from '../lib/agent';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

export default function AIAssistant() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content: "Hello! I can help you log or update your HCP interactions. You can say things like 'I met Dr. Smith today for a lunch and learn, it was positive' or 'Update the sentiment to negative'."
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const dispatch = useDispatch();

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSendMessage = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setIsLoading(true);

    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey || apiKey === "undefined" || apiKey === "") {
        setMessages(prev => [...prev, { 
          role: 'assistant', 
          content: "I cannot connect to the AI because the GEMINI_API_KEY is missing. Please ensure it's set in your AI Studio secrets." 
        }]);
        setIsLoading(false);
        return;
      }

      const agent = await createCRMAgent((fields) => {
        dispatch(setBulkFields(fields));
      });

      // Pass the relevant history for context, limit to last 5 exchanges to save tokens
      const history = messages
        .filter(m => m.role !== 'assistant' || !m.content.includes("trouble connecting"))
        .slice(-6) 
        .map(m => ({ 
          role: m.role, 
          content: m.content 
        }));

      const agentPromise = agent.invoke({
        messages: [...history, { role: 'user', content: userMessage }]
      });

      // 30s timeout
      const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error("Request timed out. Please check your network or API quota.")), 30000)
      );

      const response = await Promise.race([agentPromise, timeoutPromise]) as any;
      console.log("Agent response received:", response);

      const lastMessage = response.messages[response.messages.length - 1];
      const assistantContent = lastMessage.content || "I've processed your request.";
      setMessages(prev => [...prev, { role: 'assistant', content: String(assistantContent) }]);
    } catch (error: any) {
      console.error('Gemini API Error Detail:', error);
      let errorMessage = "I'm having trouble connecting to the AI. Please try again in a moment.";
      
      if (error?.message?.includes('401') || error?.message?.includes('key')) {
        errorMessage = "Identity error: API Key is invalid or expired. Please check your AI Studio settings and verify the GEMINI_API_KEY.";
      } else if (error?.message?.includes('quota') || error?.message?.includes('429')) {
        errorMessage = "I've hit my usage limit for now. Please wait a minute and try again.";
      } else if (error?.message?.includes('model') || error?.message?.includes('404')) {
        errorMessage = "The selected AI model is currently unavailable. I'm attempting to reconnect...";
      }

      setMessages(prev => [...prev, { role: 'assistant', content: errorMessage }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearChat = () => {
    setMessages([
      {
        role: 'assistant',
        content: "Chat cleared. How can I help you with your HCP interactions today?"
      }
    ]);
  };

  return (
    <div className="flex flex-col h-full bg-slate-50">
      <header className="p-4 bg-white border-b border-slate-200 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="bg-brand-600 p-1.5 rounded-lg">
            <Bot size={18} className="text-white" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-800">AI Assistant</h2>
            <p className="text-[11px] text-slate-500">Active and ready to help</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={handleClearChat}
            className="text-[10px] font-bold text-slate-400 hover:text-slate-600 uppercase tracking-tighter transition-colors"
          >
            Clear
          </button>
          <Sparkles size={16} className="text-brand-600 animate-pulse" />
        </div>
      </header>

      {/* Messages area */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg, i) => (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            key={i}
            className={cn(
              "flex gap-3 max-w-[85%]",
              msg.role === 'user' ? "ml-auto flex-row-reverse" : ""
            )}
          >
            <div className={cn(
              "p-2 rounded-full h-8 w-8 flex items-center justify-center shrink-0",
              msg.role === 'user' ? "bg-slate-200" : "bg-brand-100"
            )}>
              {msg.role === 'user' ? <UserIcon size={16} className="text-slate-600" /> : <Bot size={16} className="text-brand-600" />}
            </div>
            <div className={cn(
              "p-3 rounded-2xl text-sm shadow-sm",
              msg.role === 'user' 
                ? "bg-brand-600 text-white rounded-tr-none" 
                : "bg-white text-slate-700 rounded-tl-none border border-slate-100"
            )}>
              {msg.content}
            </div>
          </motion.div>
        ))}
        {isLoading && (
          <div className="flex gap-3">
            <div className="bg-brand-100 p-2 rounded-full h-8 w-8 flex items-center justify-center shrink-0">
              <Bot size={16} className="text-brand-600" />
            </div>
            <div className="bg-white p-3 rounded-2xl rounded-tl-none border border-slate-100 shadow-sm">
              <Loader2 size={16} className="animate-spin text-slate-400" />
            </div>
          </div>
        )}
      </div>

      {/* Input area */}
      <div className="p-4 bg-white border-t border-slate-200">
        <div className="relative group">
          <textarea
            rows={1}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSendMessage();
              }
            }}
            placeholder="Describe interaction..."
            className="w-full pl-4 pr-12 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-600 focus:bg-white transition-all resize-none"
          />
          <button
            onClick={handleSendMessage}
            disabled={!input.trim() || isLoading}
            className="absolute right-2 top-1.5 p-1.5 bg-brand-600 text-white rounded-xl hover:bg-brand-700 disabled:opacity-50 disabled:hover:bg-brand-600 transition-colors shadow-sm"
          >
            <Send size={18} />
          </button>
        </div>
        <p className="text-[10px] text-center text-slate-400 mt-2">
          AI can extract names, dates, and sentiment automatically.
        </p>
      </div>
    </div>
  );
}
