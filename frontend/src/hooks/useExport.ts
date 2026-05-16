import { useState } from 'react';
import { api } from '../lib/api';

export function useExportWatchlist() {
  const [loading, setLoading] = useState(false);
  
  const download = async () => {
    setLoading(true);
    try {
      const response = await api.get('/ews/export/watchlist', { responseType: 'blob' });
      const url = URL.createObjectURL(response.data);
      const a = document.createElement('a');
      a.href = url;
      a.download = `BRAC_EWS_Watchlist_${new Date().toISOString().slice(0,10)}.xlsx`;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setLoading(false);
    }
  };
  
  return { download, loading };
}

export function useExportBorrowerPDF(borrowerId: string) {
  const [loading, setLoading] = useState(false);
  
  const download = async () => {
    setLoading(true);
    try {
      const response = await api.get(`/ews/borrowers/${borrowerId}/report`, { responseType: 'blob' });
      const url = URL.createObjectURL(response.data);
      const a = document.createElement('a');
      a.href = url;
      a.download = `BRAC_Risk_Report_${borrowerId}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setLoading(false);
    }
  };
  
  return { download, loading };
}

export function useExportLimitPDF(reviewId: string | number) {
  const [loading, setLoading] = useState(false);
  
  const download = async () => {
    setLoading(true);
    try {
      const response = await api.get(`/clo/reviews/${reviewId}/report`, { responseType: 'blob' });
      const url = URL.createObjectURL(response.data);
      const a = document.createElement('a');
      a.href = url;
      a.download = `BRAC_Limit_Review_${reviewId}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setLoading(false);
    }
  };
  
  return { download, loading };
}
