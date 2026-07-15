import React, { useState, useRef, useEffect } from 'react';
import Markdown from 'react-markdown';
import { MessageSquare, Send, Bot, User, Sparkles, X, Minimize2, Maximize2, Trash } from 'lucide-react';
import { ChatMessage } from '../types';

interface AITutorProps {
  activeModuleTitle: string;
  activeModuleContent: string;
  isOpen: boolean;
  onClose: () => void;
}

export default function AITutor({ activeModuleTitle, activeModuleContent, isOpen, onClose }: AITutorProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'init',
      role: 'model',
      text: `Hello! I'm your **Coursify AI Tutor**. 🎓\n\nI have fully reviewed the material for **"${activeModuleTitle || 'this lesson'}"**. Ask me to explain concepts, clarify terms, write code exercises, or give real-world analogies!`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [loading, setLoading] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Scroll to bottom whenever messages list updates
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  // Reset chat when the lesson topic changes, so it's fresh
  useEffect(() => {
    setMessages([
      {
        id: 'init_' + activeModuleTitle,
        role: 'model',
        text: `I'm now ready to help you with **"${activeModuleTitle}"**. Ask me anything!`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]);
  }, [activeModuleTitle]);

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || loading) return;

    const userMsg: ChatMessage = {
      id: 'user_' + Date.now(),
      role: 'user',
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputValue('');
    setLoading(true);

    try {
      const response = await fetch('/api/chat/tutor', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messages: [...messages, userMsg],
          activeModuleTitle,
          activeModuleContent,
          userPrompt: textToSend
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to communicate with tutor.');
      }

      setMessages((prev) => [
        ...prev,
        {
          id: 'model_' + Date.now(),
          role: 'model',
          text: data.text,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } catch (err: any) {
      setMessages((prev) => [
        ...prev,
        {
          id: 'err_' + Date.now(),
          role: 'model',
          text: `⚠️ **Tutor is currently offline:** ${err.message || 'Please check your internet connection or GEMINI_API_KEY.'}`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleQuickAction = (actionType: string) => {
    let promptText = '';
    switch (actionType) {
      case 'summarize':
        promptText = 'Can you write a concise, bulleted summary of this lesson?';
        break;
      case 'analogy':
        promptText = 'Give me a simple, real-world analogy to help me understand this concept better.';
        break;
      case 'cheatsheet':
        promptText = 'Create a quick reference cheat sheet with the most important definitions or code templates from this lesson.';
        break;
      case 'quiz':
        promptText = 'Generate one extra high-quality multiple choice question to test my understanding right now!';
        break;
      default:
        return;
    }
    handleSendMessage(promptText);
  };

  const clearChat = () => {
    if (confirm('Are you sure you want to clear this tutor session?')) {
      setMessages([
        {
          id: 'init_reset',
          role: 'model',
          text: `Chat cleared. Ask me anything about **"${activeModuleTitle}"**!`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    }
  };

  if (!isOpen) return null;

  return (
    <div 
      className={`fixed right-4 bottom-4 w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-2xl flex flex-col z-50 overflow-hidden transition-all duration-300 ${
        isMinimized ? 'h-14' : 'h-[550px] sm:h-[600px]'
      }`}
    >
      {/* Header bar */}
      <div className="bg-slate-900 text-white px-4 py-3 flex items-center justify-between cursor-pointer select-none" onClick={() => isMinimized && setIsMinimized(false)}>
        <div className="flex items-center gap-2">
          <div className="p-1 bg-blue-500/10 text-blue-400 rounded-lg">
            <Bot className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h4 className="text-sm font-bold tracking-tight">AI Personal Tutor</h4>
            <span className="text-[10px] text-blue-400 font-semibold block leading-none">
              Online &bull; Guided Context
            </span>
          </div>
        </div>
        
        <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
          {/* Clear chat button */}
          {!isMinimized && (
            <button 
              onClick={clearChat}
              className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-white/10 transition-colors"
              title="Clear Session"
            >
              <Trash className="w-3.5 h-3.5" />
            </button>
          )}

          {/* Minimize / Expand */}
          <button 
            onClick={() => setIsMinimized(!isMinimized)}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-white/10 transition-colors"
          >
            {isMinimized ? <Maximize2 className="w-3.5 h-3.5" /> : <Minimize2 className="w-3.5 h-3.5" />}
          </button>

          {/* Close button */}
          <button 
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-white/10 transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Main chat layout */}
      {!isMinimized && (
        <>
          {/* Context Banner */}
          <div className="bg-slate-50 border-b border-slate-100 px-4 py-1.5 flex justify-between items-center text-[10px] text-slate-500 font-semibold uppercase tracking-wider">
            <span className="truncate max-w-[280px]">Context: {activeModuleTitle}</span>
            <span className="text-blue-600">Gemini 3.5 Flash</span>
          </div>

          {/* Message List */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/50">
            {messages.map((msg) => (
              <div 
                key={msg.id}
                className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {/* Tutor Icon */}
                {msg.role === 'model' && (
                  <div className="w-7 h-7 rounded-full bg-slate-900 text-white flex items-center justify-center shrink-0 shadow-sm">
                    <Bot className="w-4 h-4" />
                  </div>
                )}

                <div className={`max-w-[80%] rounded-2xl p-3.5 text-xs shadow-sm leading-relaxed ${
                  msg.role === 'user' 
                    ? 'bg-blue-600 text-white rounded-tr-none' 
                    : 'bg-white border border-slate-100 text-slate-800 rounded-tl-none'
                }`}>
                  <div className="markdown-body text-inherit">
                    <Markdown>{msg.text}</Markdown>
                  </div>
                  <span className={`block text-[9px] mt-1.5 text-right ${
                    msg.role === 'user' ? 'text-blue-200' : 'text-slate-400'
                  }`}>
                    {msg.timestamp}
                  </span>
                </div>

                {/* User Icon */}
                {msg.role === 'user' && (
                  <div className="w-7 h-7 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center shrink-0 shadow-sm">
                    <User className="w-4 h-4" />
                  </div>
                )}
              </div>
            ))}

            {/* Thinking / Loading indicator */}
            {loading && (
              <div className="flex gap-3 justify-start">
                <div className="w-7 h-7 rounded-full bg-slate-900 text-white flex items-center justify-center shrink-0 animate-pulse">
                  <Bot className="w-4 h-4" />
                </div>
                <div className="bg-white border border-slate-100 rounded-2xl p-3.5 text-xs shadow-sm rounded-tl-none flex items-center gap-1">
                  <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick actions panel */}
          <div className="px-4 py-2 border-t border-slate-100 bg-white flex flex-wrap gap-1.5">
            <button 
              onClick={() => handleQuickAction('summarize')}
              className="text-[10px] font-semibold bg-slate-100 hover:bg-blue-50 hover:text-blue-600 text-slate-600 px-2 py-1 rounded-md transition-colors border border-transparent hover:border-blue-100 cursor-pointer"
            >
              📝 Summarize Lesson
            </button>
            <button 
              onClick={() => handleQuickAction('analogy')}
              className="text-[10px] font-semibold bg-slate-100 hover:bg-blue-50 hover:text-blue-600 text-slate-600 px-2 py-1 rounded-md transition-colors border border-transparent hover:border-blue-100 cursor-pointer"
            >
              💡 Analogy Helper
            </button>
            <button 
              onClick={() => handleQuickAction('cheatsheet')}
              className="text-[10px] font-semibold bg-slate-100 hover:bg-blue-50 hover:text-blue-600 text-slate-600 px-2 py-1 rounded-md transition-colors border border-transparent hover:border-blue-100 cursor-pointer"
            >
              📋 Cheat Sheet
            </button>
            <button 
              onClick={() => handleQuickAction('quiz')}
              className="text-[10px] font-semibold bg-slate-100 hover:bg-blue-50 hover:text-blue-600 text-slate-600 px-2 py-1 rounded-md transition-colors border border-transparent hover:border-blue-100 cursor-pointer"
            >
              ❓ Extra Practice
            </button>
          </div>

          {/* Input formulation area */}
          <form 
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage(inputValue);
            }}
            className="p-3 border-t border-slate-100 bg-white flex gap-2"
          >
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Ask me a question about this chapter..."
              className="flex-1 px-3 py-2 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-blue-500 bg-slate-50"
            />
            <button
              type="submit"
              disabled={!inputValue.trim() || loading}
              className="p-2 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-200 text-white rounded-xl shadow-md disabled:shadow-none transition-all flex items-center justify-center cursor-pointer shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </>
      )}
    </div>
  );
}
