export type Difficulty = 'beginner' | 'intermediate' | 'advanced';
export type Duration = 'short' | 'standard' | 'deep';
export type Style = 'professional' | 'academic' | 'conversational' | 'story-driven';

export interface CourseMetadata {
  id: string;
  title: string;
  description: string;
  difficulty: Difficulty;
  duration: Duration;
  style: Style;
  modulesCount: number;
  estimatedHours: number;
  createdAt: string;
  progress: number; // 0 to 100
  completed: boolean;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number; // index (0-3)
  explanation: string;
}

export interface CourseModule {
  id: string;
  title: string;
  summary: string;
  content: string; // Markdown text
  quiz: QuizQuestion[];
  project: {
    title: string;
    prompt: string;
    hints: string[];
  };
  resources: {
    title: string;
    url: string;
    type: string;
  }[];
  completed: boolean;
}

export interface Course {
  id: string;
  metadata: CourseMetadata;
  modules: CourseModule[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: string;
}
