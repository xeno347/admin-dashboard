// src/app/staff/page.jsx
'use client';
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Sidebar } from '../components/Sidebar';
import { Header } from '../components/Header';
import { useSupabase } from '../supabase-provider'; // We will create this hook

const API_URL = 'http://localhost:3002';

export default function StaffPage() {
    const { user, supabase } = useSupabase(); // Use the hook to get user session
    const [staff, setStaff] = useState([]);
    const [name, setName] = useState('');
    const [role, setRole] = useState('');
    const [wages, setWages] = useState('');
    const [isDarkMode, setIsDarkMode] = useState(false);

    const toggleDarkMode = () => setIsDarkMode(!isDarkMode);

    const fetchStaff = async () => {
        try {
            const { data } = await axios.get(`${API_URL}/staff`);
            setStaff(data);
        } catch (error) {
            console.error("Failed to fetch staff", error);
        }
    };

    useEffect(() => {
        fetchStaff();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await axios.post(`${API_URL}/staff`, { name, role, wages: parseFloat(wages) });
            fetchStaff(); // Refresh list
            setName('');
            setRole('');
            setWages('');
        } catch (error) {
            console.error("Failed to add staff member", error);
            alert("Failed to add staff member.");
        }
    };

    return (
        <div className={`flex h-screen bg-gray-50 font-sans dark:bg-gray-950 ${isDarkMode ? 'dark' : ''}`}>
            <Sidebar />
            <div className="flex-1 flex flex-col overflow-y-auto">
                <Header isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode} user={user} supabase={supabase} />
                <main className="flex-1 p-6 lg:p-8">
                    <h2 className="text-3xl font-bold tracking-tight text-gray-800 dark:text-white">Staff Management</h2>
                    <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-3">
                        {/* Form Section */}
                        <div className="lg:col-span-1">
                            <form onSubmit={handleSubmit} className="rounded-lg border bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900">
                                <h3 className="text-lg font-semibold text-gray-800 dark:text-white">Add New Staff</h3>
                                <div className="mt-4 space-y-4">
                                    <div>
                                        <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Name</label>
                                        <input value={name} onChange={e => setName(e.target.value)} placeholder="e.g., Ramesh Kumar" className="mt-1 w-full rounded-md border border-gray-200 bg-gray-50 p-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-gray-700 dark:bg-gray-800" required />
                                    </div>
                                    <div>
                                        <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Role</label>
                                        <input value={role} onChange={e => setRole(e.target.value)} placeholder="e.g., Driver" className="mt-1 w-full rounded-md border border-gray-200 bg-gray-50 p-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-gray-700 dark:bg-gray-800" />
                                    </div>
                                    <div>
                                        <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Wages (per day)</label>
                                        <input type="number" value={wages} onChange={e => setWages(e.target.value)} placeholder="e.g., 450" className="mt-1 w-full rounded-md border border-gray-200 bg-gray-50 p-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-gray-700 dark:bg-gray-800" />
                                    </div>
                                </div>
                                <button type="submit" className="mt-6 w-full rounded-lg bg-indigo-600 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700">Add Staff Member</button>
                            </form>
                        </div>

                        {/* Table Section */}
                        <div className="rounded-lg border bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900 lg:col-span-2">
                            <h3 className="text-lg font-semibold text-gray-800 dark:text-white">Current Staff</h3>
                            <div className="mt-4 overflow-x-auto">
                                <table className="w-full text-left">
                                    <thead>
                                        <tr className="border-b dark:border-gray-800">
                                            <th className="p-3 text-sm font-semibold text-gray-600 dark:text-gray-400">Name</th>
                                            <th className="p-3 text-sm font-semibold text-gray-600 dark:text-gray-400">Role</th>
                                            <th className="p-3 text-sm font-semibold text-gray-600 dark:text-gray-400">Wages</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {staff.map(member => (
                                            <tr key={member.id} className="border-b dark:border-gray-800">
                                                <td className="p-3 text-gray-800 dark:text-white">{member.name}</td>
                                                <td className="p-3 text-gray-500 dark:text-gray-400">{member.role}</td>
                                                <td className="p-3 text-gray-500 dark:text-gray-400">₹{Number(member.wages).toLocaleString()}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </main>
            </div>
        </div>
    );
}
