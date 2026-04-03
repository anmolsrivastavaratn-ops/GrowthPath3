import { useState, useEffect, useCallback } from 'react';
import { SkillService } from '../services/skillService';
import { Skill } from '../types';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-hot-toast';

export const useSkills = (userId?: string) => {
  const { user } = useAuth();
  const [skills, setSkills] = useState<Skill[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const targetUserId = userId || user?.id;

  const fetchSkills = useCallback(async () => {
    if (!targetUserId) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const data = await SkillService.getSkills(targetUserId);
      setSkills(data);
    } catch (err: any) {
      setError(err);
      toast.error('Failed to load skills');
    } finally {
      setLoading(false);
    }
  }, [targetUserId]);

  useEffect(() => {
    fetchSkills();
  }, [fetchSkills]);

  const addSkill = async (skill: Omit<Skill, 'id' | 'created_at'>) => {
    try {
      const created = await SkillService.createSkill(skill);
      setSkills(prev => [created, ...prev]);
      toast.success('Skill added');
      return created;
    } catch (err: any) {
      toast.error('Failed to add skill');
      throw err;
    }
  };

  const removeSkill = async (skillId: string) => {
    try {
      await SkillService.deleteSkill(skillId);
      setSkills(prev => prev.filter(s => s.id !== skillId));
      toast.success('Skill removed');
    } catch (err: any) {
      toast.error('Failed to remove skill');
      throw err;
    }
  };

  return { skills, loading, error, addSkill, removeSkill, refresh: fetchSkills };
};
