export type Profile = {
  id: string;
  username: string;
  full_name: string | null;
  headline: string | null;
  email: string | null;
  about: string | null;
  year: number | null;
  profile_photo_url: string | null;
  resume_url: string | null;
  created_at: string;
};

export type ProjectType = 'web_static' | 'web_dynamic' | 'mobile_app' | 'data_science' | 'ml_model' | 'backend_api';

export type Project = {
  id: string;
  user_id: string;
  title: string;
  description: string;
  tech_stack: string | null;
  code_url: string | null;
  live_link: string | null;
  image_url: string | null;
  project_type: ProjectType;
  created_at: string;
};

export type Skill = {
  id: string;
  user_id: string;
  skill_name: string;
  category: 'Programming' | 'Tools' | 'Soft Skills';
  created_at: string;
};

export type Certificate = {
  id: string;
  user_id: string;
  title: string;
  issuer: string;
  issue_date: string | null;
  certificate_url: string | null;
  created_at: string;
};

export type ProgressStats = {
  points: number;
  percentage: number;
  stage: 'Beginner' | 'Learner' | 'Builder' | 'Industry Ready';
};

export type Post = {
  id: string;
  user_id: string;
  content: string;
  image_url: string | null;
  media_type?: 'image' | 'video';
  created_at: string;
  profiles?: Profile;
};

export type Problem = {
  id: string;
  title: string;
  description: string;
  input_format: string;
  output_format: string;
  constraints: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  points: number;
  tags: string[];
  companies?: string[];
  sample_test_cases: { input: string; output: string }[];
  hidden_test_cases: { input: string; output: string }[];
  created_at: string;
};

export type Submission = {
  id: string;
  user_id: string;
  problem_id: string;
  code: string;
  language: string;
  status: 'Accepted' | 'Wrong Answer' | 'Time Limit Exceeded' | 'Runtime Error';
  time_taken: number; // in seconds
  created_at: string;
  problems?: Problem;
  profiles?: Profile;
};

export type Badge = {
  id: string;
  user_id: string;
  badge_type: 'Top Coder' | 'Fast Solver' | 'Streak Master';
  awarded_at: string;
};

export type AptitudeResult = {
  id: string;
  user_id: string;
  score: number;
  total_questions: number;
  category: string;
  difficulty?: string;
  mode: 'easy' | 'medium' | 'hard' | 'topic' | 'company' | 'practice' | 'test';
  topic?: string;
  company?: string;
  accuracy: number;
  time_spent: number;
  weak_topics: string[];
  created_at: string;
};

declare global {
  interface Window {
    aistudio: {
      hasSelectedApiKey: () => Promise<boolean>;
      openSelectKey: () => Promise<void>;
    };
  }
}
