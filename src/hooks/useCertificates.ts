import { useState, useEffect, useCallback } from 'react';
import { CertificateService } from '../services/certificateService';
import { Certificate } from '../types';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-hot-toast';

export const useCertificates = (userId?: string) => {
  const { user } = useAuth();
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const targetUserId = userId || user?.id;

  const fetchCertificates = useCallback(async () => {
    if (!targetUserId) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const data = await CertificateService.getCertificates(targetUserId);
      setCertificates(data);
    } catch (err: any) {
      setError(err);
      toast.error('Failed to load certificates');
    } finally {
      setLoading(false);
    }
  }, [targetUserId]);

  useEffect(() => {
    fetchCertificates();
  }, [fetchCertificates]);

  const addCertificate = async (certificate: Omit<Certificate, 'id' | 'created_at'>) => {
    try {
      const created = await CertificateService.createCertificate(certificate);
      setCertificates(prev => [created, ...prev]);
      toast.success('Certificate added');
      return created;
    } catch (err: any) {
      toast.error('Failed to add certificate');
      throw err;
    }
  };

  const removeCertificate = async (certificateId: string) => {
    try {
      await CertificateService.deleteCertificate(certificateId);
      setCertificates(prev => prev.filter(c => c.id !== certificateId));
      toast.success('Certificate removed');
    } catch (err: any) {
      toast.error('Failed to remove certificate');
      throw err;
    }
  };

  return { certificates, loading, error, addCertificate, removeCertificate, refresh: fetchCertificates };
};
