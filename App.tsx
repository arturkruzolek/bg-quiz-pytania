import React, { useState, useEffect, useRef } from 'react';
import { Question, UserAnswer, QuizResult } from './types';

// --- DATA ---
const QUESTIONS: Question[] = [
  {
    id: 1,
    question: "Który z poniższych języków służy głównie do stylowania stron WWW?",
    options: ["HTML", "CSS", "SQL", "Python"],
    correctIndex: 1
  },
  {
    id: 2,
    question: "Co oznacza skrót „QR” w kodzie QR?",
    options: ["Quick Response", "Quick Read", "Quality Resolution", "Queued Request"],
    correctIndex: 0
  },
  {
    id: 3,
    question: "Które z poniższych urządzeń najczęściej wykorzystujemy do skanowania kodu QR?",
    options: ["Drukarka", "Smartfon", "Telewizor", "Głośnik"],
    correctIndex: 1
  }
];

const WEBHOOK_URL = "https://hook.eu2.make.com/45jysdhol9y1sfj2x81txetji8h7ch6w";

// --- UTILS ---
const formatTime = (ms: number): string => {
  const totalMs = Math.floor(ms);
  const minutes = Math.floor(totalMs / 60000);
  const seconds = Math.floor((totalMs % 60000) / 1000);
  const milliseconds = totalMs % 1000;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}.${String(milliseconds).padStart(3, '0')}`;
};

// --- COMPONENTS ---

const Card = ({ children, className = '' }: { children?: React.ReactNode; className?: string }) => (
  <div className={`
    relative overflow-hidden
    bg-[#1c1c1e]/80 backdrop-blur-2xl
    border border-white/10
    rounded-[2rem]
    shadow-[0_20px_50px_rgba(0,0,0,0.5)]
    p-8 md:p-10
    w-full max-w-md
    text-center
    animate-slide-up
    ${className}
  `}>
    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 via-purple-500 to-blue-500 opacity-20" />
    {children}
  </div>
);

const Button = ({ onClick, children, disabled = false, variant = 'primary' }: any) => {
  const baseStyle = "w-full py-4 px-6 rounded-full font-semibold tracking-wide transition-all duration-300 transform active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed";
  
  const variants = {
    primary: "bg-white text-black hover:bg-gray-100 shadow-[0_0_20px_rgba(255,255,255,0.15)] hover:shadow-[0_0_30px_rgba(255,255,255,0.25)]",
    secondary: "bg-white/5 text-white border border-white/10 hover:bg-white/10 hover:border-white/20 backdrop-blur-sm",
    option: "text-left px-6 py-4 rounded-2xl border border-white/5 bg-white/[0.03] hover:bg-white/[0.08] hover:border-blue-500/30 transition-all duration-200 text-gray-200 hover:text-white group"
  };

  const style = variant === 'option' ? variants.option : variant === 'secondary' ? variants.secondary : variants.primary;

  return (
    <button onClick={onClick} disabled={disabled} className={`${baseStyle} ${style}`}>
      {children}
    </button>
  );
};

const Confetti = () => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;
    const colors = ["#3b82f6", "#ef4444", "#a855f7", "#fbbf24", "#10b981"];
    const pieceCount = 60;
    
    for (let i = 0; i < pieceCount; i++) {
      const el = document.createElement('div');
      const size = Math.random() * 6 + 4;
      el.style.width = `${size}px`;
      el.style.height = `${size * 1.5}px`;
      el.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
      el.style.position = 'absolute';
      el.style.left = `${Math.random() * 100}%`;
      el.style.top = `-20px`;
      el.style.borderRadius = '2px';
      el.style.opacity = '0.9';
      el.style.transform = `rotate(${Math.random() * 360}deg)`;
      
      const duration = 2 + Math.random() * 2;
      const delay = Math.random() * 0.5;
      
      el.style.transition = `top ${duration}s ease-in, opacity ${duration}s ease-in`;
      containerRef.current.appendChild(el);

      // Trigger animation
      requestAnimationFrame(() => {
        el.style.top = '110%';
        el.style.opacity = '0';
      });
    }
  }, []);

  return <div ref={containerRef} className="fixed inset-0 pointer-events-none z-50 overflow-hidden" />;
};

// --- SCREENS ---

const WelcomeScreen = ({ onStart }: { onStart: () => void }) => (
  <Card>
    <div className="mb-8 flex justify-center">
      <img 
        src="http://www.begolden.com.pl/wp-content/uploads/2025/05/cropped-newLOGObg.png" 
        alt="Logo" 
        className="h-12 w-auto object-contain drop-shadow-[0_0_15px_rgba(255,255,255,0.2)]"
      />
    </div>
    <h1 className="text-2xl font-semibold text-white mb-3 tracking-tight">Quiz Konkursowy</h1>
    <p className="text-gray-400 text-sm leading-relaxed mb-10 max-w-xs mx-auto">
      Odpowiedz na 15 pytań. Liczy się poprawność i czas reakcji. Powodzenia.
    </p>
    <Button onClick={onStart}>Rozpocznij</Button>
    <p className="mt-6 text-[10px] uppercase tracking-widest text-gray-600 font-medium">
      Czas startuje po kliknięciu
    </p>
  </Card>
);

const QuizScreen = ({ 
  question, 
  questionIndex, 
  totalQuestions, 
  onAnswer, 
  elapsedTime 
}: { 
  question: Question; 
  questionIndex: number; 
  totalQuestions: number; 
  onAnswer: (idx: number) => void;
  elapsedTime: number;
}) => (
  <Card>
    <div className="flex justify-between items-center mb-8">
      <span className="font-mono text-xs text-blue-400 tracking-wider bg-blue-500/10 px-3 py-1 rounded-full border border-blue-500/20">
        {formatTime(elapsedTime)}
      </span>
      <span className="text-xs text-gray-500 font-medium tracking-wide">
        PYTANIE {questionIndex + 1} / {totalQuestions}
      </span>
    </div>
    
    <div className="w-full bg-gray-800/50 h-1 rounded-full mb-8 overflow-hidden">
      <div 
        className="h-full bg-gradient-to-r from-blue-600 to-purple-500 transition-all duration-500 ease-out"
        style={{ width: `${((questionIndex) / totalQuestions) * 100}%` }} 
      />
    </div>

    <h2 className="text-xl font-medium text-white mb-8 min-h-[4rem] flex items-center justify-center">
      {question.question}
    </h2>

    <div className="space-y-3">
      {question.options.map((opt, i) => (
        <Button key={i} variant="option" onClick={() => onAnswer(i)}>
          <div className="flex items-center justify-between w-full">
            <span>{opt}</span>
            <span className="w-4 h-4 rounded-full border border-gray-600 group-hover:border-blue-400 group-hover:bg-blue-400/20 transition-colors" />
          </div>
        </Button>
      ))}
    </div>
  </Card>
);

const NameScreen = ({ onSubmit, error }: { onSubmit: (name: string) => void; error?: string }) => {
  const [name, setName] = useState("");

  return (
    <Card>
      <h2 className="text-xl font-semibold text-white mb-2">Zapisz wynik</h2>
      <p className="text-gray-400 text-sm mb-8">Czas został zatrzymany.</p>

      <div className="mb-8 text-left">
        <label className="block text-xs font-medium text-gray-500 uppercase tracking-wider mb-2 ml-1">
          Imię i nazwisko
        </label>
        <input 
          type="text" 
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Jan Kowalski"
          className="w-full bg-[#0a0a0a] text-white border border-white/10 rounded-2xl px-5 py-4 focus:outline-none focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/50 transition-all placeholder:text-gray-700"
        />
        {error && <p className="text-red-500 text-xs mt-2 ml-1">{error}</p>}
      </div>

      <Button onClick={() => onSubmit(name)}>Zapisz</Button>
    </Card>
  );
};

const SummaryScreen = ({ result, status }: { result: QuizResult; status: string }) => (
  <Card>
    {result.isPerfect && <Confetti />}
    
    <div className="flex flex-col items-center mb-6">
      {result.isPerfect && (
        <div className="bg-yellow-500/10 text-yellow-500 px-4 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest border border-yellow-500/20 mb-4 animate-bounce">
          Perfect Score
        </div>
      )}
      <h2 className="text-2xl font-semibold text-white">Twój Wynik</h2>
    </div>

    <div className="bg-white/5 rounded-2xl p-6 mb-8 border border-white/5 space-y-4">
      <div className="flex justify-between items-center border-b border-white/5 pb-4">
        <span className="text-gray-400 text-sm">Gracz</span>
        <span className="text-white font-medium">{result.name}</span>
      </div>
      <div className="flex justify-between items-center border-b border-white/5 pb-4">
        <span className="text-gray-400 text-sm">Poprawne</span>
        <span className="text-white font-medium">
          <span className={result.isPerfect ? "text-green-400" : "text-white"}>{result.correctAnswers}</span>
          <span className="text-gray-600"> / {result.totalQuestions}</span>
        </span>
      </div>
      <div className="flex justify-between items-center">
        <span className="text-gray-400 text-sm">Czas</span>
        <span className="text-white font-mono font-medium">{result.timeFormatted}</span>
      </div>
    </div>

    <p className="text-sm text-gray-500 mb-6">{status || "Dziękujemy za udział!"}</p>
    
    <div className="text-[10px] text-gray-700">BeGolden Quiz System</div>
  </Card>
);

// --- MAIN APP ---

export default function App() {
  const [screen, setScreen] = useState<'welcome' | 'quiz' | 'name' | 'summary'>('welcome');
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState<UserAnswer[]>([]);
  const [startTime, setStartTime] = useState<number | null>(null);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [timerInterval, setTimerInterval] = useState<any>(null);
  const [result, setResult] = useState<QuizResult | null>(null);
  const [status, setStatus] = useState("");
  const [nameError, setNameError] = useState("");

  // Timer logic
  useEffect(() => {
    if (startTime && screen === 'quiz') {
      const interval = setInterval(() => {
        setElapsedTime(performance.now() - startTime);
      }, 30);
      setTimerInterval(interval);
      return () => clearInterval(interval);
    } else if (screen !== 'quiz' && timerInterval) {
      clearInterval(timerInterval);
    }
  }, [startTime, screen]);

  const startQuiz = () => {
    setCurrentQuestionIndex(0);
    setUserAnswers([]);
    setElapsedTime(0);
    setStartTime(performance.now());
    setScreen('quiz');
  };

  const handleAnswer = (selectedIndex: number) => {
    const question = QUESTIONS[currentQuestionIndex];
    const isCorrect = selectedIndex === question.correctIndex;
    
    const newAnswers = [...userAnswers, {
      questionId: question.id,
      question: question.question,
      selectedIndex,
      correctIndex: question.correctIndex,
      isCorrect
    }];
    setUserAnswers(newAnswers);

    if (currentQuestionIndex < QUESTIONS.length - 1) {
      setTimeout(() => {
        setCurrentQuestionIndex(prev => prev + 1);
      }, 150); // Slight delay for feel
    } else {
      setScreen('name');
      // Timer stops automatically via useEffect dependency on screen
    }
  };

  const handleNameSubmit = async (name: string) => {
    if (!name.trim()) {
      setNameError("Proszę wpisać imię i nazwisko");
      return;
    }
    setNameError("");
    
    const correctCount = userAnswers.filter(a => a.isCorrect).length;
    const finalResult: QuizResult = {
      name,
      answers: userAnswers,
      correctAnswers: correctCount,
      totalQuestions: QUESTIONS.length,
      timeMs: Math.floor(elapsedTime),
      timeFormatted: formatTime(elapsedTime),
      isPerfect: correctCount === QUESTIONS.length
    };

    setResult(finalResult);
    setScreen('summary');
    setStatus("Zapisywanie wyniku...");

    try {
      const response = await fetch(WEBHOOK_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(finalResult)
      });
      
      if (response.ok) {
        setStatus("Wynik został pomyślnie zapisany.");
      } else {
        setStatus("Błąd zapisu. Spróbuj ponownie później.");
      }
    } catch (e) {
      console.error(e);
      setStatus("Błąd połączenia.");
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4 bg-black relative">
      {/* Background Ambience */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-blue-900/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-purple-900/10 rounded-full blur-[120px]" />
      </div>

      <div className="z-10 w-full flex justify-center">
        {screen === 'welcome' && <WelcomeScreen onStart={startQuiz} />}
        {screen === 'quiz' && (
          <QuizScreen 
            question={QUESTIONS[currentQuestionIndex]} 
            questionIndex={currentQuestionIndex}
            totalQuestions={QUESTIONS.length}
            onAnswer={handleAnswer}
            elapsedTime={elapsedTime}
          />
        )}
        {screen === 'name' && <NameScreen onSubmit={handleNameSubmit} error={nameError} />}
        {screen === 'summary' && result && <SummaryScreen result={result} status={status} />}
      </div>
    </div>
  );
}