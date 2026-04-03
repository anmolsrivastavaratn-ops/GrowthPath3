import { useState, useEffect, useCallback } from 'react';
import { AptitudeService } from '../services/aptitudeService';
import { AptitudeResult } from '../types';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-hot-toast';

export const useAptitude = () => {
  const { user } = useAuth();
  const [historicalResults, setHistoricalResults] = useState<AptitudeResult[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchResults = useCallback(async () => {
    if (!user) return;
    try {
      setLoading(true);
      const data = await AptitudeService.getResults(user.id);
      setHistoricalResults(data);
    } catch (error: any) {
      console.error('Fetch aptitude results error:', error);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchResults();
  }, [fetchResults]);

  const saveResult = async (result: Omit<AptitudeResult, 'id' | 'user_id' | 'created_at'>) => {
    if (!user) return;
    try {
      await AptitudeService.saveResult({
        ...result,
        user_id: user.id
      });
      fetchResults();
    } catch (error: any) {
      console.error('Save aptitude result error:', error);
      toast.error('Failed to save result');
    }
  };

  return {
    historicalResults,
    loading,
    saveResult,
    refreshResults: fetchResults
  };
};
