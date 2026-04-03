import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Brain, 
  ChevronRight, 
  Trophy, 
  Target, 
  BookOpen, 
  Building2, 
  AlertCircle, 
  CheckCircle2, 
  XCircle,
  ArrowRight,
  RefreshCcw,
  Lightbulb,
  BarChart3,
  Timer
} from 'lucide-react';
import { GoogleGenAI, Type } from "@google/genai";
import Markdown from 'react-markdown';
import toast from 'react-hot-toast';
import { isConfigured } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { useAptitude } from '../hooks/useAptitude';

type Mode = 'easy' | 'company' | null;

interface Question {
  text: string;
  topic: string;
  options: {
    A: string;
    B: string;
    C: string;
    D: string;
  };
  correctAnswer?: string;
  explanation?: string;
  shortcut?: string;
}

const COMPANIES = [
  'Microsoft', 'Google', 'TCS', 'Infosys', 'Wipro', 
  'HCL', 'Accenture', 'Cognizant', 'LTIMindtree', 'Birlasoft'
];

const TOPICS = {
  'Quantitative': [
    'Averages', 'Percentages', 'Profit & Loss', 'Time & Work', 'Time, Speed & Distance', 
    'Simple & Compound Interest', 'Ratios & Proportions', 'Permutations & Combinations', 'Probability'
  ],
  'Logical Reasoning': [
    'Syllogisms', 'Blood Relations', 'Coding-Decoding', 'Number Series', 'Seating Arrangement', 
    'Directions', 'Clocks & Calendars', 'Data Sufficiency'
  ],
  'Brain Puzzles': [
    'Lateral Thinking', 'Grid Puzzles', 'Pattern Recognition', 'Mathematical Riddles', 'Visual Puzzles'
  ]
};

