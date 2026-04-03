import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  User, 
  GraduationCap, 
  Briefcase, 
  Code, 
  FolderGit2, 
  Download, 
  ChevronRight, 
  ChevronLeft,
  Plus,
  Trash2,
  FileText,
  Layout,
  Sparkles,
  ArrowRight
} from 'lucide-react';
import { Link } from 'react-router-dom';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

// Fallback for randomUUID if not available
const generateId = () => {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return Math.random().toString(36).substring(2, 11);
};

interface PersonalInfo {
  fullName: string;
  email: string;
  phone: string;
  location: string;
  website: string;
  github: string;
  linkedin: string;
  summary: string;
}

interface Education {
  id: string;
  school: string;
  degree: string;
  field: string;
  startDate: string;
  endDate: string;
  grade: string;
}

interface Experience {
  id: string;
  company: string;
  position: string;
  location: string;
  startDate: string;
  endDate: string;
  description: string;
}

interface Project {
  id: string;
  title: string;
  link: string;
  description: string;
  technologies: string;
}

interface ResumeData {
  personal: PersonalInfo;
  education: Education[];
  experience: Experience[];
  projects: Project[];
  skills: string[];
}

const initialData: ResumeData = {
  personal: {
    fullName: '',
    email: '',
    phone: '',
    location: '',
    website: '',
    github: '',
    linkedin: '',
    summary: ''
  },
  education: [],
  experience: [],
  projects: [],
  skills: []
};

// Sub-components
const Input = ({ label, ...props }: any) => (
  <div className="space-y-1">
    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">{label}</label>
    <input 
      {...props}
      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
    />
  </div>
);

const TemplateOption = ({ active, onClick, name, desc }: any) => (
  <button 
    onClick={onClick}
    className={`p-4 rounded-2xl border-2 transition-all text-left ${
      active ? 'border-indigo-600 bg-indigo-50' : 'border-slate-100 bg-white hover:border-slate-200'
    }`}
  >
    <div className={`w-8 h-8 rounded-lg mb-3 flex items-center justify-center ${active ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-400'}`}>
      <Layout size={16} />
    </div>
    <div className="font-bold text-slate-900 text-sm">{name}</div>
    <div className="text-[10px] text-slate-500 uppercase tracking-wider mt-1">{desc}</div>
  </button>
);

