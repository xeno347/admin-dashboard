// src/app/profile/page.jsx
'use client';
import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { Sidebar } from '../components/Sidebar';
import { Header } from '../components/Header';
import { useSupabase } from '../supabase-provider';

const API_URL = 'http://localhost:3002';

export default function ProfilePage() {
    const { user, supabase } = useSupabase();
    const [profile, setProfile] = useState(null);
    const [fullName, setFullName] = useState('');
    const [phone, setPhone] = useState('');
    const [message, setMessage] = useState('');
    const [isDarkMode, setIsDarkMode] = useState(false);

    const toggleDarkMode = () => setIsDarkMode(!isDarkMode);

    // FIX: This function now uses the 'find-or-create' endpoint
    const fetchOrCreateProfile = useCallback(async () => {
        if (!user) return;
        try {
            // Use POST to find the profile or create it if it doesn't exist.
            const { data } = await axios.post(`${API_URL}/profiles/find-or-create`, {
                userId: user.id,
                userEmail: user.email,
            });
            setProfile(data);
            setFullName(data.fullName || '');
            setPhone(data.phone || '');
        } catch (error) {
            console.error("Failed to fetch or create profile", error);
            // Optionally, set an error state here to show a message to the user
        }
    }, [user]);

    useEffect(() => {
        fetchOrCreateProfile();
    }, [fetchOrCreateProfile]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage('');
        try {
            await axios.patch(`${API_URL}/profiles/${user.id}`, { fullName, phone });
            setMessage('Profile updated successfully!');
        } catch (error) {
            setMessage('Failed to update profile.');
            console.error("Error updating profile:", error);
        }
    };

    if (!profile) {
        return (
             <div className="flex h-screen items-center justify-center bg-gray-50 dark:bg-gray-950">
                <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-indigo-500"></div>
            </div>
        );
    }

    return (
        <div className={`flex h-screen bg-gray-50 font-sans dark:bg-gray-950 ${isDarkMode ? 'dark' : ''}`}>
            <Sidebar />
            <div className="flex-1 flex flex-col overflow-y-auto">
                <Header isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode} user={user} supabase={supabase} />
                <main className="flex-1 p-6 lg:p-8">
                    <h2 className="text-3xl font-bold tracking-tight text-gray-800 dark:text-white">User Profile</h2>
                    <form onSubmit={handleSubmit} className="mt-6 rounded-lg border bg-white p-8 shadow-sm dark:border-gray-800 dark:bg-gray-900 max-w-2xl">
                        <div className="space-y-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Email Address</label>
                                <input type="email" value={user.email} disabled className="mt-1 w-full rounded-md border border-gray-200 bg-gray-100 p-2 text-gray-500 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Role</label>
                                <input type="text" value={profile.role} disabled className="mt-1 w-full rounded-md border border-gray-200 bg-gray-100 p-2 text-gray-500 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Full Name</label>
                                <input value={fullName} onChange={e => setFullName(e.target.value)} placeholder="Your full name" className="mt-1 w-full rounded-md border border-gray-200 bg-gray-50 p-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-gray-700 dark:bg-gray-800" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Phone Number</label>
                                <input value={phone} onChange={e => setPhone(e.target.value)} placeholder="Your phone number" className="mt-1 w-full rounded-md border border-gray-200 bg-gray-50 p-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-gray-700 dark:bg-gray-800" />
                            </div>
                        </div>
                        <button type="submit" className="mt-8 w-full rounded-lg bg-indigo-600 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700">Save Changes</button>
                        {message && <p className="mt-4 text-center text-sm text-green-600 dark:text-green-400">{message}</p>}
                    </form>
                </main>
            </div>
        </div>
    );
}
