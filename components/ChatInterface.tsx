import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User as UserIcon, Sparkles, CheckCircle, XCircle, Loader2 } from 'lucide-react';
import { Message, Course, Quiz } from '../types';
import { chatWithTutor, generateQuiz } from '../services/geminiService';

interface ChatInterfaceProps {
  course: Course;
  onCompleteModule: (score: number) => void;
}

export const ChatInterface: React.FC<ChatInterfaceProps> = ({ course, onCompleteModule }) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'init',
      role: 'model',
      content: `Hello! I'm your TutorChain AI agent for ${course.title}. How can I help you get started with this module today?`,
      timestamp: Date.now()
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [quizState, setQuizState] = useState<{
    active: boolean;
    data: Quiz | null;
    currentQuestion: number;
    answers: number[];
    score: number | null;
  }>({
    active: false,
    data: null,
    currentQuestion: 0,
    answers: [],
    score: null
  });

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, quizState]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const responseText = await chatWithTutor(messages, input, course.title);
      
      const aiMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        content: responseText,
        timestamp: Date.now()
      };
      setMessages(prev => [...prev, aiMsg]);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const startQuiz = async () => {
    setIsLoading(true);
    // Add a system message to UI
    setMessages(prev => [...prev, {
      id: Date.now().toString(),
      role: 'system',
      content: 'Generating personalized assessment...',
      timestamp: Date.now()
    }]);

    const quizData = await generateQuiz(course.title);
    
    if (quizData) {
      setQuizState({
        active: true,
        data: quizData,
        currentQuestion: 0,
        answers: new Array(quizData.questions.length).fill(-1),
        score: null
      });
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        role: 'model',
        content: "I've prepared a quiz for you. Good luck!",
        timestamp: Date.now()
      }]);
    } else {
       setMessages(prev => [...prev, {
        id: Date.now().toString(),
        role: 'model',
        content: "Sorry, I couldn't generate a quiz right now. Please try again.",
        timestamp: Date.now()
      }]);
    }
    setIsLoading(false);
  };

  const handleQuizAnswer = (optionIndex: number) => {
    if (!quizState.data) return;

    const newAnswers = [...quizState.answers];
    newAnswers[quizState.currentQuestion] = optionIndex;

    setQuizState(prev => ({
      ...prev,
      answers: newAnswers
    }));
  };

  const nextQuestion = () => {
    if (!quizState.data) return;
    if (quizState.currentQuestion < quizState.data.questions.length - 1) {
      setQuizState(prev => ({ ...prev, currentQuestion: prev.currentQuestion + 1 }));
    } else {
      // Submit Quiz
      calculateScore();
    }
  };

  const calculateScore = () => {
    if (!quizState.data) return;
    let correct = 0;
    quizState.data.questions.forEach((q, idx) => {
      if (quizState.answers[idx] === q.correctIndex) correct++;
    });
    const score = Math.round((correct / quizState.data.questions.length) * 100);
    
    setQuizState(prev => ({ ...prev, score }));
    
    if (score >= 70) {
      setTimeout(() => onCompleteModule(score), 1500);
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-900/50 rounded-2xl border border-slate-800 overflow-hidden relative">
      
      {/* Chat Header */}
      <div className="p-4 border-b border-slate-800 bg-slate-900/80 backdrop-blur flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center">
            <Bot className="w-6 h-6 text-white" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-100">TutorChain AI</h3>
            <p className="text-xs text-slate-400">Powered by Gemini 2.5 • {course.title}</p>
          </div>
        </div>
        
        {!quizState.active && (
          <button 
            onClick={startQuiz}
            disabled={isLoading}
            className="flex items-center gap-2 px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-full text-sm font-medium transition-all disabled:opacity-50"
          >
            <Sparkles className="w-4 h-4" />
            Take Assessment
          </button>
        )}
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : ''} ${msg.role === 'system' ? 'justify-center' : ''}`}
          >
            {msg.role === 'system' ? (
              <span className="text-xs text-slate-500 italic bg-slate-800/50 px-3 py-1 rounded-full">{msg.content}</span>
            ) : (
              <>
                <div className={`w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center ${
                  msg.role === 'user' ? 'bg-slate-700' : 'bg-cyan-900/50'
                }`}>
                  {msg.role === 'user' ? <UserIcon className="w-5 h-5 text-slate-300" /> : <Bot className="w-5 h-5 text-cyan-400" />}
                </div>
                <div className={`max-w-[80%] px-5 py-3 rounded-2xl text-sm leading-relaxed ${
                  msg.role === 'user' 
                    ? 'bg-slate-700 text-slate-100 rounded-tr-none' 
                    : 'bg-slate-800 border border-slate-700 text-slate-200 rounded-tl-none shadow-sm'
                }`}>
                  {msg.content}
                </div>
              </>
            )}
          </div>
        ))}

        {/* Quiz UI Overlay / Embedded */}
        {quizState.active && quizState.data && (
          <div className="my-6 mx-auto max-w-2xl bg-slate-800 border border-slate-700 rounded-xl overflow-hidden shadow-2xl shadow-black/50">
            {quizState.score === null ? (
              <div className="p-6">
                <div className="flex justify-between items-center mb-6">
                  <h4 className="text-lg font-semibold text-cyan-400">Knowledge Check</h4>
                  <span className="text-xs font-mono text-slate-400">
                    Q{quizState.currentQuestion + 1}/{quizState.data.questions.length}
                  </span>
                </div>
                
                <p className="text-lg text-white mb-6">
                  {quizState.data.questions[quizState.currentQuestion].question}
                </p>

                <div className="space-y-3">
                  {quizState.data.questions[quizState.currentQuestion].options.map((opt, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleQuizAnswer(idx)}
                      className={`w-full text-left p-4 rounded-lg border transition-all ${
                        quizState.answers[quizState.currentQuestion] === idx
                          ? 'border-cyan-500 bg-cyan-500/20 text-cyan-100'
                          : 'border-slate-700 bg-slate-800/50 hover:bg-slate-700 text-slate-300'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>

                <div className="mt-6 flex justify-end">
                  <button
                    onClick={nextQuestion}
                    disabled={quizState.answers[quizState.currentQuestion] === -1}
                    className="px-6 py-2 bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg font-medium transition-colors"
                  >
                    {quizState.currentQuestion === quizState.data.questions.length - 1 ? 'Submit' : 'Next'}
                  </button>
                </div>
              </div>
            ) : (
              <div className="p-8 text-center">
                {quizState.score >= 70 ? (
                  <div className="flex flex-col items-center animate-in fade-in zoom-in duration-300">
                    <div className="w-16 h-16 rounded-full bg-green-500/20 flex items-center justify-center mb-4">
                      <CheckCircle className="w-8 h-8 text-green-400" />
                    </div>
                    <h3 className="text-2xl font-bold text-white mb-2">Module Passed!</h3>
                    <p className="text-slate-400 mb-6">You scored {quizState.score}%. Minting your NFT certificate...</p>
                    <Loader2 className="w-6 h-6 text-cyan-400 animate-spin" />
                  </div>
                ) : (
                  <div className="flex flex-col items-center">
                    <div className="w-16 h-16 rounded-full bg-red-500/20 flex items-center justify-center mb-4">
                      <XCircle className="w-8 h-8 text-red-400" />
                    </div>
                    <h3 className="text-2xl font-bold text-white mb-2">Try Again</h3>
                    <p className="text-slate-400 mb-6">You scored {quizState.score}%. You need 70% to mint the certificate.</p>
                    <button
                      onClick={() => setQuizState({ ...quizState, active: false, score: null })}
                      className="px-6 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg"
                    >
                      Return to Chat
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {isLoading && !quizState.active && (
           <div className="flex gap-4">
             <div className="w-8 h-8 rounded-full bg-cyan-900/50 flex-shrink-0 flex items-center justify-center">
                <Bot className="w-5 h-5 text-cyan-400" />
             </div>
             <div className="bg-slate-800 px-5 py-3 rounded-2xl rounded-tl-none flex items-center gap-2">
               <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" />
               <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce delay-75" />
               <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce delay-150" />
             </div>
           </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 bg-slate-900 border-t border-slate-800">
        <div className="relative max-w-4xl mx-auto">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Ask TutorChain anything about the topic..."
            disabled={quizState.active || isLoading}
            className="w-full bg-slate-800 text-white placeholder-slate-500 rounded-xl pl-4 pr-12 py-4 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 border border-slate-700 disabled:opacity-50"
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || quizState.active || isLoading}
            className="absolute right-3 top-1/2 -translate-y-1/2 p-2 bg-cyan-600 hover:bg-cyan-500 text-white rounded-lg transition-colors disabled:opacity-0"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};