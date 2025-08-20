// src/app/components/Header.jsx
'use client';
import Link from 'next/link';
import { LogOut, Search } from 'lucide-react';

export const Header = ({ user, supabase }) => {
    const handleLogout = async () => {
        await supabase.auth.signOut();
        window.location.href = '/'; // Redirect to login
    };

    return (
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-gray-200 bg-white/80 px-6 backdrop-blur-md dark:border-gray-800 dark:bg-gray-900/80">
            <div className="relative hidden sm:block">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                    type="text"
                    placeholder="Search..."
                    className="h-10 w-72 rounded-lg border border-gray-200 bg-gray-50 pl-10 pr-4 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                />
            </div>
            <div className="flex items-center space-x-4">
                <Link href="/profile" className="flex items-center space-x-3 rounded-full p-1 hover:bg-gray-100 dark:hover:bg-gray-800">
                     <div className="h-10 w-10 rounded-full bg-indigo-500 text-white flex items-center justify-center font-bold">
                        {user?.email?.[0].toUpperCase()}
                    </div>
                    <div className="hidden sm:block">
                        <p className="text-sm font-semibold text-gray-800 dark:text-white">{user?.email}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">Farm Manager</p>
                    </div>
                </Link>
                 <button onClick={handleLogout} className="flex h-10 w-10 items-center justify-center rounded-full text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800" title="Log Out">
                    <LogOut size={20} />
                </button>
            </div>
        </header>
    );
};
