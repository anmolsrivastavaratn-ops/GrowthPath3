import { supabase } from '../lib/supabase';
import { Certificate } from '../types';

export class CertificateService {
  static async getCertificates(userId: string): Promise<Certificate[]> {
    const { data, error } = await supabase
      .from('certificates')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  }

  static async createCertificate(certificate: Omit<Certificate, 'id' | 'created_at'>): Promise<Certificate> {
    const { data, error } = await supabase
      .from('certificates')
      .insert(certificate)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  static async deleteCertificate(certificateId: string): Promise<void> {
    const { error } = await supabase
      .from('certificates')
      .delete()
      .eq('id', certificateId);

    if (error) throw error;
  }
}
