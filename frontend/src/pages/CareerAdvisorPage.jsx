import React, { useState, useEffect, useRef } from 'react';
import API from '../utils/api';
import {
  Sparkles,
  Send,
  MessageSquare,
  TrendingUp,
  Brain,
  Compass,
  ArrowRight,
  Loader2,
} from 'lucide-react';

const CareerAdvisorPage = () => {
  const [advice, setAdvice] = useState(null);
  const [loading, setLoading] = useState(true);

  // Chatbot states
  const [messages, setMessages] = useState([
    {
      role: 'model',
      text: 'Hello! I am your AI Career Advisor. I have analyzed your skills and profile summary. How can I help guide your career path today?',
    },
  ]);
  const [inputText, setInputText] = useState('');
  const [sendingMsg, setSendingMsg] = useState(false);

  const chatEndRef = useRef(null);

  const fetchAdvice = async () => {
    setLoading(true);
    try {
      const res = await API.get('/ai/career/advisor');
      setAdvice(res.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdvice();
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (textToSend) => {
    const msgText = textToSend || inputText;
    if (!msgText.trim()) return;

    if (!textToSend) setInputText('');

    // Append user message
    const userMsg = { role: 'user', text: msgText };
    setMessages((prev) => [...prev, userMsg]);
    setSendingMsg(true);

    try {
      const chatHistory = messages.map((m) => ({
        role: m.role,
        text: m.text,
      }));

      const { data } = await API.post('/ai/career/chat', {
        history: chatHistory,
        message: msgText,
      });

      setMessages((prev) => [...prev, { role: 'model', text: data.reply }]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { role: 'model', text: 'Sorry, I encountered an issue processing that question. Please try again.' },
      ]);
    } finally {
      setSendingMsg(false);
    }
  };

  const handleSuggestionClick = (prompt) => {
    handleSendMessage(prompt);
  };

  return (
    <div className="max-w-6xl mx-auto px-6 py-12 space-y-8 relative">
      <div className="gradient-bg"></div>

      {/* Header */}
      <div className="border-b border-slate-800 pb-4">
        <h1 className="text-4xl font-extrabold text-slate-100 flex items-center gap-2">
          <Compass className="h-9 w-9 text-indigo-400" />
          AI Career Advisor
        </h1>
        <p className="text-slate-400 text-sm mt-1">
          Obtain automated careerSuggestions, matching domains, and chat with our personalized career chatbot
        </p>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        
        {/* Left Side: Career recommendations cards */}
        <div className="lg:col-span-1 space-y-6">
          {loading ? (
            <div className="p-12 flex flex-col items-center justify-center gap-2 glass-card rounded-2xl border border-slate-850">
              <Loader2 className="h-6 w-6 text-indigo-500 animate-spin" />
              <span className="text-xs text-slate-400">Consulting counselor insights...</span>
            </div>
          ) : !advice ? (
            <div className="p-6 text-center text-slate-400 glass-card rounded-2xl">
              Upload your resume in Profile to receive tailored suggestions.
            </div>
          ) : (
            <>
              {/* Recommendations */}
              <div className="glass-card rounded-2xl p-6 border border-slate-800 space-y-4">
                <h3 className="text-sm font-bold text-indigo-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Brain className="h-4.5 w-4.5" />
                  Suggestions
                </h3>
                <ul className="space-y-3">
                  {advice.suggestions?.map((sug, idx) => (
                    <li key={idx} className="p-3 bg-slate-900/40 border border-slate-850 rounded-xl text-xs text-slate-300 leading-relaxed font-light flex gap-2 items-start">
                      <ArrowRight className="h-4 w-4 text-indigo-400 shrink-0 mt-0.5" />
                      <span>{sug}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Recommended Domains */}
              <div className="glass-card rounded-2xl p-6 border border-slate-800 space-y-3">
                <h3 className="text-sm font-bold text-indigo-400 uppercase tracking-wider flex items-center gap-1.5">
                  <TrendingUp className="h-4.5 w-4.5" />
                  Matching Domains
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {advice.domainRecommendations?.map((dom, idx) => (
                    <span key={idx} className="text-xs bg-indigo-950/20 border border-indigo-900/35 text-indigo-300 px-3 py-1 rounded-full font-semibold">
                      {dom}
                    </span>
                  ))}
                </div>
              </div>

              {/* Future skills */}
              <div className="glass-card rounded-2xl p-6 border border-slate-800 space-y-3">
                <h3 className="text-sm font-bold text-indigo-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles className="h-4.5 w-4.5 animate-pulse-slow" />
                  Skills to Adopt
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {advice.futureSkills?.map((sk, idx) => (
                    <span key={idx} className="text-xs bg-slate-900 border border-slate-800 text-slate-300 px-3 py-1 rounded-full">
                      {sk}
                    </span>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Right Side: Chatbot Panel */}
        <div className="lg:col-span-2 glass-card rounded-3xl border border-slate-805 flex flex-col justify-between h-[650px] overflow-hidden shadow-2xl relative">
          
          {/* Chat Header */}
          <div className="p-4 bg-slate-900/40 border-b border-slate-800 flex items-center gap-3">
            <div className="p-2 bg-indigo-600/10 rounded-full border border-indigo-500/20 text-indigo-400">
              <MessageSquare className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-200">Interactive Career Coach</h3>
              <p className="text-[10px] text-slate-400">Chat about salaries, roadmaps, transitions, or stack upgrades</p>
            </div>
          </div>

          {/* Chat Logs */}
          <div className="flex-1 p-6 overflow-y-auto space-y-4">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex gap-3 max-w-[80%] ${m.role === 'user' ? 'ml-auto flex-row-reverse' : ''}`}
              >
                <div
                  className={`p-3.5 rounded-2xl text-xs leading-relaxed font-light ${
                    m.role === 'user'
                      ? 'bg-indigo-600 text-white rounded-tr-none'
                      : 'bg-slate-900/80 border border-slate-800 text-slate-300 rounded-tl-none'
                  }`}
                >
                  {m.text}
                </div>
              </div>
            ))}
            {sendingMsg && (
              <div className="flex gap-3 max-w-[80%]">
                <div className="p-3 bg-slate-900 border border-slate-800 text-slate-400 rounded-2xl rounded-tl-none flex items-center gap-2 text-xs">
                  <Loader2 className="h-4 w-4 animate-spin text-indigo-400" />
                  <span>Thinking...</span>
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Suggested Quick Prompts */}
          <div className="px-6 py-2 border-t border-slate-850 flex flex-wrap gap-2">
            {[
              'What skills should I learn?',
              'Show future job trends',
              'What salary can I expect?',
            ].map((p, idx) => (
              <button
                key={idx}
                onClick={() => handleSuggestionClick(p)}
                disabled={sendingMsg}
                className="text-[10px] font-bold text-indigo-400 hover:text-indigo-300 bg-slate-900/60 hover:bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1 transition"
              >
                {p}
              </button>
            ))}
          </div>

          {/* Inputs Bar */}
          <div className="p-4 border-t border-slate-800/80 bg-slate-950/40">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage();
              }}
              className="flex gap-2"
            >
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Ask your advisor anything..."
                className="flex-1 px-4 py-2.5 rounded-xl glass-input text-xs"
              />
              <button
                type="submit"
                disabled={sendingMsg || !inputText.trim()}
                className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-850 text-white rounded-xl shadow-md transition flex items-center justify-center"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>

        </div>

      </div>
    </div>
  );
};

export default CareerAdvisorPage;
