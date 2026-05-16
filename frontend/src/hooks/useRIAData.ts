import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';
import { RIAQuery, DocumentItem, RIAResponse } from '../types/ria';

export const useRIAHistory = () => {
  return useQuery({
    queryKey: ['ria', 'history'],
    queryFn: async (): Promise<RIAQuery[]> => {
      const { data } = await api.get('/ria/history');
      return data;
    },
  });
};

export const useRIADocuments = () => {
  return useQuery({
    queryKey: ['ria', 'documents'],
    queryFn: async (): Promise<DocumentItem[]> => {
      const { data } = await api.get('/ria/documents');
      return data;
    },
  });
};

function normalizeConfidence(raw: unknown): number {
  if (typeof raw !== 'number' || Number.isNaN(raw)) return 0;
  return raw > 1 ? raw / 100 : raw;
}

export interface QAPair {
  id:       number
  language: 'English' | 'Bangla'
  type:     'factual' | 'situational'
  question: string
  answer:   string
}

export function useQABank() {
  return useQuery<QAPair[]>({
    queryKey: ['ria', 'qa-bank'],
    queryFn:  () => api.get('/ria/qa-bank').then(r => r.data),
    staleTime: Infinity,
    gcTime:    Infinity,
    retry: 2,
  })
}

export const useRIAMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (query: string): Promise<RIAResponse> => {
      const { data } = await api.post<{
        answer: string;
        citation_source?: string;
        citation_ref?: string;
        confidence?: number;
      }>('/ria/query', { query });

      const c = normalizeConfidence(data.confidence);
      const source = String(data.citation_source ?? '').trim();
      const ref = String(data.citation_ref ?? '').trim();
      const useCitation =
        c >= 0.2 &&
        source !== '' &&
        source !== 'N/A' &&
        ref !== '' &&
        ref !== 'N/A';

      return {
        answer: data.answer,
        citation: useCitation ? { source, ref, confidence: c } : undefined,
        confidenceNorm: c,
      };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ria', 'history'] });
    },
  });
};
