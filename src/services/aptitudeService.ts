import { supabase } from '../lib/supabase';
import { AptitudeResult } from '../types';

export class AptitudeService {
  static async getResults(userId: string): Promise<AptitudeResult[]> {
    const { data, error } = await supabase
      .from('aptitude_results')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(10);

    if (error) throw error;
    return data || [];
  }

  static async saveResult(result: Omit<AptitudeResult, 'id' | 'created_at'>): Promise<AptitudeResult> {
    const { data, error } = await supabase
      .from('aptitude_results')
      .insert(result)
      .select()
      .single();

    if (error) throw error;
    return data;
  }
}
