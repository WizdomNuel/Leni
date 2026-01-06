// type User = {
//   name: string;
//   email: string;
//   image?: string;
//   accountId: string;
// };

enum Subject {
  maths = "maths",
  language = "language",
  science = "science",
  history = "history",
  coding = "coding",
  geography = "geography",
  economics = "economics",
  finance = "finance",
  business = "business",
}

type DifficultyLevel = "basic" | "intermediate" | "advanced";

type Companion = Models.DocumentList<Models.Document> & {
  $id: string;
  name: string;
  subject: Subject;
  topic: string;
  duration: number;
  bookmarked: boolean;
  difficulty_level?: DifficultyLevel;
};

interface CreateCompanion {
  name: string;
  subject: string;
  topic: string;
  voice: string;
  style: string;
  duration: number;
  difficulty_level: DifficultyLevel;
}

interface CertificateData {
  userName: string;
  companionName: string;
  topic: string;
  subject: string;
  completionDate: string;
  duration: number;
}

interface GetAllCompanions {
  limit?: number;
  page?: number;
  subject?: string | string[];
  topic?: string | string[];
}

interface BuildClient {
  key?: string;
  sessionToken?: string;
}

interface CreateUser {
  email: string;
  name: string;
  image?: string;
  accountId: string;
}

interface SearchParams {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

interface Avatar {
  userName: string;
  width: number;
  height: number;
  className?: string;
}

interface SavedMessage {
  role: "user" | "system" | "assistant";
  content: string;
}

interface CompanionComponentProps {
  companionId: string;
  subject: string;
  topic: string;
  name: string;
  userName: string;
  userImage: string;
  voice: string;
  style: string;
  difficulty_level?: DifficultyLevel;
  duration: number;
}

interface Note {
  id: string;
  user_id: string;
  companion_id: string;
  session_id?: string;
  content: string;
  created_at: string;
  updated_at: string;
}

interface CreateNote {
  companion_id: string;
  session_id?: string;
  content: string;
}

interface AssessmentQuestion {
  id: number;
  question: string;
  type: 'multiple_choice' | 'true_false' | 'short_answer';
  options?: string[];
  correctAnswer?: number | boolean | string;
}

interface Assessment {
  id: string;
  companion_id: string;
  title: string;
  questions: AssessmentQuestion[];
  created_at: string;
}

interface AssessmentAnswer {
  questionId: number;
  answer: number | boolean | string;
}

interface AssessmentResult {
  id: string;
  user_id: string;
  assessment_id: string;
  companion_id: string;
  score: number;
  total_questions: number;
  answers: AssessmentAnswer[];
  completed_at: string;
}

interface UserProgress {
  totalSessions: number;
  totalNotes: number;
  totalAssessments: number;
  averageScore: number;
  completionRate: number;
}
