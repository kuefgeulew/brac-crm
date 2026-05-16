import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

import { api } from '../lib/api';



export interface CLOReviewListParams {

  type?: string;

  status?: string;

  page?: number;

  limit?: number;

}



export const useLimitReviews = (filters: CLOReviewListParams) => {

  return useQuery({

    queryKey: ['clo', 'reviews', filters],

    queryFn: async () => {

      const { data } = await api.get('/clo/reviews', { params: filters });

      return data;

    },

  });

};



export const useLimitReviewDetail = (id: string) => {

  return useQuery({

    queryKey: ['clo', 'reviews', id],

    queryFn: async () => {

      const { data } = await api.get(`/clo/reviews/${id}`);

      return data;

    },

    enabled: !!id,

  });

};



export const useApproveMutation = () => {

  const queryClient = useQueryClient();

  return useMutation({

    mutationFn: async ({ id, reviewed_by }: { id: string; reviewed_by?: string }) => {

      const { data } = await api.post(`/clo/reviews/${id}/approve`, { reviewed_by });

      return data;

    },

    onSuccess: (_data, vars) => {

      queryClient.invalidateQueries({ queryKey: ['clo', 'reviews'] });

      queryClient.invalidateQueries({ queryKey: ['clo', 'reviews', vars.id] });

    },

  });

};



export const useRejectMutation = () => {

  const queryClient = useQueryClient();

  return useMutation({

    mutationFn: async ({ id, reason, reviewed_by }: { id: string; reason: string; reviewed_by?: string }) => {

      const { data } = await api.post(`/clo/reviews/${id}/reject`, { reason, reviewed_by });

      return data;

    },

    onSuccess: (_data, vars) => {

      queryClient.invalidateQueries({ queryKey: ['clo', 'reviews'] });

      queryClient.invalidateQueries({ queryKey: ['clo', 'reviews', vars.id] });

    },

  });

};

