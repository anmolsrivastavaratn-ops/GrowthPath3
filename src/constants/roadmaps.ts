import { Code2, Brain, Smartphone, Globe, Database, Cpu, Shield, Cloud, BarChart } from 'lucide-react';

export interface RoadmapStep {
  title: string;
  description: string;
  skills: string[];
  resources?: { name: string; url: string; type?: 'video' | 'article' | 'docs' }[];
  explanation?: {
    what: string;
    why: string;
  };
  notes?: string[];
  examples?: { title: string; code?: string; description: string }[];
  practice?: {
    task: string;
    exercise?: string;
    hint?: string;
  };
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
        explanation: {
          what: 'HTML, CSS, and JavaScript are the three pillars of web development. HTML provides the structure, CSS handles the styling, and JavaScript adds interactivity.',
          why: 'Every website on the internet is built using these technologies. Mastering them is the first step to becoming a web developer.'
        },
        notes: [
          'Semantic HTML improves SEO and accessibility.',
          'Flexbox and Grid are modern CSS layout systems.',
          'ES6+ features like arrow functions and destructuring make JS cleaner.'
        ],
        examples: [
          {
            title: 'Semantic HTML',
            code: '<header>\n  <nav>\n    <ul>\n      <li><a href="/">Home</a></li>\n    </ul>\n  </nav>\n</header>',
            description: 'Using header, nav, and ul tags instead of generic divs.'
          }
        ],
        practice: {
          task: 'Create a simple personal landing page using only HTML and CSS.',
          exercise: 'Build a 3-column layout using CSS Grid that collapses into a single column on mobile.',
          hint: 'Use media queries and grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)).'
        },
        resources: [
          { name: 'MDN Web Docs', url: 'https://developer.mozilla.org', type: 'docs' },
          { name: 'FreeCodeCamp HTML/CSS', url: 'https://www.freecodecamp.org/learn/2022/responsive-web-design/', type: 'article' },
          { name: 'HTML/CSS Crash Course', url: 'https://www.youtube.com/watch?v=mU6an7qyksc', type: 'video' }
        ]
      },
      {
        title: 'Modern Frontend Frameworks',
        description: 'Build complex UIs with React and its ecosystem.',
        skills: ['React Fundamentals', 'State Management (Zustand/Redux)', 'Tailwind CSS', 'Next.js'],
        explanation: {
          what: 'React is a component-based library for building user interfaces. It uses a virtual DOM to efficiently update the UI.',
          why: 'Frameworks like React allow developers to build large-scale applications with reusable components and predictable state.'
        },
        notes: [
          'Components are the building blocks of React apps.',
          'Hooks like useState and useEffect manage state and side effects.',
          'Tailwind CSS allows for rapid UI development using utility classes.'
        ],
        examples: [
          {
            title: 'Simple React Component',
            code: 'function Welcome() {\n  const [name, setName] = useState("Guest");\n  return <h1>Hello, {name}</h1>;\n}',
            description: 'A basic functional component with state.'
          }
        ],
        practice: {
          task: 'Build a simple Todo application with React.',
          exercise: 'Create a reusable Button component that accepts props for color and size.',
          hint: 'Use template literals for dynamic class names in Tailwind.'
        },
        resources: [
          { name: 'React Documentation', url: 'https://react.dev', type: 'docs' },
          { name: 'Tailwind CSS Docs', url: 'https://tailwindcss.com/docs', type: 'docs' },
          { name: 'Next.js 14 Tutorial', url: 'https://www.youtube.com/watch?v=wm5gMKuwSYk', type: 'video' }
        ]
      },
      {
        title: 'Backend & Databases',
        description: 'Learn how to handle data and server-side logic.',
        skills: ['Node.js & Express', 'PostgreSQL / MongoDB', 'Authentication (JWT/OAuth)', 'REST APIs'],
        explanation: {
          what: 'The backend is where the business logic, database interactions, and authentication happen.',
          why: 'Without a backend, your application cannot store user data, process payments, or handle complex logic securely.'
        },
        notes: [
          'Node.js allows running JavaScript on the server.',
          'Express is a minimal web framework for Node.js.',
          'PostgreSQL is a relational database, while MongoDB is NoSQL.'
        ],
        practice: {
          task: 'Create a REST API for a blog system using Express.',
          exercise: 'Implement user registration and login using JWT.',
          hint: 'Use bcrypt for password hashing.'
        },
        resources: [
          { name: 'Node.js Guide', url: 'https://nodejs.org/en/docs/guides', type: 'docs' },
          { name: 'MongoDB University', url: 'https://university.mongodb.com', type: 'article' },
          { name: 'Express.js Crash Course', url: 'https://www.youtube.com/watch?v=L72fhGm1tfE', type: 'video' }
        ]
      },
      {
        title: 'Deployment & DevOps',
        description: 'Take your apps to the world.',
        skills: ['Git & GitHub', 'Docker Basics', 'CI/CD Pipelines', 'Cloud Hosting (Vercel/AWS)'],
        explanation: {
          what: 'DevOps is the practice of automating the deployment and management of software.',
          why: 'Automated pipelines ensure that your code is tested and deployed consistently, reducing manual errors.'
        },
        notes: [
          'Git is essential for version control.',
          'Docker containers ensure your app runs the same everywhere.',
          'Vercel and Netlify are great for frontend hosting.'
        ],
        practice: {
          task: 'Deploy your fullstack app to Vercel and Render.',
          exercise: 'Set up a GitHub Action to run tests on every push.',
          hint: 'Check out the .github/workflows directory.'
        },
        resources: [
          { name: 'GitHub Skills', url: 'https://skills.github.com', type: 'docs' },
          { name: 'Docker Curriculum', url: 'https://docker-curriculum.com', type: 'article' },
          { name: 'CI/CD Explained', url: 'https://www.youtube.com/watch?v=scEDHsr3APg', type: 'video' }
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
        explanation: {
          what: 'AI and ML are built on a foundation of mathematics and programming. Python is the industry standard due to its rich ecosystem of libraries.',
          why: 'Understanding the underlying math helps you grasp how algorithms work, while Python allows you to implement them efficiently.'
        },
        notes: [
          'Linear Algebra is used for data representation (tensors).',
          'Calculus is the engine behind optimization (gradient descent).',
          'Pandas is essential for data manipulation and cleaning.'
        ],
        examples: [
          {
            title: 'Matrix Multiplication in NumPy',
            code: 'import numpy as np\nA = np.array([[1, 2], [3, 4]])\nB = np.array([[5, 6], [7, 8]])\nC = np.dot(A, B)',
            description: 'Basic matrix operation used in neural networks.'
          }
        ],
        practice: {
          task: 'Perform exploratory data analysis (EDA) on a CSV dataset using Pandas.',
          exercise: 'Implement a simple linear regression from scratch using only NumPy.',
          hint: 'Use the formula y = mx + c and minimize the mean squared error.'
        },
        resources: [
          { name: 'Python for Data Science', url: 'https://www.kaggle.com/learn/python', type: 'article' },
          { name: '3Blue1Brown Linear Algebra', url: 'https://www.youtube.com/playlist?list=PLZHQObOWTQDPD3MizzM2xVFitgF8hE_ab', type: 'video' },
          { name: 'NumPy Documentation', url: 'https://numpy.org/doc/', type: 'docs' }
        ]
      },
      {
        title: 'Machine Learning Basics',
        description: 'Learn classic algorithms and data processing.',
        skills: ['Supervised Learning', 'Unsupervised Learning', 'Scikit-Learn', 'Feature Engineering'],
        explanation: {
          what: 'Machine Learning involves training models on data to make predictions or find patterns without being explicitly programmed.',
          why: 'ML is used everywhere from spam filters to recommendation systems. It is the core of modern AI.'
        },
        notes: [
          'Supervised learning uses labeled data (e.g., classification).',
          'Unsupervised learning finds hidden structures (e.g., clustering).',
          'Feature engineering is the process of selecting and transforming variables.'
        ],
        practice: {
          task: 'Train a decision tree classifier on the Iris dataset.',
          exercise: 'Use K-Means clustering to segment customers based on their spending habits.',
          hint: 'Use Scikit-Learn\'s KMeans and DecisionTreeClassifier.'
        },
        resources: [
          { name: 'Andrew Ng ML Course', url: 'https://www.coursera.org/specializations/machine-learning-introduction', type: 'video' },
          { name: 'Scikit-Learn Tutorials', url: 'https://scikit-learn.org/stable/tutorial/index.html', type: 'docs' }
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
        explanation: {
          what: 'Mobile development involves creating apps for handheld devices. Frameworks like React Native and Flutter allow for cross-platform development.',
          why: 'Mobile apps provide a more personalized and accessible experience than web apps, leveraging device hardware like GPS and cameras.'
        },
        notes: [
          'React Native uses JavaScript and React.',
          'Flutter uses the Dart language and its own rendering engine.',
          'Mobile UI design requires focus on touch targets and screen sizes.'
        ],
        practice: {
          task: 'Set up a development environment for React Native or Flutter.',
          exercise: 'Create a "Hello World" app with a button that changes the background color.',
          hint: 'Use the useState hook in React Native or setState in Flutter.'
        },
        resources: [
          { name: 'React Native Docs', url: 'https://reactnative.dev/docs/getting-started', type: 'docs' },
          { name: 'Flutter Documentation', url: 'https://docs.flutter.dev', type: 'docs' }
        ]
      },
      {
        title: 'Advanced UI & Navigation',
        description: 'Build smooth user experiences.',
        skills: ['Complex Animations', 'Navigation Patterns', 'Native Modules', 'State Management'],
        explanation: {
          what: 'Advanced mobile development focuses on performance, smooth transitions, and complex navigation structures.',
          why: 'A high-quality mobile app must feel responsive and intuitive. Users expect fluid animations and easy navigation.'
        },
        notes: [
          'Stack, Tab, and Drawer navigation are common patterns.',
          'Lottie allows for high-quality vector animations.',
          'Native modules bridge the gap between JS and native code.'
        ],
        practice: {
          task: 'Implement a multi-screen navigation system in your app.',
          exercise: 'Add a fade-in animation to a list of items using Reanimated or Flutter Animations.',
          hint: 'Use React Navigation for RN or Navigator 2.0 for Flutter.'
        },
        resources: [
          { name: 'React Navigation', url: 'https://reactnavigation.org', type: 'docs' },
          { name: 'Lottie Animations', url: 'https://lottiefiles.com', type: 'article' }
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
        explanation: {
          what: 'Data analysis is the process of cleaning, transforming, and modeling data to discover useful information.',
          why: 'Data is the new oil. Being able to extract insights from data is a highly valuable skill in any industry.'
        },
        notes: [
          'SQL is used for querying relational databases.',
          'Pandas is the go-to library for data manipulation in Python.',
          'Data cleaning often takes 80% of a data scientist\'s time.'
        ],
        practice: {
          task: 'Write a SQL query to find the top 5 customers by total purchase amount.',
          exercise: 'Clean a dataset with missing values and outliers using Pandas.',
          hint: 'Use df.dropna() or df.fillna() for missing values.'
        },
        resources: [
          { name: 'Pandas Documentation', url: 'https://pandas.pydata.org/docs/', type: 'docs' },
          { name: 'SQLZoo', url: 'https://sqlzoo.net', type: 'article' }
        ]
      },
      {
        title: 'Statistical Modeling',
        description: 'Understand the math behind the data.',
        skills: ['Probability & Statistics', 'Hypothesis Testing', 'Regression Analysis', 'A/B Testing'],
        explanation: {
          what: 'Statistics provides the tools to make inferences about a population based on a sample of data.',
          why: 'Statistical modeling helps you understand relationships between variables and make predictions with confidence.'
        },
        notes: [
          'Probability is the study of randomness.',
          'Hypothesis testing is used to determine if a result is statistically significant.',
          'A/B testing is a common way to compare two versions of a product.'
        ],
        practice: {
          task: 'Perform an A/B test on a website\'s conversion rate.',
          exercise: 'Calculate the p-value for a given dataset to test a hypothesis.',
          hint: 'Use scipy.stats for statistical tests in Python.'
        },
        resources: [
          { name: 'StatQuest with Josh Starmer', url: 'https://www.youtube.com/c/joshstarmer', type: 'video' },
          { name: 'Khan Academy Statistics', url: 'https://www.khanacademy.org/math/statistics-probability', type: 'article' }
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
        explanation: {
          what: 'Infrastructure is the underlying hardware and software that supports your applications. DevOps focuses on automating its management.',
          why: 'Understanding Linux and networking is essential for managing servers and cloud environments effectively.'
        },
        notes: [
          'Linux is the operating system of the cloud.',
          'Bash scripting automates repetitive tasks on the command line.',
          'GitOps uses Git as the source of truth for infrastructure configuration.'
        ],
        practice: {
          task: 'Set up a virtual machine and install a web server (Nginx or Apache).',
          exercise: 'Write a Bash script to automate the backup of a directory.',
          hint: 'Use the tar command for archiving and cron for scheduling.'
        },
        resources: [
          { name: 'Linux Journey', url: 'https://linuxjourney.com', type: 'article' },
          { name: 'OverTheWire Wargames', url: 'https://overthewire.org/wargames/', type: 'article' }
        ]
      },
      {
        title: 'Containerization',
        description: 'Package and deploy apps consistently.',
        skills: ['Docker Fundamentals', 'Kubernetes Basics', 'Container Orchestration', 'Helm Charts'],
        explanation: {
          what: 'Containers package an application and its dependencies together, ensuring it runs consistently across different environments.',
          why: 'Containerization simplifies deployment and scaling, making it easier to manage complex microservices architectures.'
        },
        notes: [
          'Docker is the most popular containerization platform.',
          'Kubernetes is an orchestration tool for managing containers at scale.',
          'Helm is a package manager for Kubernetes.'
        ],
        practice: {
          task: 'Dockerize a simple Node.js application.',
          exercise: 'Deploy a multi-container application using Docker Compose.',
          hint: 'Create a Dockerfile and a docker-compose.yml file.'
        },
        resources: [
          { name: 'Kubernetes Interactive', url: 'https://kubernetes.io/docs/tutorials/kubernetes-basics/', type: 'docs' },
          { name: 'Play with Docker', url: 'https://labs.play-with-docker.com', type: 'article' }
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
        explanation: {
          what: 'Cybersecurity is the practice of protecting systems, networks, and programs from digital attacks.',
          why: 'As our lives become more digital, the need for security professionals to protect sensitive information grows.'
        },
        notes: [
          'The CIA triad (Confidentiality, Integrity, Availability) is a core concept.',
          'Cryptography is used to secure data at rest and in transit.',
          'Network security involves protecting the infrastructure from unauthorized access.'
        ],
        practice: {
          task: 'Perform a basic network scan using Nmap.',
          exercise: 'Encrypt and decrypt a message using a symmetric key algorithm.',
          hint: 'Use tools like OpenSSL or GPG.'
        },
        resources: [
          { name: 'Cybrary Free Courses', url: 'https://www.cybrary.it', type: 'video' },
          { name: 'Cisco Networking Academy', url: 'https://www.netacad.com', type: 'article' }
        ]
      },
      {
        title: 'Offensive Security',
        description: 'Learn how attackers think.',
        skills: ['Penetration Testing', 'Ethical Hacking', 'Vulnerability Assessment', 'Metasploit'],
        explanation: {
          what: 'Offensive security involves actively testing systems for vulnerabilities to improve their defense.',
          why: 'By understanding how attackers think, security professionals can better protect their organizations.'
        },
        notes: [
          'Penetration testing is a simulated cyber attack.',
          'Ethical hacking is the authorized practice of finding vulnerabilities.',
          'Metasploit is a powerful framework for developing and executing exploit code.'
        ],
        practice: {
          task: 'Set up a lab environment with a vulnerable machine (e.g., Metasploitable).',
          exercise: 'Find and exploit a simple SQL injection vulnerability in a test application.',
          hint: 'Use tools like Burp Suite or SQLmap.'
        },
        resources: [
          { name: 'TryHackMe', url: 'https://tryhackme.com', type: 'article' },
          { name: 'Hack The Box', url: 'https://www.hackthebox.com', type: 'article' }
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
