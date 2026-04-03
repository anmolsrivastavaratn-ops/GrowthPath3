import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import JSZip from 'jszip';
import { X, Play, Loader2, AlertCircle, Maximize2, Minimize2, Zap, Terminal, Cpu, Database, Smartphone, Globe, Server, Code2, Activity } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { ProjectType } from '../types';

interface ProjectRunnerProps {
  codeUrl?: string;
  liveLink?: string;
  title: string;
  projectType: ProjectType;
  onClose: () => void;
}

export const ProjectRunner: React.FC<ProjectRunnerProps> = ({ codeUrl, liveLink, title, projectType, onClose }) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(true);
  const [viewMode, setViewMode] = useState<'system' | 'live'>('system');
  const [logs, setLogs] = useState<string[]>([]);
  const [status, setStatus] = useState<'analyzing' | 'building' | 'running' | 'error'>('analyzing');
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const logEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    loadProject();
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [codeUrl]);

  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  const addLog = (message: string) => {
    setLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] ${message}`]);
  };

  const loadProject = async () => {
    try {
      setLoading(true);
      setError(null);
      setLogs([]);
      setStatus('analyzing');
      
      if (!codeUrl && !liveLink) {
        throw new Error('Project source URL or Live Link is missing. Please ensure the project has been uploaded correctly.');
      }

      addLog(`Initializing virtual environment for type: ${projectType.toUpperCase()}`);
      
      if (codeUrl) {
        addLog(`Fetching project source from: ${codeUrl.substring(0, 50)}${codeUrl.length > 50 ? '...' : ''}`);

        let response;
        try {
          response = await fetch(codeUrl);
        } catch (fetchErr: any) {
          console.error('Network error fetching project:', fetchErr);
          if (!liveLink) throw new Error(`Network error: Failed to fetch project files. This might be due to CORS or a connection issue. Details: ${fetchErr.message}`);
        }

        if (response && !response.ok) {
          console.error('Project fetch failed:', response.status, response.statusText);
          if (!liveLink) throw new Error(`Failed to fetch project files: ${response.status} ${response.statusText}`);
        }
        
        if (response && response.ok) {
          const blob = await response.blob();
          const zip = new JSZip();
          const contents = await zip.loadAsync(blob);
          
          addLog(`Source extracted. Found ${Object.keys(contents.files).length} files.`);
          
          setStatus('building');
          
          // Simulate build process based on type
          await simulateBuild(projectType, contents);

          // Try to find index.html regardless of type if no live link is provided
          const indexFile = Object.keys(contents.files).find(path => 
            path.toLowerCase().endsWith('index.html') && !path.includes('node_modules')
          );

          if (liveLink) {
            setPreviewUrl(liveLink);
            setViewMode('live');
          } else if (indexFile) {
            const fileMap: Record<string, string> = {};
            for (const [path, file] of Object.entries(contents.files)) {
              if (file.dir) continue;
              const blob = await file.async('blob');
              const mimeType = getMimeType(path);
              fileMap[path] = URL.createObjectURL(new Blob([blob], { type: mimeType }));
            }

            let htmlContent = await contents.files[indexFile].async('string');
            const rewritePaths = (content: string) => {
              return content.replace(/(src|href)=["']([^"']+)["']/g, (match, attr, relPath) => {
                const cleanPath = relPath.replace(/^\.\//, '').replace(/^\//, '');
                const baseDir = indexFile.split('/').slice(0, -1).join('/');
                const absolutePath = baseDir ? `${baseDir}/${cleanPath}` : cleanPath;
                return fileMap[absolutePath] ? `${attr}="${fileMap[absolutePath]}"` : (fileMap[cleanPath] ? `${attr}="${fileMap[cleanPath]}"` : match);
              });
            };

            htmlContent = rewritePaths(htmlContent);
            const htmlBlob = new Blob([htmlContent], { type: 'text/html' });
            setPreviewUrl(URL.createObjectURL(htmlBlob));
            setViewMode('system'); // Use system view mode but with the generated preview URL
          } else {
            // Fallback to Virtual Dashboard
            setPreviewUrl('virtual_dashboard');
            setViewMode('system');
          }
        } else if (liveLink) {
          // Fallback if fetch failed but liveLink exists
          setStatus('building');
          await simulateBuild(projectType, new JSZip());
          setPreviewUrl(liveLink);
          setViewMode('live');
        }
      } else if (liveLink) {
        setStatus('building');
        await simulateBuild(projectType, new JSZip());
        setPreviewUrl(liveLink);
        setViewMode('live');
      }

      setStatus('running');
      addLog(`System online. Environment stable.`);
    } catch (err: any) {
      console.error('Project Runner Error:', err);
      setError(err.message || 'Failed to run project');
      setStatus('error');
    } finally {
      setLoading(false);
    }
  };

  const simulateBuild = async (type: ProjectType, contents: JSZip) => {
    const steps: Record<ProjectType, string[]> = {
      web_static: [
        'Analyzing HTML structure...',
        'Linking local assets...',
        'Optimizing scripts for browser...',
        'Deploying to edge nodes...',
        'Static site ready.'
      ],
      web_dynamic: [
        'Detecting package.json...',
        'Installing dependencies (npm install)...',
        'Compiling React/Next.js modules...',
        'Starting development server...',
        'Dynamic app running on port 3000.'
      ],
      mobile_app: [
        'Detecting Flutter/React Native config...',
        'Initializing virtual emulator...',
        'Building APK/IPA bundle...',
        'Installing app on virtual device...',
        'App launched in emulator.'
      ],
      data_science: [
        'Detecting requirements.txt...',
        'Setting up Python virtualenv...',
        'Loading dataset (1.2GB CSV)...',
        'Performing data cleaning...',
        'Initializing Jupyter kernel...',
        'Analysis environment ready.'
      ],
      ml_model: [
        'Loading model weights...',
        'Allocating VRAM on NVIDIA A100 GPU...',
        'Initializing PyTorch/TensorFlow runtime...',
        'Performing warm-up inference...',
        'Model ready for predictions.'
      ],
      backend_api: [
        'Detecting server config...',
        'Connecting to PostgreSQL database...',
        'Initializing Redis cache...',
        'Registering API routes...',
        'API listening on port 3000.'
      ]
    };

    const currentSteps = steps[type] || ['Initializing environment...'];
    
    for (const step of currentSteps) {
      await new Promise(r => setTimeout(r, 800 + Math.random() * 1000));
      addLog(step);
    }
  };

  const getMimeType = (path: string) => {
    const ext = path.split('.').pop()?.toLowerCase();
    const map: Record<string, string> = {
      'html': 'text/html', 'css': 'text/css', 'js': 'application/javascript',
      'png': 'image/png', 'jpg': 'image/jpeg', 'jpeg': 'image/jpeg',
      'svg': 'image/svg+xml', 'json': 'application/json'
    };
    return map[ext || ''] || 'application/octet-stream';
  };

  const getTypeIcon = () => {
    switch (projectType) {
      case 'web_static': return <Globe size={24} />;
      case 'web_dynamic': return <Zap size={24} />;
      case 'mobile_app': return <Smartphone size={24} />;
      case 'data_science': return <Database size={24} />;
      case 'ml_model': return <Cpu size={24} />;
      case 'backend_api': return <Server size={24} />;
      default: return <Terminal size={24} />;
    }
  };

  return createPortal(
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className={`fixed inset-0 z-[9999] flex flex-col bg-slate-50/95 backdrop-blur-2xl transition-all ${isFullscreen ? 'p-0' : 'p-4 md:p-8'}`}
    >
      {/* Header */}
      <div className={`flex items-center justify-between p-4 md:p-6 bg-white border-b border-slate-200 relative z-10 ${isFullscreen ? '' : 'rounded-t-[32px]'}`}>
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-indigo-600 rounded-xl flex items-center justify-center shadow-sm">
            {getTypeIcon()}
          </div>
          <div>
            <h2 className="font-display font-bold text-slate-900 text-xl leading-none">{title}</h2>
            <div className="flex items-center gap-2 mt-2">
              <div className={`w-2 h-2 rounded-full ${status === 'running' ? 'bg-indigo-600 animate-pulse' : 'bg-yellow-500'}`} />
              <p className="text-[10px] text-slate-500 uppercase tracking-[0.2em] font-mono">
                {status === 'analyzing' ? 'Analyzing_Protocol' : status === 'building' ? 'Building_Environment' : status === 'running' ? 'Live_Environment_Active' : 'System_Failure'}
              </p>
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          {liveLink && status === 'running' && (
            <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200 mr-4">
              <button 
                onClick={() => setViewMode('system')}
                className={`px-4 py-2 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all ${viewMode === 'system' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-500 hover:text-slate-900'}`}
              >
                System_Status
              </button>
              <button 
                onClick={() => setViewMode('live')}
                className={`px-4 py-2 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all ${viewMode === 'live' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-500 hover:text-slate-900'}`}
              >
                Live_UI
              </button>
            </div>
          )}
          <button 
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="w-10 h-10 bg-white border border-slate-200 rounded-xl flex items-center justify-center text-slate-500 hover:text-slate-900 transition-all"
          >
            {isFullscreen ? <Minimize2 size={20} /> : <Maximize2 size={20} />}
          </button>
          <button onClick={onClose} className="w-10 h-10 bg-red-50 text-red-500 border border-red-100 rounded-xl flex items-center justify-center hover:bg-red-100 transition-all">
            <X size={20} />
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className={`flex-1 flex flex-col lg:flex-row bg-white overflow-hidden relative border-x border-b border-slate-200 ${isFullscreen ? '' : 'rounded-b-[32px]'}`}>
        
        {/* Left: Terminal / Logs - HIDDEN as per user request */}
        <div className="hidden lg:flex w-full lg:w-1/3 border-r border-slate-200 flex-col bg-slate-50" style={{ display: 'none' }}>
          <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-white">
            <div className="flex items-center gap-2">
              <Terminal size={14} className="text-indigo-600" />
              <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">System_Logs</span>
            </div>
          </div>
          <div className="flex-1 overflow-y-auto p-6 font-mono text-[11px] space-y-2 custom-scrollbar">
            {logs.map((log, i) => (
              <motion.div 
                key={i} 
                initial={{ opacity: 0, x: -10 }} 
                animate={{ opacity: 1, x: 0 }}
                className="text-slate-600 flex gap-3"
              >
                <span className="text-indigo-600/40 shrink-0">❯</span>
                <span className="break-all">{log}</span>
              </motion.div>
            ))}
            {status === 'building' && (
              <div className="flex items-center gap-2 text-indigo-600 animate-pulse">
                <Loader2 size={12} className="animate-spin" />
                <span>Processing...</span>
              </div>
            )}
            <div ref={logEndRef} />
          </div>
        </div>

        {/* Right: Preview / Dashboard */}
        <div className="flex-1 relative bg-slate-50/50 flex flex-col">
          <AnimatePresence>
            {loading && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 flex flex-col items-center justify-center bg-white/80 backdrop-blur-md z-20"
              >
                <div className="relative">
                  <div className="w-20 h-20 border-4 border-indigo-500/20 border-t-indigo-600 rounded-full animate-spin" />
                  <Zap size={32} className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-indigo-600" />
                </div>
                <p className="text-xs text-slate-500 mt-2 font-mono uppercase tracking-widest">Type: {projectType}</p>
              </motion.div>
            )}
          </AnimatePresence>

          {error && (
            <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center z-20">
              <AlertCircle size={40} className="text-red-500 mb-6" />
              <h3 className="text-2xl font-display font-bold text-slate-900 mb-4">Execution_Failure</h3>
              <p className="text-slate-500 max-w-md mb-10 font-light">{error}</p>
              <button onClick={onClose} className="px-10 py-4 bg-slate-900 text-white rounded-2xl font-bold hover:bg-slate-800 transition-all">Terminate Session</button>
            </div>
          )}

          {previewUrl && !error && (
            <div className={`flex-1 w-full flex items-center justify-center ${isFullscreen ? 'p-0' : 'p-2 md:p-6'}`}>
              {viewMode === 'live' && liveLink ? (
                <iframe 
                  src={liveLink}
                  className={`w-full h-full border-none bg-white shadow-2xl ${isFullscreen ? '' : 'rounded-2xl'}`}
                  title="Live Preview"
                  sandbox="allow-scripts allow-same-origin"
                />
              ) : (previewUrl.startsWith('blob:') || projectType === 'web_static') ? (
                <iframe 
                  ref={iframeRef}
                  src={previewUrl}
                  className={`w-full h-full border-none bg-white shadow-2xl ${isFullscreen ? '' : 'rounded-2xl'}`}
                  title="Project Preview"
                  sandbox="allow-scripts allow-same-origin"
                />
              ) : projectType === 'mobile_app' ? (
                <div className="relative w-[320px] h-[640px] bg-slate-900 rounded-[3rem] border-[8px] border-slate-800 shadow-2xl overflow-hidden">
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-6 bg-slate-800 rounded-b-2xl z-10" />
                  <div className="w-full h-full bg-white flex flex-col items-center justify-center p-8 text-center">
                    <Smartphone size={48} className="text-indigo-600 mb-6 animate-bounce" />
                    <h4 className="text-slate-900 font-bold mb-2">Virtual Emulator</h4>
                    <p className="text-slate-500 text-xs">The mobile application is running in a virtualized sandbox.</p>
                    <div className="mt-12 space-y-4 w-full">
                      <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                        <motion.div initial={{ width: 0 }} animate={{ width: '100%' }} transition={{ duration: 5 }} className="h-full bg-indigo-600" />
                      </div>
                      <p className="text-[10px] font-mono text-slate-400 uppercase">System_Boot_Sequence</p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="w-full max-w-2xl bg-white rounded-[32px] p-12 border border-slate-200 shadow-sm">
                  <div className="flex items-center justify-between mb-12">
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600">
                        {getTypeIcon()}
                      </div>
                      <div>
                        <h3 className="text-2xl font-display font-bold text-slate-900">System Dashboard</h3>
                        <p className="text-slate-500 text-xs font-mono uppercase tracking-widest">Active_Process: {projectType}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 px-4 py-2 bg-indigo-50 text-indigo-600 rounded-full text-[10px] font-bold border border-indigo-100">
                      <Activity size={12} />
                      HEALTHY
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-6">
                    <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100">
                      <p className="text-[10px] font-mono text-slate-500 uppercase mb-2">
                        {projectType === 'ml_model' ? 'Model_Accuracy' : projectType === 'data_science' ? 'Dataset_Volume' : 'CPU_Usage'}
                      </p>
                      <div className="flex items-end gap-2">
                        <span className="text-3xl font-display font-bold text-slate-900">
                          {projectType === 'ml_model' ? '98.4%' : projectType === 'data_science' ? '1.2GB' : '12%'}
                        </span>
                        <div className="flex-1 h-1 bg-slate-200 rounded-full mb-2">
                          <div className="w-3/4 h-full bg-indigo-600 rounded-full" />
                        </div>
                      </div>
                    </div>
                    <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100">
                      <p className="text-[10px] font-mono text-slate-500 uppercase mb-2">
                        {projectType === 'ml_model' ? 'Inference_Time' : projectType === 'data_science' ? 'Processing_Load' : 'Memory_Allocation'}
                      </p>
                      <div className="flex items-end gap-2">
                        <span className="text-3xl font-display font-bold text-slate-900">
                          {projectType === 'ml_model' ? '14ms' : projectType === 'data_science' ? 'High' : '256MB'}
                        </span>
                        <div className="flex-1 h-1 bg-slate-200 rounded-full mb-2">
                          <div className="w-1/2 h-full bg-indigo-600 rounded-full" />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="mt-8 p-8 bg-slate-50 rounded-2xl border border-slate-100">
                    <div className="flex items-center gap-3 mb-6">
                      <Code2 size={18} className="text-indigo-600" />
                      <span className="text-sm font-bold text-slate-900">Execution Output</span>
                    </div>
                    <div className="space-y-3">
                      <div className="flex justify-between text-[11px] font-mono">
                        <span className="text-slate-500">Status:</span>
                        <span className="text-indigo-600">
                          {projectType === 'ml_model' ? 'MODEL_READY' : projectType === 'data_science' ? 'ANALYSIS_COMPLETE' : 'LISTENING_ON_PORT_3000'}
                        </span>
                      </div>
                      <div className="flex justify-between text-[11px] font-mono">
                        <span className="text-slate-500">Runtime:</span>
                        <span className="text-slate-700">
                          {projectType === 'ml_model' ? 'PyTorch 2.1' : projectType === 'data_science' ? 'Python 3.11 (Pandas/NumPy)' : 'Node.js v20.x'}
                        </span>
                      </div>
                      <div className="flex justify-between text-[11px] font-mono">
                        <span className="text-slate-500">Environment:</span>
                        <span className="text-slate-700">GrowthPath_Virtual_OS</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Footer Info */}
      {!isFullscreen && (
        <div className="mt-6 flex justify-between items-center px-4">
          <p className="text-[10px] text-slate-400 font-mono uppercase tracking-widest">
            Universal_Project_Protocol_v3.0 // MULTI_LANGUAGE_SUPPORT_ACTIVE
          </p>
          <div className="flex gap-6">
             <span className="flex items-center gap-2 text-[10px] text-slate-500 font-mono uppercase tracking-widest">
               <div className="w-1.5 h-1.5 rounded-full bg-indigo-600" />
               Secure_Sandbox
             </span>
             <span className="flex items-center gap-2 text-[10px] text-slate-500 font-mono uppercase tracking-widest">
               <div className="w-1.5 h-1.5 rounded-full bg-indigo-600" />
               Realtime_Sync
             </span>
          </div>
        </div>
      )}
    </motion.div>,
    document.body
  );
};
