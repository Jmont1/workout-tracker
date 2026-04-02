import { useState, useEffect } from 'react';
import { getExercises } from '../api/exercises';

export function useExercises(params = {}) {
  const [exercises, setExercises] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetch = async (overrides = {}) => {
    setLoading(true);
    try {
      const res = await getExercises({ ...params, ...overrides });
      setExercises(res.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load exercises');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetch();
  }, []);

  return { exercises, loading, error, refetch: fetch };
}