// Templates
const ModernTemplate = ({ data }: { data: ResumeData }) => (
  <div className="h-full flex flex-col p-10 font-sans text-slate-800">
    <div className="border-b-4 border-indigo-600 pb-6 mb-6">
      <h1 className="text-4xl font-bold text-slate-900 mb-2">{data.personal.fullName || 'YOUR NAME'}</h1>
      <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-500">
        {data.personal.email && <span>{data.personal.email}</span>}
        {data.personal.phone && <span>{data.personal.phone}</span>}
        {data.personal.location && <span>{data.personal.location}</span>}
        {data.personal.linkedin && <span>{data.personal.linkedin}</span>}
      </div>
    </div>

    <div className="flex-1 space-y-6">
      {data.personal.summary && (
        <section>
          <h2 className="text-xs font-bold text-indigo-600 uppercase tracking-[0.2em] mb-2">Summary</h2>
          <p className="text-sm leading-relaxed">{data.personal.summary}</p>
        </section>
      )}

      {data.experience.length > 0 && (
        <section>
          <h2 className="text-xs font-bold text-indigo-600 uppercase tracking-[0.2em] mb-3">Experience</h2>
          <div className="space-y-4">
            {data.experience.map(exp => (
              <div key={exp.id}>
                <div className="flex justify-between items-baseline mb-1">
                  <h3 className="font-bold text-slate-900">{exp.position}</h3>
                  <span className="text-xs text-slate-400">{exp.startDate} - {exp.endDate}</span>
                </div>
                <div className="text-sm text-indigo-600 font-medium mb-1">{exp.company}</div>
                <p className="text-xs text-slate-600 leading-relaxed">{exp.description}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {data.projects.length > 0 && (
        <section>
          <h2 className="text-xs font-bold text-indigo-600 uppercase tracking-[0.2em] mb-3">Projects</h2>
          <div className="space-y-4">
            {data.projects.map(proj => (
              <div key={proj.id}>
                <div className="flex justify-between items-baseline mb-1">
                  <h3 className="font-bold text-slate-900">{proj.title}</h3>
                  <span className="text-[10px] text-slate-400">{proj.link}</span>
                </div>
                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">{proj.technologies}</div>
                <p className="text-xs text-slate-600 leading-relaxed">{proj.description}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      <div className="grid grid-cols-2 gap-8">
        {data.education.length > 0 && (
          <section>
            <h2 className="text-xs font-bold text-indigo-600 uppercase tracking-[0.2em] mb-3">Education</h2>
            <div className="space-y-3">
              {data.education.map(edu => (
                <div key={edu.id}>
                  <h3 className="font-bold text-slate-900 text-sm">{edu.school}</h3>
                  <div className="text-xs text-slate-500">{edu.degree} in {edu.field}</div>
                  <div className="text-[10px] text-slate-400">{edu.startDate} - {edu.endDate} • {edu.grade}</div>
                </div>
              ))}
            </div>
          </section>
        )}

        {data.skills.length > 0 && (
          <section>
            <h2 className="text-xs font-bold text-indigo-600 uppercase tracking-[0.2em] mb-3">Skills</h2>
            <div className="flex flex-wrap gap-2">
              {data.skills.map((skill, i) => (
                <span key={i} className="px-2 py-1 bg-slate-100 text-slate-700 rounded text-[10px] font-medium">
                  {skill}
                </span>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  </div>
);

const ClassicTemplate = ({ data }: { data: ResumeData }) => (
  <div className="h-full flex flex-col p-10 font-serif text-slate-900">
    <div className="text-center mb-8">
      <h1 className="text-3xl font-bold uppercase tracking-widest mb-2">{data.personal.fullName || 'YOUR NAME'}</h1>
      <div className="text-sm space-x-2 text-slate-600">
        {data.personal.email && <span>{data.personal.email}</span>}
        {data.personal.phone && <span>• {data.personal.phone}</span>}
        {data.personal.location && <span>• {data.personal.location}</span>}
      </div>
    </div>

    <div className="space-y-6">
      {data.experience.length > 0 && (
        <section>
          <h2 className="text-sm font-bold border-b border-slate-900 uppercase tracking-widest mb-3">Professional Experience</h2>
          <div className="space-y-4">
            {data.experience.map(exp => (
              <div key={exp.id}>
                <div className="flex justify-between items-baseline">
                  <span className="font-bold">{exp.company}</span>
                  <span className="text-xs italic">{exp.location}</span>
                </div>
                <div className="flex justify-between items-baseline mb-1">
                  <span className="italic text-sm">{exp.position}</span>
                  <span className="text-xs">{exp.startDate} – {exp.endDate}</span>
                </div>
                <p className="text-xs leading-relaxed">{exp.description}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {data.education.length > 0 && (
        <section>
          <h2 className="text-sm font-bold border-b border-slate-900 uppercase tracking-widest mb-3">Education</h2>
          <div className="space-y-3">
            {data.education.map(edu => (
              <div key={edu.id}>
                <div className="flex justify-between items-baseline">
                  <span className="font-bold">{edu.school}</span>
                  <span className="text-xs">{edu.startDate} – {edu.endDate}</span>
                </div>
                <div className="text-sm italic">{edu.degree} in {edu.field} ({edu.grade})</div>
              </div>
            ))}
          </div>
        </section>
      )}

      {data.skills.length > 0 && (
        <section>
          <h2 className="text-sm font-bold border-b border-slate-900 uppercase tracking-widest mb-2">Technical Skills</h2>
          <p className="text-xs leading-relaxed">
            <span className="font-bold">Languages & Technologies:</span> {data.skills.join(', ')}
          </p>
        </section>
      )}
    </div>
  </div>
);

const MinimalTemplate = ({ data }: { data: ResumeData }) => (
  <div className="h-full flex flex-col p-12 font-sans text-slate-700">
    <div className="mb-12">
      <h1 className="text-5xl font-light text-slate-900 mb-4 tracking-tight">{data.personal.fullName || 'Name'}</h1>
      <p className="text-sm font-light max-w-md leading-relaxed">{data.personal.summary}</p>
      <div className="mt-6 flex gap-4 text-[10px] font-bold uppercase tracking-widest text-slate-400">
        {data.personal.email && <span>{data.personal.email}</span>}
        {data.personal.phone && <span>{data.personal.phone}</span>}
        {data.personal.location && <span>{data.personal.location}</span>}
      </div>
    </div>

    <div className="grid grid-cols-12 gap-12 flex-1">
      <div className="col-span-8 space-y-10">
        {data.experience.length > 0 && (
          <section>
            <h2 className="text-[10px] font-bold uppercase tracking-[0.3em] text-slate-400 mb-6">Experience</h2>
            <div className="space-y-8">
              {data.experience.map(exp => (
                <div key={exp.id}>
                  <div className="text-xs font-bold text-slate-900 mb-1">{exp.position} @ {exp.company}</div>
                  <div className="text-[10px] text-slate-400 mb-3">{exp.startDate} — {exp.endDate}</div>
                  <p className="text-xs leading-relaxed">{exp.description}</p>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>

      <div className="col-span-4 space-y-10">
        {data.skills.length > 0 && (
          <section>
            <h2 className="text-[10px] font-bold uppercase tracking-[0.3em] text-slate-400 mb-4">Expertise</h2>
            <div className="space-y-2">
              {data.skills.map((skill, i) => (
                <div key={i} className="text-xs text-slate-900">{skill}</div>
              ))}
            </div>
          </section>
        )}

        {data.education.length > 0 && (
          <section>
            <h2 className="text-[10px] font-bold uppercase tracking-[0.3em] text-slate-400 mb-4">Education</h2>
            <div className="space-y-4">
              {data.education.map(edu => (
                <div key={edu.id}>
                  <div className="text-xs font-bold text-slate-900">{edu.school}</div>
                  <div className="text-[10px] text-slate-500">{edu.degree}</div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  </div>
);

const ResumeBuilder: React.FC = () => {
  const [step, setStep] = useState(1);
  const [data, setData] = useState<ResumeData>(() => {
    try {
      const saved = localStorage.getItem('resume-builder-data');
      if (!saved) return initialData;
      
      const parsed = JSON.parse(saved);
      // Deep merge with initialData to ensure all fields exist
      return {
        ...initialData,
        ...parsed,
        personal: { ...initialData.personal, ...(parsed.personal || {}) },
        education: Array.isArray(parsed.education) ? parsed.education : initialData.education,
        experience: Array.isArray(parsed.experience) ? parsed.experience : initialData.experience,
        projects: Array.isArray(parsed.projects) ? parsed.projects : initialData.projects,
        skills: Array.isArray(parsed.skills) ? parsed.skills : initialData.skills,
      };
    } catch (err) {
      console.error('Failed to parse resume data from localStorage', err);
      return initialData;
    }
  });
  const [template, setTemplate] = useState<'modern' | 'classic' | 'minimal'>('modern');
  const resumeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    localStorage.setItem('resume-builder-data', JSON.stringify(data));
  }, [data]);

  const handlePersonalChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setData(prev => ({
      ...prev,
      personal: { ...prev.personal, [name]: value }
    }));
  };

  const addEducation = () => {
    setData(prev => ({
      ...prev,
      education: [...prev.education, { id: generateId(), school: '', degree: '', field: '', startDate: '', endDate: '', grade: '' }]
    }));
  };

  const updateEducation = (id: string, field: keyof Education, value: string) => {
    setData(prev => ({
      ...prev,
      education: prev.education.map(edu => edu.id === id ? { ...edu, [field]: value } : edu)
    }));
  };

  const removeEducation = (id: string) => {
    setData(prev => ({
      ...prev,
      education: prev.education.filter(edu => edu.id !== id)
    }));
  };

  const addExperience = () => {
    setData(prev => ({
      ...prev,
      experience: [...prev.experience, { id: generateId(), company: '', position: '', location: '', startDate: '', endDate: '', description: '' }]
    }));
  };

  const updateExperience = (id: string, field: keyof Experience, value: string) => {
    setData(prev => ({
      ...prev,
      experience: prev.experience.map(exp => exp.id === id ? { ...exp, [field]: value } : exp)
    }));
  };

  const removeExperience = (id: string) => {
    setData(prev => ({
      ...prev,
      experience: prev.experience.filter(exp => exp.id !== id)
    }));
  };

  const addProject = () => {
    setData(prev => ({
      ...prev,
      projects: [...prev.projects, { id: generateId(), title: '', link: '', description: '', technologies: '' }]
    }));
  };

  const updateProject = (id: string, field: keyof Project, value: string) => {
    setData(prev => ({
      ...prev,
      projects: prev.projects.map(proj => proj.id === id ? { ...proj, [field]: value } : proj)
    }));
  };

  const removeProject = (id: string) => {
    setData(prev => ({
      ...prev,
      projects: prev.projects.filter(proj => proj.id !== id)
    }));
  };

  const handleSkillsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const skills = e.target.value.split(',').map(s => s.trim());
    setData(prev => ({ ...prev, skills }));
  };

  const downloadPDF = async () => {
    if (!resumeRef.current) return;
    
    const canvas = await html2canvas(resumeRef.current, {
      scale: 2,
      useCORS: true,
      logging: false,
      backgroundColor: '#ffffff'
    });
    
    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF('p', 'mm', 'a4');
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
    
    pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
    pdf.save(`${data.personal.fullName || 'resume'}.pdf`);
  };

  const resetData = () => {
    localStorage.removeItem('resume-builder-data');
    setData(initialData);
    setStep(1);
  };

  const steps = [
    { id: 1, name: 'Personal', icon: <User size={18} /> },
    { id: 2, name: 'Education', icon: <GraduationCap size={18} /> },
    { id: 3, name: 'Experience', icon: <Briefcase size={18} /> },
    { id: 4, name: 'Projects', icon: <FolderGit2 size={18} /> },
    { id: 5, name: 'Skills', icon: <Code size={18} /> },
    { id: 6, name: 'Template', icon: <Layout size={18} /> }
  ];

  return (
    <div className="min-h-screen bg-slate-50 pt-8 md:pt-12 pb-24 px-5 md:px-[40px] lg:px-[60px]">
      <div className="max-w-[1450px] mx-auto">
        <div className="flex flex-col lg:flex-row gap-8">
          
          {/* Form Section */}
          <div className="lg:w-1/2 space-y-8">
            <div className="bg-white rounded-3xl p-8 shadow-xl border border-slate-200">
              <div className="flex items-center justify-between mb-8">
                <div className="flex flex-col">
                  <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 flex items-center gap-3">
                    <FileText className="text-indigo-600" />
                    Resume Builder
                  </h1>
                  <div className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">
                    Step {step} of {steps.length}: {steps[step-1].name}
                  </div>
                </div>
                <button 
                  onClick={resetData}
                  className="flex items-center gap-2 px-3 py-1.5 text-slate-400 hover:text-red-500 transition-all text-xs font-bold bg-slate-50 rounded-lg border border-slate-100"
                >
                  <Trash2 size={14} />
                  Reset
                </button>
              </div>

              {/* Progress Bar */}
              <div className="flex gap-2 mb-12">
                {steps.map((s) => (
                  <div 
                    key={s.id}
                    className={`h-1.5 flex-1 rounded-full transition-all duration-500 ${
                      s.id <= step ? 'bg-indigo-600' : 'bg-slate-100'
                    }`}
                  />
                ))}
              </div>

              {/* Form Steps */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={step}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-6"
                >
                  {step === 1 && (
                    <div className="space-y-4">
                      <h3 className="text-lg font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 mb-4">Personal Information</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <Input label="Full Name" name="fullName" value={data.personal.fullName} onChange={handlePersonalChange} placeholder="John Doe" />
                        <Input label="Email" name="email" value={data.personal.email} onChange={handlePersonalChange} placeholder="john@example.com" />
                        <Input label="Phone" name="phone" value={data.personal.phone} onChange={handlePersonalChange} placeholder="+1 234 567 890" />
                        <Input label="Location" name="location" value={data.personal.location} onChange={handlePersonalChange} placeholder="New York, NY" />
                        <Input label="Website" name="website" value={data.personal.website} onChange={handlePersonalChange} placeholder="portfolio.com" />
                        <Input label="LinkedIn" name="linkedin" value={data.personal.linkedin} onChange={handlePersonalChange} placeholder="linkedin.com/in/johndoe" />
                        <Input label="GitHub" name="github" value={data.personal.github} onChange={handlePersonalChange} placeholder="github.com/johndoe" />
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Professional Summary</label>
                        <textarea 
                          name="summary"
                          value={data.personal.summary}
                          onChange={handlePersonalChange}
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all min-h-[120px]"
                          placeholder="Experienced software engineer with a passion for..."
                        />
                      </div>
                    </div>
                  )}

                  {step === 2 && (
                    <div className="space-y-6">
                      <div className="flex items-center justify-between">
                        <h3 className="text-lg font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600">Education</h3>
                        <button onClick={addEducation} className="flex items-center gap-2 text-indigo-600 font-bold text-sm hover:text-indigo-700">
                          <Plus size={18} /> Add Education
                        </button>
                      </div>
                      {data.education.map((edu) => (
                        <div key={edu.id} className="p-6 bg-slate-50 rounded-2xl border border-slate-200 space-y-4 relative group">
                          <button 
                            onClick={() => removeEducation(edu.id)}
                            className="absolute top-4 right-4 text-slate-400 hover:text-red-500 transition-colors"
                          >
                            <Trash2 size={18} />
                          </button>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <Input label="School/University" value={edu.school} onChange={(e) => updateEducation(edu.id, 'school', e.target.value)} placeholder="Harvard University" />
                            <Input label="Degree" value={edu.degree} onChange={(e) => updateEducation(edu.id, 'degree', e.target.value)} placeholder="Bachelor of Science" />
                            <Input label="Field of Study" value={edu.field} onChange={(e) => updateEducation(edu.id, 'field', e.target.value)} placeholder="Computer Science" />
                            <Input label="Grade/GPA" value={edu.grade} onChange={(e) => updateEducation(edu.id, 'grade', e.target.value)} placeholder="3.8/4.0" />
                            <Input label="Start Date" value={edu.startDate} onChange={(e) => updateEducation(edu.id, 'startDate', e.target.value)} placeholder="Aug 2019" />
                            <Input label="End Date" value={edu.endDate} onChange={(e) => updateEducation(edu.id, 'endDate', e.target.value)} placeholder="May 2023" />
                          </div>
                        </div>
                      ))}
                      {data.education.length === 0 && (
                        <div className="text-center py-12 border-2 border-dashed border-slate-200 rounded-3xl">
                          <p className="text-slate-400">No education added yet.</p>
                        </div>
                      )}
                    </div>
                  )}

                  {step === 3 && (
                    <div className="space-y-6">
                      <div className="flex items-center justify-between">
                        <h3 className="text-lg font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600">Work Experience</h3>
                        <button onClick={addExperience} className="flex items-center gap-2 text-indigo-600 font-bold text-sm hover:text-indigo-700">
                          <Plus size={18} /> Add Experience
                        </button>
                      </div>
                      {data.experience.map((exp) => (
                        <div key={exp.id} className="p-6 bg-slate-50 rounded-2xl border border-slate-200 space-y-4 relative">
                          <button 
                            onClick={() => removeExperience(exp.id)}
                            className="absolute top-4 right-4 text-slate-400 hover:text-red-500 transition-colors"
                          >
                            <Trash2 size={18} />
                          </button>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <Input label="Company" value={exp.company} onChange={(e) => updateExperience(exp.id, 'company', e.target.value)} placeholder="Google" />
                            <Input label="Position" value={exp.position} onChange={(e) => updateExperience(exp.id, 'position', e.target.value)} placeholder="Software Engineer" />
                            <Input label="Location" value={exp.location} onChange={(e) => updateExperience(exp.id, 'location', e.target.value)} placeholder="Mountain View, CA" />
                            <div className="grid grid-cols-2 gap-2">
                              <Input label="Start Date" value={exp.startDate} onChange={(e) => updateExperience(exp.id, 'startDate', e.target.value)} placeholder="Jan 2022" />
                              <Input label="End Date" value={exp.endDate} onChange={(e) => updateExperience(exp.id, 'endDate', e.target.value)} placeholder="Present" />
                            </div>
                          </div>
                          <div className="space-y-1">
                            <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Description</label>
                            <textarea 
                              value={exp.description}
                              onChange={(e) => updateExperience(exp.id, 'description', e.target.value)}
                              className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all min-h-[100px]"
                              placeholder="Developed and maintained..."
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {step === 4 && (
                    <div className="space-y-6">
                      <div className="flex items-center justify-between">
                        <h3 className="text-lg font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600">Projects</h3>
                        <button onClick={addProject} className="flex items-center gap-2 text-indigo-600 font-bold text-sm hover:text-indigo-700">
                          <Plus size={18} /> Add Project
                        </button>
                      </div>
                      {data.projects.map((proj) => (
                        <div key={proj.id} className="p-6 bg-slate-50 rounded-2xl border border-slate-200 space-y-4 relative">
                          <button 
                            onClick={() => removeProject(proj.id)}
                            className="absolute top-4 right-4 text-slate-400 hover:text-red-500 transition-colors"
                          >
                            <Trash2 size={18} />
                          </button>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <Input label="Project Title" value={proj.title} onChange={(e) => updateProject(proj.id, 'title', e.target.value)} placeholder="E-commerce Platform" />
                            <Input label="Project Link" value={proj.link} onChange={(e) => updateProject(proj.id, 'link', e.target.value)} placeholder="github.com/project" />
                          </div>
                          <Input label="Technologies" value={proj.technologies} onChange={(e) => updateProject(proj.id, 'technologies', e.target.value)} placeholder="React, Node.js, MongoDB" />
                          <div className="space-y-1">
                            <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Description</label>
                            <textarea 
                              value={proj.description}
                              onChange={(e) => updateProject(proj.id, 'description', e.target.value)}
                              className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all min-h-[80px]"
                              placeholder="A full-stack application that..."
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {step === 5 && (
                    <div className="space-y-4">
                      <h3 className="text-lg font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600">Skills</h3>
                      <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Technical Skills (Comma separated)</label>
                        <input 
                          type="text"
                          value={data.skills.join(', ')}
                          onChange={handleSkillsChange}
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                          placeholder="JavaScript, React, Node.js, Python, SQL..."
                        />
                      </div>
                      <div className="flex flex-wrap gap-2 pt-4">
                        {data.skills.filter(s => s).map((skill, i) => (
                          <span key={i} className="px-3 py-1 bg-indigo-50 text-indigo-600 rounded-full text-xs font-bold">
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {step === 6 && (
                    <div className="space-y-6">
                      <h3 className="text-lg font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600">Choose Template</h3>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <TemplateOption 
                          active={template === 'modern'} 
                          onClick={() => setTemplate('modern')} 
                          name="Modern" 
                          desc="Clean & Professional"
                        />
                        <TemplateOption 
                          active={template === 'classic'} 
                          onClick={() => setTemplate('classic')} 
                          name="Classic" 
                          desc="Traditional ATS-friendly"
                        />
                        <TemplateOption 
                          active={template === 'minimal'} 
                          onClick={() => setTemplate('minimal')} 
                          name="Minimal" 
                          desc="Simple & Elegant"
                        />
                      </div>

                      <div className="pt-8">
                        <button 
                          onClick={downloadPDF}
                          className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-bold hover:bg-indigo-700 transition-all flex items-center justify-center gap-3 shadow-lg shadow-indigo-500/20"
                        >
                          <Download size={20} />
                          Download Resume PDF
                        </button>
                      </div>

                      <div className="p-6 bg-indigo-50 rounded-3xl border border-indigo-100 mt-8">
                        <div className="flex items-center gap-3 mb-4">
                          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white">
                            <Sparkles size={20} />
                          </div>
                          <h4 className="font-bold text-slate-900">Ready to get hired?</h4>
                        </div>
                        <p className="text-sm text-slate-600 mb-6">
                          Create your account to get personalized job opportunities and connect with top recruiters on GrowthPath AI.
                        </p>
                        <Link to="/signup" className="flex items-center justify-between w-full bg-white px-6 py-3 rounded-xl font-bold text-indigo-600 hover:bg-indigo-50 transition-all group">
                          Create Account
                          <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                        </Link>
                      </div>
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>

              {/* Navigation Buttons */}
              <div className="flex items-center justify-between mt-12 pt-8 border-t border-slate-100">
                <button 
                  onClick={() => setStep(prev => Math.max(1, prev - 1))}
                  disabled={step === 1}
                  className={`flex items-center gap-2 font-bold text-sm transition-all ${
                    step === 1 ? 'text-slate-300 cursor-not-allowed' : 'text-slate-600 hover:text-indigo-600'
                  }`}
                >
                  <ChevronLeft size={20} />
                  Back
                </button>
                {step < steps.length ? (
                  <button 
                    onClick={() => setStep(prev => Math.min(steps.length, prev + 1))}
                    className="flex items-center gap-2 bg-slate-900 text-white px-6 py-3 rounded-xl font-bold text-sm hover:bg-slate-800 transition-all"
                  >
                    Next Step
                    <ChevronRight size={20} />
                  </button>
                ) : (
                  <div className="w-24" />
                )}
              </div>
            </div>
          </div>

          {/* Preview Section */}
          <div className="lg:w-1/2">
            <div className="sticky top-24">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                  Live Preview
                </h3>
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                  <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest">Auto-saving</span>
                </div>
              </div>
              
              <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden min-h-[800px] flex flex-col">
                <div className="bg-slate-900 p-4 flex items-center justify-between">
                  <div className="flex gap-1.5">
                    <div className="w-3 h-3 rounded-full bg-red-500/20" />
                    <div className="w-3 h-3 rounded-full bg-amber-500/20" />
                    <div className="w-3 h-3 rounded-full bg-emerald-500/20" />
                  </div>
                  <span className="text-[10px] font-bold text-white/40 uppercase tracking-[0.2em]">A4 Document Preview</span>
                </div>
                
                <div className="flex-1 overflow-y-auto p-8 bg-slate-100/50">
                  <div 
                    ref={resumeRef}
                    className="bg-white shadow-lg mx-auto w-full aspect-[1/1.414] origin-top"
                  >
                    {template === 'modern' && <ModernTemplate data={data} />}
                    {template === 'classic' && <ClassicTemplate data={data} />}
                    {template === 'minimal' && <MinimalTemplate data={data} />}
                  </div>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default ResumeBuilder;
