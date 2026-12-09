// Types des réponses de l'API (remplace les anciens types des fausses données)

// Enveloppe des listes paginées
export interface Paginated<T> {
  data: T[];
  meta: { page: number; pageSize: number; total: number; totalPages: number };
}

export interface SkillDto {
  id: number;
  name: string;
  isActive: boolean;
}

export interface SkillRef {
  skill: { id: number; name: string };
}

export interface FileDto {
  id: number;
  name: string;
  type: string;
  size: number;
}

// Offre telle que listée côté collaborateur (GET /marketplace/offers)
export interface MarketOffer {
  id: number;
  name: string;
  description: string | null;
  minBudget: number;
  maxBudget: number;
  currency: string;
  deadline: string;
  availableTasksCount: number;
  delegatorName: string;
  skills: string[];
}

// Offre telle que listée côté délégueur (GET /offers)
export interface MyOffer {
  id: number;
  name: string;
  description: string | null;
  minBudget: number;
  maxBudget: number;
  currency: string;
  status: string;
  tasksCount: number;
  availableTasksCount: number;
  deadline: string | null;
  skills: string[];
}

// Tâche dans le détail public d'une offre
export interface PublicTask {
  id: number;
  name: string;
  description: string;
  deadline: string;
  status: string;
  minBudget: number | null;
  maxBudget: number | null;
  requiredLevel: string | null;
  placesCount: number;
  placesLeft: number;
  hasQuiz: boolean;
  skills: SkillRef[];
  files: FileDto[];
}

export interface PublicOfferDetail {
  id: number;
  name: string;
  description: string | null;
  minBudget: number;
  maxBudget: number;
  currency: string;
  delegator: { id: number; firstName: string; lastName: string; username: string; rating: number | null; reviewsCount: number };
  tasks: PublicTask[];
}

// Tâche dans le détail d'une offre côté délégueur
export interface OwnerTask {
  id: number;
  name: string;
  description: string;
  deadline: string;
  status: string;
  minBudget: number | null;
  maxBudget: number | null;
  requiredLevel: string | null;
  placesCount: number;
  skills: SkillRef[];
  _count: { applications: number };
}

export interface OwnerOfferDetail {
  id: number;
  name: string;
  description: string | null;
  minBudget: number;
  maxBudget: number;
  currency: string;
  status: string;
  tasks: OwnerTask[];
}

export interface ReviewDto {
  id: number;
  rating: number;
  comment: string;
  createdAt: string;
  author: { id: number; firstName: string; lastName: string; profession: string };
  task: { id: number; name: string };
}

export interface ReviewsResponse extends Paginated<ReviewDto> {
  average: number | null;
}

// Candidature vue par le délégueur (GET /tasks/:id/applications)
export interface CandidateRow {
  collaboratorId: number;
  taskId: number;
  status: string;
  motivationMessage: string;
  agreedAmount: number | null;
  employeeResponseDate: string | null;
  decisionDate: string | null;
  quizScore: number | null;
  rating: number | null;
  reviewsCount: number;
  collaborator: {
    user: { id: number; firstName: string; lastName: string; username: string; profession: string };
    jobProfiles: { title: string }[];
    cv: {
      function: string;
      biography: string;
      skills: { functionSkill: string; skill: { id: number; name: string } }[];
    } | null;
  };
}

// Profil public d'un collaborateur (GET /collaborators/:id)
export interface CollaboratorProfile {
  user: { id: number; firstName: string; lastName: string; username: string; profession: string; email: string; phoneNumber: string };
  jobProfiles: { id: number; title: string; rank: number }[];
  cv: {
    function: string;
    biography: string;
    experiences: { id: number; name: string; startDate: string; endDate: string | null; activity: string }[];
    skills: { functionSkill: string; skill: { id: number; name: string } }[];
  } | null;
  rating: number | null;
  reviewsCount: number;
  completedTasks: number;
}

// Candidature vue par le collaborateur (GET /applications/me)
export interface MyApplication {
  collaboratorId: number;
  taskId: number;
  status: string;
  motivationMessage: string;
  agreedAmount: number | null;
  applicationDate: string;
  decisionDate: string | null;
  employeeResponseDate: string | null;
  task: {
    id: number;
    name: string;
    deadline: string;
    status: string;
    offer: { id: number; name: string; delegator: { user: { firstName: string; lastName: string } } };
  };
}

// Élément du suivi (GET /tracking/mine)
export interface TrackingItem {
  id: number;
  taskTitle: string;
  offerTitle: string;
  myRole: 'DELEGATOR' | 'COLLABORATOR';
  counterpartIds: number[];
  counterpartName: string;
  budget: number;
  deadline: string;
  status: string;
  progress: number;
  disputeReason: string | null;
}

export interface PaymentRow {
  id: number;
  reference: string;
  label: string;
  taskId: number;
  counterpart: string;
  direction: 'IN' | 'OUT';
  amount: number;
  currency: string;
  date: string;
  status: string;
}

export interface NotificationDto {
  id: number;
  type: string;
  message: string;
  link: string | null;
  isRead: boolean;
  createdAt: string;
}

export interface ConversationDto {
  peer: { id: number; firstName: string; lastName: string; username: string };
  lastMessage: { id: number; senderId: number; content: string; createdAt: string };
  unread: number;
}

export interface MessageDto {
  id: number;
  senderId: number;
  receiverId: number;
  content: string;
  createdAt: string;
}

// Profil du collaborateur connecté (GET /profile/me)
export interface MyProfile {
  jobProfiles: { id: number; title: string; rank: number }[];
  cv: {
    function: string;
    biography: string;
    experiences: { id: number; name: string; startDate: string; endDate: string | null; activity: string }[];
    skills: { functionSkill: string; skill: { id: number; name: string } }[];
  } | null;
  isComplete: boolean;
}

// Quiz vu par le collaborateur (GET /tasks/:id/quiz)
export interface QuizDto {
  id: number;
  title: string;
  alreadyAttempted: boolean;
  myScore: number | null;
  questions: { id: number; statement: string; duration: number; options: { id: number; title: string }[] }[];
}
