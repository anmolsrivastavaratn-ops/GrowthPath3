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

declare global {
  interface Window {
    aistudio: {
      hasSelectedApiKey: () => Promise<boolean>;
      openSelectKey: () => Promise<void>;
    };
  }
}
