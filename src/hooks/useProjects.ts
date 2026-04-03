import { useState, useEffect, useCallback } from 'react';
import { ProjectService } from '../services/projectService';
import { Project } from '../types';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-hot-toast';

export const useProjects = (userId?: string) => {
  const { user } = useAuth();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const targetUserId = userId || user?.id;

  const fetchProjects = useCallback(async () => {
    if (!targetUserId) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const data = await ProjectService.getProjects(targetUserId);
      setProjects(data);
    } catch (err: any) {
      setError(err);
      toast.error('Failed to load projects');
    } finally {
      setLoading(false);
    }
  }, [targetUserId]);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  const createProject = async (project: Omit<Project, 'id' | 'created_at'>) => {
    try {
      const created = await ProjectService.createProject(project);
      setProjects(prev => [created, ...prev]);
      toast.success('Project created successfully');
      return created;
    } catch (err: any) {
      toast.error('Failed to create project');
      throw err;
    }
  };

  const updateProject = async (projectId: string, updates: Partial<Project>) => {
    try {
      const updated = await ProjectService.updateProject(projectId, updates);
      setProjects(prev => prev.map(p => p.id === projectId ? updated : p));
      toast.success('Project updated successfully');
      return updated;
    } catch (err: any) {
      toast.error('Failed to update project');
      throw err;
    }
  };

  const deleteProject = async (projectId: string) => {
    try {
      await ProjectService.deleteProject(projectId);
      setProjects(prev => prev.filter(p => p.id !== projectId));
      toast.success('Project deleted successfully');
    } catch (err: any) {
      toast.error('Failed to delete project');
      throw err;
    }
  };

  return { projects, loading, error, createProject, updateProject, deleteProject, refresh: fetchProjects };
};
