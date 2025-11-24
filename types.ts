export interface Question {
  id: number;
  question: string;
  options: string[];
  correctIndex: number;
}

export interface UserAnswer {
  questionId: number;
  question: string;
  selectedIndex: number;
  correctIndex: number;
  isCorrect: boolean;
}

export interface QuizResult {
  name: string;
  answers: UserAnswer[];
  correctAnswers: number;
  totalQuestions: number;
  timeMs: number;
  timeFormatted: string;
  isPerfect: boolean;
}
