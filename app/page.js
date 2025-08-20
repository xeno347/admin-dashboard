'use client';
import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSupabase } from './supabase-provider';
import { LoginScreen } from './components/LoginScreen';
import Dashboard from './dashboard/page';

export default function Home() {
    const { user } = useSupabase();
    const router = useRouter();

    useEffect(() => {
        if (user) {
            router.push('/dashboard');
        }
    }, [user, router]);

    if (!user) {
        return <LoginScreen />;
    }

    return <Dashboard user={user} />;
}
