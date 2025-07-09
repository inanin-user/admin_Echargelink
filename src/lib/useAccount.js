"use client"
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import useSWR from 'swr';

const fetcher = (url) => fetch(url).then((r) => r.json());

export default function useAccount() {
  const router = useRouter();
  const { data: user, error, mutate } = useSWR('/api/account', fetcher, {
    revalidateOnFocus: false,
    revalidateOnReconnect: false,
  });

  useEffect(() => {
    if (user && !user.loggedIn) {
      router.replace('/login');
    }
  }, [user, router]);

  return {
    user,
    isLoading: !error && !user,
    isError: error,
    mutate
  };
}