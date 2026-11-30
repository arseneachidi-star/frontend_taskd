export type UserRole = 'delegator' | 'collaborator';

export interface ReviewItem {
  id: string;
  authorName: string;
  authorRole: string;
  authorAvatar: string;
  rating: number;
  date: string;
  comment: string;
}

export interface AttachmentItem {
  id: string;
  name: string;
  size: string;
  thumbnail: string;
  progress?: number;
}

export interface QuizOption {
  id: string;
  label: string;
  isCorrect: boolean;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: QuizOption[];
}

export interface CandidateProfile {
  id: string;
  fullName: string;
  roleTitle: string;
  email: string;
  phone: string;
  avatar: string;
  quizScore: number;
  rating: number;
  reviewsCount: number;
  bio: string;
  completedTasks: number;
  recommendations: number;
  workedHours: number;
  skills: string[];
  experiences: {
    id: string;
    company: string;
    role: string;
    period: string;
  }[];
  education: {
    id: string;
    institution: string;
    degree: string;
    period: string;
  }[];
  reviews: ReviewItem[];
}

export interface TaskItem {
  id: string;
  title: string;
  description: string;
  budgetMin: number;
  budgetMax: number;
  currency: 'XOF' | 'EUR';
  deadline: string;
  level: string;
  skills: string[];
  attachments: AttachmentItem[];
  quizQuestions: QuizQuestion[];
  candidates: CandidateProfile[];
}

export interface OfferItem {
  id: string;
  title: string;
  description: string;
  thumbnail: string;
  budgetMin: number;
  budgetMax: number;
  currency: 'XOF' | 'EUR';
  deadline: string;
  availableTasksCount: number;
  delegatorName: string;
  skills: string[];
  tasks: TaskItem[];
  attachments: AttachmentItem[];
  reviews: ReviewItem[];
}

export interface TaskTrackingItem {
  id: string;
  taskTitle: string;
  offerTitle: string;
  counterpartName: string;
  budget: number;
  deadline: string;
  status: 'En cours' | 'En attente de validation' | 'Terminée' | 'Litige';
  progress: number;
}

export interface PaymentHistoryItem {
  id: string;
  reference: string;
  label: string;
  counterpart: string;
  amount: number;
  date: string;
  status: 'Payé' | 'Séquestre' | 'En attente';
}
