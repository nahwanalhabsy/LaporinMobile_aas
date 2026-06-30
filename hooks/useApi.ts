// hooks/useApi.ts
import { useState, useCallback } from 'react';
import api from '../services/api';

interface UseApiOptions {
  onSuccess?: (data: any) => void;
  onError?: (error: any) => void;
}

export function useApi(options?: UseApiOptions) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<any>(null);

  const request = useCallback(async (
    method: 'get' | 'post' | 'put' | 'delete' | 'patch',
    url: string,
    body?: any,
    config?: any
  ) => {
    setLoading(true);
    setError(null);
    
    try {
      let response;
      switch (method) {
        case 'get':
          response = await api.get(url, config);
          break;
        case 'post':
          response = await api.post(url, body, config);
          break;
        case 'put':
          response = await api.put(url, body, config);
          break;
        case 'delete':
          response = await api.delete(url, config);
          break;
        case 'patch':
          response = await api.patch(url, body, config);
          break;
      }
      
      setData(response.data);
      options?.onSuccess?.(response.data);
      return response.data;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || err.message || 'Terjadi kesalahan';
      setError(errorMessage);
      options?.onError?.(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [options]);

  const get = useCallback((url: string, config?: any) => request('get', url, undefined, config), [request]);
  const post = useCallback((url: string, body?: any, config?: any) => request('post', url, body, config), [request]);
  const put = useCallback((url: string, body?: any, config?: any) => request('put', url, body, config), [request]);
  const del = useCallback((url: string, config?: any) => request('delete', url, undefined, config), [request]);
  const patch = useCallback((url: string, body?: any, config?: any) => request('patch', url, body, config), [request]);

  return {
    loading,
    error,
    data,
    get,
    post,
    put,
    delete: del,
    patch,
    request,
  };
}