    // src/app/supabase-provider.js
    'use client';
    import { createContext, useContext, useState, useEffect } from 'react';
    import { createClient } from '@supabase/supabase-js';

    const SupabaseContext = createContext(undefined);

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    const supabase = createClient(supabaseUrl, supabaseAnonKey);

    export const SupabaseProvider = ({ children }) => {
        const [session, setSession] = useState(null);

        useEffect(() => {
            supabase.auth.getSession().then(({ data: { session } }) => {
                setSession(session);
            });

            const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
                setSession(session);
            });

            return () => subscription.unsubscribe();
        }, []);

        return (
            <SupabaseContext.Provider value={{ supabase, user: session?.user }}>
                {children}
            </SupabaseContext.Provider>
        );
    };

    export const useSupabase = () => {
        const context = useContext(SupabaseContext);
        if (context === undefined) {
            throw new Error('useSupabase must be used within a SupabaseProvider');
        }
        return context;
    };
    