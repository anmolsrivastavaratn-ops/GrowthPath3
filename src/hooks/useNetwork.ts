import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-hot-toast';

export const useNetwork = (targetUserId?: string) => {
  const { user } = useAuth();
  const [isFollowing, setIsFollowing] = useState(false);
  const [stats, setStats] = useState({ followers: 0, following: 0 });
  const [loading, setLoading] = useState(true);

  const fetchNetworkStats = useCallback(async () => {
    if (!targetUserId) return;

    try {
      setLoading(true);
      const [followers, following] = await Promise.all([
        supabase.from('network').select('id', { count: 'exact', head: true }).eq('following_id', targetUserId),
        supabase.from('network').select('id', { count: 'exact', head: true }).eq('follower_id', targetUserId)
      ]);

      setStats({
        followers: followers.count || 0,
        following: following.count || 0
      });

      if (user && user.id !== targetUserId) {
        const { data } = await supabase
          .from('network')
          .select('id')
          .eq('follower_id', user.id)
          .eq('following_id', targetUserId)
          .maybeSingle();
        setIsFollowing(!!data);
      }
    } catch (err) {
      console.error('Error fetching network stats:', err);
    } finally {
      setLoading(false);
    }
  }, [targetUserId, user]);

  useEffect(() => {
    fetchNetworkStats();
  }, [fetchNetworkStats]);

  const toggleFollow = async () => {
    if (!user) {
      toast.error('Please login to follow');
      return;
    }
    if (!targetUserId) return;

    try {
      if (isFollowing) {
        await supabase.from('network').delete().eq('follower_id', user.id).eq('following_id', targetUserId);
        setIsFollowing(false);
        setStats(prev => ({ ...prev, followers: prev.followers - 1 }));
        toast.success('Unfollowed');
      } else {
        await supabase.from('network').insert({ follower_id: user.id, following_id: targetUserId });
        setIsFollowing(true);
        setStats(prev => ({ ...prev, followers: prev.followers + 1 }));
        toast.success('Following');
      }
    } catch (err) {
      toast.error('Failed to update follow status');
    }
  };

  return { isFollowing, stats, loading, toggleFollow, refresh: fetchNetworkStats };
};
