import { useRouter } from 'expo-router';
import { useEffect } from 'react';
import { useAuth } from './auth/AuthContext';

export default function RootIndex() {
  const router = useRouter();
  const { user } = useAuth();

  useEffect(() => {
    // Delay briefly to avoid navigating before router mounts
    const t = setTimeout(() => {
      try {
        if (user) router.replace('/vendedor' as any);
        else router.replace('/login' as any);
      } catch (e) {
        // ignore
      }
    }, 50);
    return () => clearTimeout(t);
  }, [user]);

  return null;
}
