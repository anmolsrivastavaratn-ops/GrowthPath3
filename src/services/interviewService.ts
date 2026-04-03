import { supabase } from '../lib/supabase';

export class InterviewService {
  static async getInterviews(userId: string) {
    const { data, error } = await supabase
      .from('interviews')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  }

  static async saveInterview(userId: string, title: string, score: number, feedback: string, transcript: any) {
    const { data, error } = await supabase
      .from('interviews')
      .insert({
        user_id: userId,
        title,
        score,
        feedback,
        transcript
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  }
}
