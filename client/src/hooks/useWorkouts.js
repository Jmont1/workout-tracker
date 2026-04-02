import { useState, useEffect } from 'react';
import { getWorkouts } from '../api/workouts';

export function useWorkouts(limit = 20) {
  const [workouts, setWorkouts] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [offset, setOffset] = useState(0);

  const fetchWorkouts = async (newOffset = 0) => {
    setLoading(true);
    try {
      const res = await getWorkouts({ limit, offset: newOffset });
      if (newOffset === 0) {
        setWorkouts(res.data.workouts);
      } else {
        setWorkouts((prev) => [...prev, ...res.data.workouts]);
      }
      setTotal(res.data.total);
      setOffset(newOffset);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load workouts');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWorkouts(0);
  }, []);

  const loadMore = () => fetchWorkouts(offset + limit);
  const refresh = () => fetchWorkouts(0);

  return { workouts, total, loading, error, loadMore, refresh, hasMore: workouts.length < total };
}