export default function AptitudeTrainer() {
  const { user } = useAuth();
  const { historicalResults, saveResult } = useAptitude();
  const [mode, setMode] = useState<Mode>(null);
  const [selectedCompany, setSelectedCompany] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedTopic, setSelectedTopic] = useState<string | null>(null);
  const [currentQuestion, setCurrentQuestion] = useState<Question | null>(null);
  const [userAnswer, setUserAnswer] = useState<string | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [score, setScore] = useState(0);
  const [totalQuestions, setTotalQuestions] = useState(0);
  const [history, setHistory] = useState<{correct: boolean}[]>([]);
  const [testQuestions, setTestQuestions] = useState<Question[]>([]);
  const [testAnswers, setTestAnswers] = useState<Record<number, string>>({});
  const [testSubmitted, setTestSubmitted] = useState(false);
  const [testResults, setTestResults] = useState<any>(null);
  const [timeLeft, setTimeLeft] = useState(900); // 15 minutes in seconds
  const [isTimerRunning, setIsTimerRunning] = useState(false);

  const aiRef = useRef<any>(null);
  const timerRef = useRef<any>(null);

  useEffect(() => {
    if (historicalResults.length > 0) {
      setHistory(historicalResults.map((r: any) => ({ correct: r.score > 0 })));
    }
  }, [historicalResults]);

  useEffect(() => {
    if (isTimerRunning && timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setTimeLeft(prev => prev - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      submitTest();
    }
    return () => clearInterval(timerRef.current);
  }, [isTimerRunning, timeLeft]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  useEffect(() => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey) {
      aiRef.current = new GoogleGenAI({ apiKey });
    }
  }, []);

  useEffect(() => {
    if (mode === 'easy' && selectedTopic && !currentQuestion && !isLoading) {
      generateQuestion();
    }
  }, [selectedTopic, mode, currentQuestion, isLoading]);

  const generateQuestion = useCallback(async (isRetry = false) => {
    if (!aiRef.current) {
      toast.error("AI not initialized. Check API key.");
      return;
    }

    setIsLoading(true);
    setUserAnswer(null);
    setShowResult(false);

    const systemPrompt = `You are an advanced AI Aptitude Trainer for GrowthPath.
    Mode: Easy Mode - Category: ${selectedCategory}, Topic: ${selectedTopic}
    
    USER PERFORMANCE HISTORY (Last 10 sessions): ${JSON.stringify(historicalResults.map(r => ({ 
      mode: r.mode, 
      category: r.category,
      topic: r.topic, 
      company: r.company, 
      accuracy: r.accuracy 
    })))}
    
    INTELLIGENCE BEHAVIOR:
    - If user is doing well (mostly correct), slightly increase difficulty.
    - If user is struggling (mostly wrong), decrease difficulty and focus on fundamentals.
    - If user has weak areas in specific topics, focus more on those.
    
    RULES:
    - Generate ONE original aptitude question.
    - Category: ${selectedCategory || 'General Aptitude'}
    - Topic: ${selectedTopic || 'General'}
    - If Category is "Brain Puzzles", generate a lateral thinking or logic-based puzzle.
    - If Category is "Logical Reasoning", focus on syllogisms, blood relations, coding-decoding, or series.
    - If Category is "Quantitative", focus on arithmetic, algebra, or geometry.
    
    Return the response as a JSON object with:
    - topic: Specific sub-topic name
    - text: The question text
    - options: Object with A, B, C, D keys
    - correctAnswer: The key (A/B/C/D)
    - explanation: Step-by-step explanation
    - shortcut: Quick trick`;

    try {
      const response = await aiRef.current.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: "Generate a question now.",
        config: {
          systemInstruction: systemPrompt,
          temperature: 0.7,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              topic: { type: Type.STRING },
              text: { type: Type.STRING },
              options: {
                type: Type.OBJECT,
                properties: {
                  A: { type: Type.STRING },
                  B: { type: Type.STRING },
                  C: { type: Type.STRING },
                  D: { type: Type.STRING }
                },
                required: ["A", "B", "C", "D"]
              },
              correctAnswer: { type: Type.STRING },
              explanation: { type: Type.STRING },
              shortcut: { type: Type.STRING }
            },
            required: ["topic", "text", "options", "correctAnswer", "explanation"]
          }
        }
      });

      const data = JSON.parse(response.text);
      setCurrentQuestion({
        topic: data.topic || 'General',
        text: data.text,
        options: data.options,
        correctAnswer: data.correctAnswer,
        explanation: data.explanation,
        shortcut: data.shortcut
      });
    } catch (error) {
      console.error("Error generating question:", error);
      if (!isRetry) generateQuestion(true);
      else toast.error("Failed to generate question. Try again.");
    } finally {
      setIsLoading(false);
    }
  }, [selectedCategory, selectedTopic, historicalResults]);

  const generateTest = useCallback(async () => {
    if (!aiRef.current || !selectedCompany) return;

    setIsLoading(true);
    setTestAnswers({});
    setTestSubmitted(false);

    const systemPrompt = `You are an advanced AI Aptitude Trainer for GrowthPath.
    Mode: Company Mode (${selectedCompany})
    
    Generate a full test of 5 questions following ${selectedCompany} style patterns.
    Return the response as a JSON array of objects.
    Each object must have:
    - text: The question text
    - topic: The specific topic name
    - options: Object with A, B, C, D keys
    - correctAnswer: The key (A/B/C/D)
    - explanation: A short step-by-step explanation`;

    try {
      const response = await aiRef.current.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: "Generate 5 questions now.",
        config: {
          systemInstruction: systemPrompt,
          temperature: 0.8,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                text: { type: Type.STRING },
                topic: { type: Type.STRING },
                options: {
                  type: Type.OBJECT,
                  properties: {
                    A: { type: Type.STRING },
                    B: { type: Type.STRING },
                    C: { type: Type.STRING },
                    D: { type: Type.STRING }
                  },
                  required: ["A", "B", "C", "D"]
                },
                correctAnswer: { type: Type.STRING },
                explanation: { type: Type.STRING }
              },
              required: ["text", "topic", "options", "correctAnswer", "explanation"]
            }
          }
        }
      });

      const questions = JSON.parse(response.text);
      setTestQuestions(questions.slice(0, 5));
      setTimeLeft(900);
      setIsTimerRunning(true);
    } catch (error) {
      console.error("Error generating test:", error);
      toast.error("Failed to generate test.");
    } finally {
      setIsLoading(false);
    }
  }, [selectedCompany]);

  const handleAnswer = useCallback(async (option: string) => {
    if (showResult) return;
    setUserAnswer(option);
    setShowResult(true);
    
    const isCorrect = option === currentQuestion?.correctAnswer;
    if (isCorrect) {
      setScore(s => s + 1);
      toast.success("Correct Answer!");
    } else {
      toast.error("Wrong Answer. Keep learning!");
    }
    setTotalQuestions(t => t + 1);
    setHistory(h => [...h, { correct: isCorrect }]);

    // Save to Supabase
    if (user) {
      try {
        await saveResult({
          mode: 'easy',
          category: selectedCategory || 'General',
          topic: selectedTopic || 'General',
          score: isCorrect ? 1 : 0,
          total_questions: 1,
          accuracy: isCorrect ? 100 : 0,
          time_spent: 0, // Not tracking per-question time in easy mode yet
          weak_topics: isCorrect ? [] : [currentQuestion?.topic || selectedTopic || 'General']
        });
      } catch (error) {
        console.error('Error saving result:', error);
      }
    }
  }, [showResult, currentQuestion, user, selectedCategory, selectedTopic]);

  const submitTest = useCallback(async () => {
    let correctCount = 0;
    const weakTopics: string[] = [];
    
    testQuestions.forEach((q, idx) => {
      if (testAnswers[idx] === q.correctAnswer) {
        correctCount++;
      } else {
        weakTopics.push(q.topic);
      }
    });

    const uniqueWeakTopics = Array.from(new Set(weakTopics));
    const accuracy = (correctCount / testQuestions.length) * 100;
    const timeSpent = 900 - timeLeft;

    let analysis = "";
    
    if (correctCount === testQuestions.length) {
      analysis = `Perfect score! You have mastered the aptitude patterns for ${selectedCompany}. You're ready to ace the exam!`;
    } else if (correctCount >= 4) {
      analysis = `Excellent performance! You're very close to being fully prepared. ${uniqueWeakTopics.length > 0 ? `Just brush up on: ${uniqueWeakTopics.join(', ')}.` : ''}`;
    } else {
      analysis = `Good effort, but there's room for improvement. Your weak areas are: ${uniqueWeakTopics.join(', ')}. Focus on these topics to improve your score for ${selectedCompany}.`;
    }

    setTestResults({
      score: correctCount,
      total: testQuestions.length,
      analysis: analysis,
      weakTopics: uniqueWeakTopics,
      timeSpent: timeSpent
    });
    setTestSubmitted(true);
    setIsTimerRunning(false);

    // Save to Supabase
    if (user) {
      try {
        await saveResult({
          mode: 'company',
          category: 'Company',
          company: selectedCompany || 'General',
          score: correctCount,
          total_questions: testQuestions.length,
          accuracy: accuracy,
          time_spent: timeSpent,
          weak_topics: uniqueWeakTopics
        });
      } catch (error) {
        console.error('Error saving test result:', error);
      }
    }
  }, [testQuestions, testAnswers, timeLeft, selectedCompany, user]);

  if (!mode) {
    return (
      <div className="min-h-full bg-bg px-4 py-20 flex justify-center">
        <div className="max-w-4xl w-full space-y-8 md:space-y-12 my-auto">
          <div className="text-center space-y-4">
            <motion.div 
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="w-16 h-16 md:w-20 md:h-20 bg-indigo-600 text-white rounded-2xl md:rounded-3xl flex items-center justify-center mx-auto shadow-xl shadow-indigo-200"
            >
              <Brain size={32} className="md:w-10 md:h-10" />
            </motion.div>
            <h1 className="text-2xl md:text-5xl font-display font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600">Aptitude_Trainer</h1>
            <p className="text-slate-500 text-sm md:text-lg max-w-xl mx-auto">Master quantitative, logical, and data interpretation skills with our AI-powered trainer.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-8">
            <button 
              onClick={() => setMode('easy')}
              className="group bg-white p-5 md:p-10 rounded-xl md:rounded-[2.5rem] border border-slate-100 md:border-slate-200 text-left hover:border-indigo-500 hover:shadow-2xl hover:shadow-indigo-100 transition-all space-y-3 md:space-y-6"
            >
              <div className="w-10 h-10 md:w-14 md:h-14 bg-green-50 text-green-600 rounded-xl md:rounded-2xl flex items-center justify-center group-hover:bg-green-600 group-hover:text-white transition-colors">
                <BookOpen size={20} className="md:w-7 md:h-7" />
              </div>
              <div className="space-y-1 md:space-y-2">
                <h3 className="text-lg md:text-2xl font-display font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600">Easy Mode</h3>
                <p className="text-xs md:text-base text-slate-500 leading-relaxed">Perfect for beginners. Learn concepts with step-by-step explanations and shortcut tricks.</p>
              </div>
              <div className="flex items-center text-indigo-600 font-bold gap-2 group-hover:translate-x-2 transition-transform text-xs md:text-base">
                Start Learning <ChevronRight size={16} className="md:w-5 md:h-5" />
              </div>
            </button>

            <button 
              onClick={() => setMode('company')}
              className="group bg-white p-5 md:p-10 rounded-xl md:rounded-[2.5rem] border border-slate-100 md:border-slate-200 text-left hover:border-indigo-500 hover:shadow-2xl hover:shadow-indigo-100 transition-all space-y-3 md:space-y-6"
            >
              <div className="w-10 h-10 md:w-14 md:h-14 bg-indigo-50 text-indigo-600 rounded-xl md:rounded-2xl flex items-center justify-center group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                <Building2 size={20} className="md:w-7 md:h-7" />
              </div>
              <div className="space-y-1 md:space-y-2">
                <h3 className="text-lg md:text-2xl font-display font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600">Company Mode</h3>
                <p className="text-xs md:text-base text-slate-500 leading-relaxed">Simulate real placement exams for top tech giants. Get detailed analysis and score reports.</p>
              </div>
              <div className="flex items-center text-indigo-600 font-bold gap-2 group-hover:translate-x-2 transition-transform text-xs md:text-base">
                Take Exam <ChevronRight size={16} className="md:w-5 md:h-5" />
              </div>
            </button>
          </div>

          {historicalResults.length > 0 && (
            <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg md:text-xl font-display font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 flex items-center gap-2">
                  <BarChart3 size={20} className="text-indigo-600" /> Recent Performance
                </h3>
                <span className="text-xs font-mono text-slate-400 uppercase tracking-widest">Last 5 Sessions</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                {historicalResults.slice(0, 5).map((result, idx) => (
                  <div key={idx} className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
                        result.mode === 'easy' ? 'bg-green-100 text-green-600' : 'bg-indigo-100 text-indigo-600'
                      }`}>
                        {result.mode}
                      </span>
                      <span className="text-[10px] text-slate-400">{new Date(result.created_at).toLocaleDateString()}</span>
                    </div>
                    <p className="text-sm font-bold text-slate-700 truncate">{result.topic || result.company}</p>
                    <div className="flex items-center justify-between">
                      <span className="text-lg font-display font-bold text-indigo-600">{result.accuracy}%</span>
                      <span className="text-xs text-slate-500">{result.score}/{result.total_questions}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (mode === 'company' && !selectedCompany) {
    return (
      <div className="min-h-full bg-[#F8F9FA] p-4 md:p-8 pt-8 md:pt-12 pb-24">
        <div className="max-w-5xl mx-auto space-y-12">
          <button onClick={() => setMode(null)} className="text-slate-500 flex items-center gap-2 hover:text-indigo-600 transition-colors">
            <RefreshCcw size={18} /> Back to Modes
          </button>
          <div className="space-y-4">
            <h2 className="text-2xl md:text-4xl font-display font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600">Choose_Target_Company</h2>
            <p className="text-slate-500">Select a company to simulate their specific aptitude test pattern.</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
            {COMPANIES.map(company => (
              <button
                key={company}
                onClick={() => setSelectedCompany(company)}
                className="bg-white p-8 rounded-3xl border border-slate-200 hover:border-indigo-500 hover:shadow-xl hover:-translate-y-1 transition-all text-center space-y-4 group"
              >
                <div className="w-12 h-12 bg-slate-50 rounded-xl flex items-center justify-center mx-auto group-hover:bg-indigo-50 transition-colors">
                  <Building2 size={24} className="text-slate-400 group-hover:text-indigo-600" />
                </div>
                <span className="block font-bold text-slate-700">{company}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-full bg-[#F8F9FA] p-4 md:p-8 pt-8 md:pt-12 pb-8 md:pb-24">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-white p-6 rounded-[2rem] border border-slate-200 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-indigo-600 text-white rounded-2xl flex items-center justify-center">
              {mode === 'easy' ? <BookOpen size={24} /> : <Building2 size={24} />}
            </div>
            <div>
              <h2 className="text-lg md:text-xl font-display font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600">
                {mode === 'easy' ? 'Easy Mode: Learning' : `Company Mode: ${selectedCompany}`}
              </h2>
              <p className="text-xs text-slate-500 font-mono uppercase tracking-widest">GrowthPath_Aptitude_v1.0</p>
            </div>
          </div>
          
          <div className="flex items-center gap-8">
            <div className="text-center">
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tighter">Accuracy</p>
              <p className="text-xl font-display font-bold text-indigo-600">
                {totalQuestions > 0 ? Math.round((score / totalQuestions) * 100) : 0}%
              </p>
            </div>
            <div className="text-center">
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tighter">Score</p>
              <p className="text-xl font-display font-bold text-slate-900">{score}/{totalQuestions}</p>
            </div>
            <button 
              onClick={() => {
                setMode(null);
                setSelectedCompany(null);
                setSelectedCategory(null);
                setSelectedTopic(null);
                setCurrentQuestion(null);
                setTestQuestions([]);
              }}
              className="p-3 bg-slate-50 text-slate-400 rounded-xl hover:bg-red-50 hover:text-red-500 transition-all"
            >
              <RefreshCcw size={20} />
            </button>
          </div>
        </div>

        {/* Main Content */}
        <AnimatePresence mode="wait">
          {isLoading ? (
            <motion.div 
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="bg-white p-20 rounded-[3rem] border border-slate-200 text-center space-y-6"
            >
              <div className="w-16 h-16 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="text-slate-500 font-medium animate-pulse">AI is generating your custom {mode === 'easy' ? 'question' : 'test'}...</p>
            </motion.div>
          ) : mode === 'easy' ? (
            !selectedCategory ? (
              <div className="bg-white p-12 rounded-[3rem] border border-slate-200 shadow-sm space-y-10">
                <div className="text-center space-y-2">
                  <h3 className="text-xl md:text-3xl font-display font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600">Select Learning Category</h3>
                  <p className="text-slate-500">Choose a category to start your practice session.</p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {[
                    { id: 'Quantitative', icon: <Target className="text-blue-600" />, title: 'Quantitative', desc: 'Maths & Arithmetic' },
                    { id: 'Logical Reasoning', icon: <Brain className="text-purple-600" />, title: 'Logical', desc: 'Reasoning & IQ' },
                    { id: 'Brain Puzzles', icon: <Lightbulb className="text-amber-600" />, title: 'Puzzles', desc: 'Lateral Thinking' }
                  ].map(topic => (
                    <button
                      key={topic.id}
                      onClick={() => setSelectedCategory(topic.id)}
                      className="p-8 bg-slate-50 rounded-3xl border border-slate-100 hover:border-indigo-500 hover:bg-white hover:shadow-xl transition-all text-left space-y-4 group"
                    >
                      <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">
                        {topic.icon}
                      </div>
                      <div>
                        <h4 className="font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600">{topic.title}</h4>
                        <p className="text-xs text-slate-500">{topic.desc}</p>
                      </div>
                    </button>
                  ))}
                </div>
                <button 
                  onClick={() => setMode(null)}
                  className="w-full py-4 text-slate-400 font-medium hover:text-slate-600 transition-colors"
                >
                  Back to Modes
                </button>
              </div>
            ) : !selectedTopic ? (
              <div className="bg-white p-12 rounded-[3rem] border border-slate-200 shadow-sm space-y-10">
                <div className="flex items-center justify-between">
                  <button 
                    onClick={() => setSelectedCategory(null)}
                    className="text-slate-500 flex items-center gap-2 hover:text-indigo-600 transition-colors"
                  >
                    <RefreshCcw size={18} /> Back to Categories
                  </button>
                  <div className="text-right">
                    <h3 className="text-xl md:text-2xl font-display font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600">{selectedCategory}</h3>
                    <p className="text-slate-500 text-sm">Select a specific topic to practice.</p>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                  {TOPICS[selectedCategory as keyof typeof TOPICS].map(topic => (
                    <button
                      key={topic}
                      onClick={() => setSelectedTopic(topic)}
                      className="p-6 bg-slate-50 rounded-2xl border border-slate-100 hover:border-indigo-500 hover:bg-white hover:shadow-lg transition-all text-center group"
                    >
                      <span className="font-bold text-slate-700 group-hover:text-indigo-600">{topic}</span>
                    </button>
                  ))}
                </div>
              </div>
            ) : currentQuestion ? (
              <motion.div 
                key="question"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-8"
              >
                <div className="bg-white p-10 rounded-[3rem] border border-slate-200 shadow-sm space-y-8">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-indigo-600 font-bold text-[10px] md:text-sm uppercase tracking-widest">
                        <Target size={16} className="w-3 h-3 md:w-4 md:h-4" /> {currentQuestion.topic}
                      </div>
                      <button 
                        onClick={() => {
                          setSelectedTopic(null);
                          setCurrentQuestion(null);
                        }}
                        className="text-[10px] md:text-xs font-bold text-slate-400 hover:text-indigo-600 transition-colors"
                      >
                        Change Topic
                      </button>
                    </div>
                    <div className="text-base md:text-2xl font-display font-medium text-slate-900 leading-relaxed prose prose-slate max-w-none">
                      <Markdown>{currentQuestion.text}</Markdown>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
                    {Object.entries(currentQuestion.options).map(([key, value]) => (
                      <button
                        key={key}
                        onClick={() => handleAnswer(key)}
                        disabled={showResult}
                        className={`p-4 md:p-6 rounded-xl md:rounded-2xl border-2 text-left transition-all flex items-center justify-between group ${
                          showResult 
                            ? key === currentQuestion.correctAnswer
                              ? 'border-green-500 bg-green-50'
                              : key === userAnswer
                                ? 'border-red-500 bg-red-50'
                                : 'border-slate-100 opacity-50'
                            : 'border-slate-100 hover:border-indigo-500 hover:bg-indigo-50'
                        }`}
                      >
                        <div className="flex items-center gap-3 md:gap-4">
                          <span className={`w-6 h-6 md:w-8 md:h-8 rounded-md md:rounded-lg flex items-center justify-center font-bold text-xs md:text-sm ${
                            showResult && key === currentQuestion.correctAnswer
                              ? 'bg-green-500 text-white'
                              : 'bg-slate-100 text-slate-500'
                          }`}>
                            {key}
                          </span>
                          <span className="font-medium text-sm md:text-base text-slate-700 prose prose-slate max-w-none prose-p:m-0">
                            <Markdown>{value}</Markdown>
                          </span>
                        </div>
                        {showResult && key === currentQuestion.correctAnswer && <CheckCircle2 className="text-green-500 w-4 h-4 md:w-5 md:h-5" />}
                        {showResult && key === userAnswer && key !== currentQuestion.correctAnswer && <XCircle className="text-red-500 w-4 h-4 md:w-5 md:h-5" />}
                      </button>
                    ))}
                  </div>
                </div>

                {showResult && (
                  <motion.div 
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="space-y-6"
                  >
                    <div className="bg-white p-10 rounded-[3rem] border border-slate-200 shadow-sm space-y-8">
                      <div className="space-y-6">
                        <div className="flex items-center gap-3 text-indigo-600 font-bold">
                          <Lightbulb size={24} /> Step-by-Step Explanation
                        </div>
                        <div className="text-slate-600 leading-relaxed prose prose-slate max-w-none">
                          <Markdown>{currentQuestion.explanation}</Markdown>
                        </div>
                      </div>

                      <div className="p-8 bg-amber-50 rounded-3xl border border-amber-100 space-y-4">
                        <div className="flex items-center gap-3 text-amber-700 font-bold">
                          <RefreshCcw size={20} /> Shortcut Trick
                        </div>
                        <p className="text-amber-800 font-medium italic">
                          {currentQuestion.shortcut}
                        </p>
                      </div>

                      <button 
                        onClick={() => generateQuestion()}
                        className="w-full py-6 bg-indigo-600 text-white rounded-2xl font-bold hover:bg-indigo-700 transition-all flex items-center justify-center gap-3 shadow-xl shadow-indigo-100"
                      >
                        Next Question <ArrowRight size={20} />
                      </button>
                    </div>
                  </motion.div>
                )}
              </motion.div>
            ) : (
              <div className="bg-white p-20 rounded-[3rem] border border-slate-200 text-center space-y-8">
                <div className="w-20 h-20 bg-indigo-50 text-indigo-600 rounded-3xl flex items-center justify-center mx-auto">
                  <BookOpen size={40} />
                </div>
                <div className="space-y-2">
                  <h3 className="text-xl md:text-3xl font-display font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600">Ready to Learn?</h3>
                  <p className="text-slate-500">I'll generate a beginner-friendly question with detailed explanations.</p>
                </div>
                <button 
                  onClick={() => generateQuestion()}
                  className="px-12 py-5 bg-indigo-600 text-white rounded-2xl font-bold hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100"
                >
                  Generate Question
                </button>
              </div>
            )
          ) : (
            /* Company Mode Test View */
            testQuestions.length > 0 ? (
              <div className="space-y-8">
                {testSubmitted ? (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="bg-white p-12 rounded-[3rem] border border-slate-200 shadow-xl space-y-10 text-center"
                  >
                    <div className="w-24 h-24 bg-indigo-600 text-white rounded-[2rem] flex items-center justify-center mx-auto shadow-2xl shadow-indigo-200">
                      <Trophy size={48} />
                    </div>
                    <div className="space-y-4">
                      <h2 className="text-3xl md:text-5xl font-display font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600">Test_Complete</h2>
                      <p className="text-slate-500 text-lg">Your performance analysis for {selectedCompany}</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                      <div className="p-8 bg-slate-50 rounded-3xl space-y-2">
                        <p className="text-slate-400 font-bold uppercase text-xs tracking-widest">Final Score</p>
                        <p className="text-4xl font-display font-bold text-indigo-600">{testResults.score}/{testResults.total}</p>
                      </div>
                      <div className="p-8 bg-slate-50 rounded-3xl space-y-2">
                        <p className="text-slate-400 font-bold uppercase text-xs tracking-widest">Accuracy</p>
                        <p className="text-4xl font-display font-bold text-slate-900">
                          {Math.round((testResults.score / testResults.total) * 100)}%
                        </p>
                      </div>
                      <div className="p-8 bg-slate-50 rounded-3xl space-y-2">
                        <p className="text-slate-400 font-bold uppercase text-xs tracking-widest">Time Spent</p>
                        <p className="text-4xl font-display font-bold text-slate-900">{formatTime(testResults.timeSpent)}</p>
                      </div>
                    </div>

                    <div className="p-8 bg-indigo-50 rounded-[2rem] border border-indigo-100 text-left space-y-4">
                      <div className="flex items-center gap-3 text-indigo-700 font-bold">
                        <BarChart3 size={24} /> AI Analysis
                      </div>
                      <p className="text-indigo-900 text-lg leading-relaxed">{testResults.analysis}</p>
                    </div>

                    <div className="space-y-6 text-left">
                      <h3 className="text-xl md:text-2xl font-display font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 px-4">Review Answers</h3>
                      {testQuestions.map((q, idx) => (
                        <div key={idx} className="bg-white p-8 rounded-3xl border border-slate-100 space-y-4 shadow-sm">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-mono font-bold text-indigo-600 uppercase tracking-widest">Question {idx + 1}</span>
                            {testAnswers[idx] === q.correctAnswer ? (
                              <span className="flex items-center gap-1 text-green-600 text-xs font-bold uppercase tracking-widest">
                                <CheckCircle2 size={14} /> Correct
                              </span>
                            ) : (
                              <span className="flex items-center gap-1 text-red-600 text-xs font-bold uppercase tracking-widest">
                                <XCircle size={14} /> Incorrect
                              </span>
                            )}
                          </div>
                          <p className="font-medium text-slate-900">{q.text}</p>
                          <div className="grid grid-cols-2 gap-2">
                            <div className={`p-3 rounded-xl border ${testAnswers[idx] === q.correctAnswer ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'}`}>
                              <p className="text-[10px] uppercase font-bold text-slate-400">Your Answer</p>
                              <p className="font-bold">{testAnswers[idx] || 'Not Answered'}</p>
                            </div>
                            <div className="p-3 rounded-xl border border-green-200 bg-green-50">
                              <p className="text-[10px] uppercase font-bold text-slate-400">Correct Answer</p>
                              <p className="font-bold">{q.correctAnswer}</p>
                            </div>
                          </div>
                          <div className="p-4 bg-slate-50 rounded-2xl text-sm text-slate-600">
                            <p className="font-bold text-slate-900 mb-1">Explanation:</p>
                            <Markdown>{q.explanation}</Markdown>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="flex flex-col md:flex-row gap-4">
                      <button 
                        onClick={() => generateTest()}
                        className="flex-1 py-6 bg-indigo-600 text-white rounded-2xl font-bold hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100"
                      >
                        Retake Test
                      </button>
                      <button 
                        onClick={() => {
                          setSelectedCompany(null);
                          setTestQuestions([]);
                        }}
                        className="flex-1 py-6 bg-white border border-slate-200 text-slate-600 rounded-2xl font-bold hover:bg-slate-50 transition-all"
                      >
                        Try Another Company
                      </button>
                    </div>
                  </motion.div>
                ) : (
                  <div className="space-y-8">
                    <div className="flex items-center justify-between bg-white p-6 rounded-2xl border border-slate-200">
                      <div className="flex items-center gap-3 text-slate-500 font-medium">
                        <Timer size={20} /> Time Remaining: {formatTime(timeLeft)}
                      </div>
                      <div className="flex gap-2">
                        {testQuestions.map((_, idx) => (
                          <div 
                            key={idx}
                            className={`w-8 h-2 rounded-full transition-all ${
                              testAnswers[idx] ? 'bg-indigo-600' : 'bg-slate-100'
                            }`}
                          />
                        ))}
                      </div>
                    </div>

                    {testQuestions.map((q, idx) => (
                      <div key={idx} className="bg-white p-6 md:p-10 rounded-[2rem] md:rounded-[3rem] border border-slate-200 shadow-sm space-y-6 md:space-y-8">
                        <div className="space-y-3 md:space-y-4">
                          <div className="text-[10px] md:text-xs font-mono font-bold text-indigo-600 uppercase tracking-widest">Question_{idx + 1}</div>
                          <div className="text-base md:text-xl font-medium text-slate-900 leading-relaxed">
                            <Markdown>{q.text}</Markdown>
                          </div>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
                          {Object.entries(q.options).map(([key, value]) => (
                            <button
                              key={key}
                              onClick={() => setTestAnswers(prev => ({ ...prev, [idx]: key }))}
                              className={`p-4 md:p-5 rounded-xl md:rounded-2xl border-2 text-left transition-all flex items-center gap-3 md:gap-4 ${
                                testAnswers[idx] === key 
                                  ? 'border-indigo-500 bg-indigo-50' 
                                  : 'border-slate-50 hover:border-slate-200'
                              }`}
                            >
                              <span className={`w-6 h-6 md:w-8 md:h-8 rounded-md md:rounded-lg flex items-center justify-center font-bold text-xs md:text-sm ${
                                testAnswers[idx] === key ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-500'
                              }`}>
                                {key}
                              </span>
                              <span className="font-medium text-sm md:text-base text-slate-700 prose prose-slate max-w-none prose-p:m-0">
                                <Markdown>{value}</Markdown>
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}

                    <button 
                      onClick={submitTest}
                      className="w-full py-8 bg-indigo-600 text-white rounded-[2rem] font-bold text-xl hover:bg-indigo-700 transition-all shadow-2xl shadow-indigo-100"
                    >
                      Submit Test
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="bg-white p-20 rounded-[3rem] border border-slate-200 text-center space-y-8">
                <div className="w-24 h-24 bg-indigo-50 text-indigo-600 rounded-[2rem] flex items-center justify-center mx-auto">
                  <Building2 size={48} />
                </div>
                <div className="space-y-2">
                  <h3 className="text-3xl font-display font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600">{selectedCompany} Exam Simulator</h3>
                  <p className="text-slate-500 max-w-md mx-auto">I'll generate a 5-question test following the latest {selectedCompany} aptitude patterns.</p>
                </div>
                <button 
                  onClick={() => generateTest()}
                  className="px-12 py-5 bg-indigo-600 text-white rounded-2xl font-bold hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100"
                >
                  Start Test
                </button>
              </div>
            )
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
