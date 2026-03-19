import { Code2, Brain, Smartphone, Globe, Database, Cpu, Shield, Cloud, BarChart } from 'lucide-react';

export interface RoadmapStep {
  title: string;
  description: string;
  skills: string[];
  resources?: { name: string; url: string }[];
}

export interface RoadmapProject {
  title: string;
  description: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
}

export interface RoadmapPath {
  id: string;
  title: string;
  description: string;
  icon: any;
  color: string;
  skills: RoadmapStep[];
  projects: RoadmapProject[];
}

export const ROADMAPS: RoadmapPath[] = [
  {
    id: 'web-dev',
    title: 'Fullstack Web Development',
    description: 'Master the art of building modern, scalable web applications from scratch.',
    icon: Globe,
    color: 'bg-blue-500',
    skills: [
      {
        title: 'Frontend Fundamentals',
        description: 'Learn the core building blocks of the web.',
        skills: ['HTML5 & Semantic Tags', 'CSS3 (Flexbox, Grid)', 'JavaScript (ES6+)', 'Responsive Design'],
        resources: [
          { name: 'MDN Web Docs', url: 'https://developer.mozilla.org' },
          { name: 'FreeCodeCamp HTML/CSS', url: 'https://www.freecodecamp.org/learn/2022/responsive-web-design/' }
        ]
      },
      {
        title: 'Modern Frontend Frameworks',
        description: 'Build complex UIs with React and its ecosystem.',
        skills: ['React Fundamentals', 'State Management (Zustand/Redux)', 'Tailwind CSS', 'Next.js'],
        resources: [
          { name: 'React Documentation', url: 'https://react.dev' },
          { name: 'Tailwind CSS Docs', url: 'https://tailwindcss.com/docs' }
        ]
      },
      {
        title: 'Backend & Databases',
        description: 'Learn how to handle data and server-side logic.',
        skills: ['Node.js & Express', 'PostgreSQL / MongoDB', 'Authentication (JWT/OAuth)', 'REST APIs'],
        resources: [
          { name: 'Node.js Guide', url: 'https://nodejs.org/en/docs/guides' },
          { name: 'MongoDB University', url: 'https://university.mongodb.com' }
        ]
      },
      {
        title: 'Deployment & DevOps',
        description: 'Take your apps to the world.',
        skills: ['Git & GitHub', 'Docker Basics', 'CI/CD Pipelines', 'Cloud Hosting (Vercel/AWS)'],
        resources: [
          { name: 'GitHub Skills', url: 'https://skills.github.com' },
          { name: 'Docker Curriculum', url: 'https://docker-curriculum.com' }
        ]
      }
    ],
    projects: [
      { title: 'Personal Portfolio', description: 'Build a stunning portfolio to showcase your work.', difficulty: 'Beginner' },
      { title: 'E-commerce Platform', description: 'A full-featured store with cart and payments.', difficulty: 'Intermediate' },
      { title: 'Real-time Chat App', description: 'Build a messaging system with WebSockets.', difficulty: 'Advanced' }
    ]
  },
  {
    id: 'ai-ml',
    title: 'AI & Machine Learning',
    description: 'Dive into the world of data, neural networks, and intelligent systems.',
    icon: Brain,
    color: 'bg-purple-500',
    skills: [
      {
        title: 'Mathematics & Python',
        description: 'The foundation of all AI work.',
        skills: ['Python Programming', 'Linear Algebra', 'Calculus & Statistics', 'NumPy & Pandas'],
        resources: [
          { name: 'Python for Data Science', url: 'https://www.kaggle.com/learn/python' },
          { name: '3Blue1Brown Linear Algebra', url: 'https://www.youtube.com/playlist?list=PLZHQObOWTQDPD3MizzM2xVFitgF8hE_ab' }
        ]
      },
      {
        title: 'Machine Learning Basics',
        description: 'Learn classic algorithms and data processing.',
        skills: ['Supervised Learning', 'Unsupervised Learning', 'Scikit-Learn', 'Feature Engineering'],
        resources: [
          { name: 'Andrew Ng ML Course', url: 'https://www.coursera.org/specializations/machine-learning-introduction' },
          { name: 'Scikit-Learn Tutorials', url: 'https://scikit-learn.org/stable/tutorial/index.html' }
        ]
      },
      {
        title: 'Deep Learning',
        description: 'Master neural networks and computer vision.',
        skills: ['Neural Networks', 'PyTorch / TensorFlow', 'CNNs & RNNs', 'Natural Language Processing'],
        resources: [
          { name: 'Fast.ai Deep Learning', url: 'https://course.fast.ai/' },
          { name: 'PyTorch Tutorials', url: 'https://pytorch.org/tutorials' }
        ]
      },
      {
        title: 'AI Deployment',
        description: 'Integrate models into real applications.',
        skills: ['Model Optimization', 'Flask/FastAPI for AI', 'Hugging Face', 'MLOps'],
        resources: [
          { name: 'Hugging Face Course', url: 'https://huggingface.co/learn/nlp-course' },
          { name: 'Full Stack Deep Learning', url: 'https://fullstackdeeplearning.com' }
        ]
      }
    ],
    projects: [
      { title: 'House Price Predictor', description: 'Predict prices using regression models.', difficulty: 'Beginner' },
      { title: 'Image Classifier', description: 'Identify objects in images using CNNs.', difficulty: 'Intermediate' },
      { title: 'Custom LLM Chatbot', description: 'Fine-tune a model for specific tasks.', difficulty: 'Advanced' }
    ]
  },
  {
    id: 'app-dev',
    title: 'Mobile App Development',
    description: 'Create beautiful, high-performance apps for iOS and Android.',
    icon: Smartphone,
    color: 'bg-indigo-500',
    skills: [
      {
        title: 'Mobile Basics',
        description: 'Understand the mobile ecosystem.',
        skills: ['UI/UX for Mobile', 'React Native / Flutter', 'Dart / JavaScript', 'Mobile Lifecycle'],
        resources: [
          { name: 'React Native Docs', url: 'https://reactnative.dev/docs/getting-started' },
          { name: 'Flutter Documentation', url: 'https://docs.flutter.dev' }
        ]
      },
      {
        title: 'Advanced UI & Navigation',
        description: 'Build smooth user experiences.',
        skills: ['Complex Animations', 'Navigation Patterns', 'Native Modules', 'State Management'],
        resources: [
          { name: 'React Navigation', url: 'https://reactnavigation.org' },
          { name: 'Lottie Animations', url: 'https://lottiefiles.com' }
        ]
      },
      {
        title: 'Device Features',
        description: 'Interact with hardware.',
        skills: ['Camera & Gallery', 'Push Notifications', 'GPS & Maps', 'Local Storage'],
        resources: [
          { name: 'Expo SDK Docs', url: 'https://docs.expo.dev/versions/latest/' },
          { name: 'Firebase for Mobile', url: 'https://firebase.google.com/docs/mobile/setup' }
        ]
      },
      {
        title: 'App Store Deployment',
        description: 'Publish your apps.',
        skills: ['App Store Guidelines', 'Play Store Console', 'Code Signing', 'Beta Testing'],
        resources: [
          { name: 'Apple Dev Portal', url: 'https://developer.apple.com' },
          { name: 'Google Play Console', url: 'https://play.google.com/console' }
        ]
      }
    ],
    projects: [
      { title: 'To-Do Mobile App', description: 'A simple app to manage daily tasks.', difficulty: 'Beginner' },
      { title: 'Fitness Tracker', description: 'Track steps and workouts with charts.', difficulty: 'Intermediate' },
      { title: 'Social Media App', description: 'Full app with feed, profiles, and likes.', difficulty: 'Advanced' }
    ]
  },
  {
    id: 'data-science',
    title: 'Data Science & Analytics',
    description: 'Transform raw data into meaningful insights and business strategies.',
    icon: BarChart,
    color: 'bg-rose-500',
    skills: [
      {
        title: 'Data Analysis Fundamentals',
        description: 'Master the tools for data manipulation.',
        skills: ['Excel for Data Science', 'SQL Fundamentals', 'Python (Pandas, NumPy)', 'Data Cleaning'],
        resources: [
          { name: 'Pandas Documentation', url: 'https://pandas.pydata.org/docs/' },
          { name: 'SQLZoo', url: 'https://sqlzoo.net' }
        ]
      },
      {
        title: 'Statistical Modeling',
        description: 'Understand the math behind the data.',
        skills: ['Probability & Statistics', 'Hypothesis Testing', 'Regression Analysis', 'A/B Testing'],
        resources: [
          { name: 'StatQuest with Josh Starmer', url: 'https://www.youtube.com/c/joshstarmer' },
          { name: 'Khan Academy Statistics', url: 'https://www.khanacademy.org/math/statistics-probability' }
        ]
      },
      {
        title: 'Data Visualization',
        description: 'Communicate insights effectively.',
        skills: ['Tableau / Power BI', 'Matplotlib & Seaborn', 'D3.js Basics', 'Storytelling with Data'],
        resources: [
          { name: 'Tableau Public', url: 'https://public.tableau.com' },
          { name: 'Seaborn Gallery', url: 'https://seaborn.pydata.org/examples/index.html' }
        ]
      },
      {
        title: 'Big Data Tools',
        description: 'Handle massive datasets.',
        skills: ['Spark & Hadoop', 'NoSQL Databases', 'Data Warehousing', 'ETL Pipelines'],
        resources: [
          { name: 'Apache Spark Docs', url: 'https://spark.apache.org/docs/latest/' },
          { name: 'Databricks Academy', url: 'https://www.databricks.com/learn' }
        ]
      }
    ],
    projects: [
      { title: 'Sales Dashboard', description: 'Interactive dashboard for business metrics.', difficulty: 'Beginner' },
      { title: 'Customer Segmentation', description: 'Group customers using clustering algorithms.', difficulty: 'Intermediate' },
      { title: 'Stock Market Predictor', description: 'Analyze and predict stock trends.', difficulty: 'Advanced' }
    ]
  },
  {
    id: 'devops',
    title: 'DevOps & Cloud Engineering',
    description: 'Bridge the gap between development and operations with modern cloud tools.',
    icon: Cloud,
    color: 'bg-indigo-500',
    skills: [
      {
        title: 'Infrastructure Basics',
        description: 'Learn the core of modern hosting.',
        skills: ['Linux Administration', 'Networking Fundamentals', 'Bash Scripting', 'GitOps'],
        resources: [
          { name: 'Linux Journey', url: 'https://linuxjourney.com' },
          { name: 'OverTheWire Wargames', url: 'https://overthewire.org/wargames/' }
        ]
      },
      {
        title: 'Containerization',
        description: 'Package and deploy apps consistently.',
        skills: ['Docker Fundamentals', 'Kubernetes Basics', 'Container Orchestration', 'Helm Charts'],
        resources: [
          { name: 'Kubernetes Interactive', url: 'https://kubernetes.io/docs/tutorials/kubernetes-basics/' },
          { name: 'Play with Docker', url: 'https://labs.play-with-docker.com' }
        ]
      },
      {
        title: 'Cloud Platforms',
        description: 'Master the major cloud providers.',
        skills: ['AWS / Azure / GCP', 'Serverless Functions', 'IAM & Security', 'Cloud Monitoring'],
        resources: [
          { name: 'AWS Skill Builder', url: 'https://explore.skillbuilder.aws' },
          { name: 'Google Cloud Training', url: 'https://cloud.google.com/training' }
        ]
      },
      {
        title: 'CI/CD & Automation',
        description: 'Automate the software lifecycle.',
        skills: ['GitHub Actions / Jenkins', 'Terraform (IaC)', 'Ansible / Chef', 'Site Reliability'],
        resources: [
          { name: 'Terraform Registry', url: 'https://registry.terraform.io' },
          { name: 'GitHub Actions Docs', url: 'https://docs.github.com/en/actions' }
        ]
      }
    ],
    projects: [
      { title: 'Static Site on AWS', description: 'Deploy a site using S3 and CloudFront.', difficulty: 'Beginner' },
      { title: 'CI/CD Pipeline', description: 'Automate testing and deployment for a web app.', difficulty: 'Intermediate' },
      { title: 'K8s Cluster Setup', description: 'A multi-node cluster with auto-scaling.', difficulty: 'Advanced' }
    ]
  },
  {
    id: 'cybersecurity',
    title: 'Cybersecurity',
    description: 'Protect systems, networks, and data from digital attacks.',
    icon: Shield,
    color: 'bg-slate-800',
    skills: [
      {
        title: 'Security Fundamentals',
        description: 'Understand the landscape of threats.',
        skills: ['Network Security', 'Cryptography Basics', 'Security Protocols', 'Risk Management'],
        resources: [
          { name: 'Cybrary Free Courses', url: 'https://www.cybrary.it' },
          { name: 'Cisco Networking Academy', url: 'https://www.netacad.com' }
        ]
      },
      {
        title: 'Offensive Security',
        description: 'Learn how attackers think.',
        skills: ['Penetration Testing', 'Ethical Hacking', 'Vulnerability Assessment', 'Metasploit'],
        resources: [
          { name: 'TryHackMe', url: 'https://tryhackme.com' },
          { name: 'Hack The Box', url: 'https://www.hackthebox.com' }
        ]
      },
      {
        title: 'Defensive Security',
        description: 'Build robust defenses.',
        skills: ['Firewalls & IDS/IPS', 'Incident Response', 'Security Auditing', 'SIEM Tools'],
        resources: [
          { name: 'SANS Institute Resources', url: 'https://www.sans.org/free/' },
          { name: 'Splunk Training', url: 'https://www.splunk.com/en_us/training.html' }
        ]
      },
      {
        title: 'Application Security',
        description: 'Secure the software itself.',
        skills: ['OWASP Top 10', 'Secure Coding', 'Web App Security', 'Identity Management'],
        resources: [
          { name: 'OWASP Foundation', url: 'https://owasp.org' },
          { name: 'PortSwigger Academy', url: 'https://portswigger.net/web-security' }
        ]
      }
    ],
    projects: [
      { title: 'Network Scanner', description: 'Build a tool to identify open ports.', difficulty: 'Beginner' },
      { title: 'Vulnerability Report', description: 'Audit a sample application for security flaws.', difficulty: 'Intermediate' },
      { title: 'Intrusion Detection System', description: 'Monitor network traffic for threats.', difficulty: 'Advanced' }
    ]
  }
];
