import { useState, useEffect, useCallback } from 'react';
import { ProfileService } from '../services/profileService';
import { Profile } from '../types';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-hot-toast';

export const useProfile = (userId?: string) => {
  const { user } = useAuth();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const targetUserId = userId || user?.id;

  const fetchProfile = useCallback(async () => {
    if (!targetUserId) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const data = await ProfileService.getProfile(targetUserId);
      setProfile(data);
    } catch (err: any) {
      setError(err);
      toast.error('Failed to load profile');
    } finally {
      setLoading(false);
    }
  }, [targetUserId]);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  const updateProfile = async (updates: Partial<Profile>) => {
    if (!targetUserId) return;

    try {
      const updated = await ProfileService.updateProfile(targetUserId, updates);
      setProfile(updated);
      toast.success('Profile updated successfully');
      return updated;
    } catch (err: any) {
      toast.error('Failed to update profile');
      throw err;
    }
  };

  return { profile, loading, error, updateProfile, refresh: fetchProfile };
};
