import { useQuery } from '@tanstack/react-query';
import { api } from '../lib/api';

export const useDashboardSummary = () => {
  return useQuery({
    queryKey: ['dashboard', 'summary'],
    queryFn: async () => {
      const { data } = await api.get('/dashboard/summary');
      return data;
    },
    staleTime: 60000,
  });
};

export const useTopRiskBorrowers = () => {
  return useQuery({
    queryKey: ['dashboard', 'top-risk-borrowers'],
    queryFn: async () => {
      const { data: redData } = await api.get('/ews/borrowers', { params: { zone: 'RED', limit: 5, page: 1 } });
      let borrowers = redData.borrowers || [];
      
      if (borrowers.length < 5) {
        const { data: amberData } = await api.get('/ews/borrowers', { params: { zone: 'AMBER', limit: 5 - borrowers.length, page: 1 } });
        borrowers = [...borrowers, ...(amberData.borrowers || [])];
      }
      
      return borrowers.slice(0, 5);
    },
    staleTime: 60000,
  });
};
