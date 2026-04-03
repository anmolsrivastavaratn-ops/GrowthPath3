import { supabase } from '../lib/supabase';

export class ActivityService {
  static async logActivity(userId: string, activityType: string, description: string, metadata: any = {}) {
    const { data, error } = await supabase
      .from('activity_logs')
      .insert({
        user_id: userId,
        activity_type: activityType,
        description,
        metadata
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  static async getActivities(userId: string, limit: number = 20) {
    const { data, error } = await supabase
      .from('activity_logs')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) throw error;
    return data || [];
  }
}
