// src/app/daily-entry/page.jsx
'use client';
import React, { useState } from 'react';
import axios from 'axios';
import { Sidebar } from '../components/Sidebar';
import { Header } from '../components/Header';
import { useSupabase } from '../supabase-provider';

const API_URL = 'http://localhost:3002';

export default function DailyEntryPage() {
    const { user, supabase } = useSupabase();
    const [formData, setFormData] = useState({ date: '', harvestingExpense: 0 });
    const [message, setMessage] = useState('');
    const [isDarkMode, setIsDarkMode] = useState(false);

    const toggleDarkMode = () => setIsDarkMode(!isDarkMode);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: parseFloat(value) || 0 }));
    };
    
    const handleDateChange = (e) => {
         setFormData(prev => ({...prev, date: e.target.value}));
    }

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage('');

        const initialProfit = 0 - formData.harvestingExpense;

        const finalData = {
            date: formData.date,
            harvestingExpense: formData.harvestingExpense,
            totalProduction: 0, // Automated
            totalSales: 0,      // Automated
            staffExpense: 0,    // Automated
            otherExpenses: 0,   // Automated
            dieselExpense: 0,   // Automated
            profit: initialProfit
        };

        try {
            await axios.post(`${API_URL}/reports`, finalData);
            setMessage('Report created successfully! You can now add details for this date on the other pages.');
            setFormData({ date: '', harvestingExpense: 0 });
        } catch (error) {
            setMessage('Failed to create report. A report for this date may already exist.');
            console.error(error);
        }
    };

    return (
        <div className={`flex h-screen bg-gray-50 font-sans dark:bg-gray-950 ${isDarkMode ? 'dark' : ''}`}>
            <Sidebar />
            <div className="flex-1 flex flex-col overflow-y-auto">
                <Header isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode} user={user} supabase={supabase} />
                <main className="flex-1 p-6 lg:p-8">
                    <h2 className="text-3xl font-bold tracking-tight text-gray-800 dark:text-white">Create New Daily Report</h2>
                    <form onSubmit={handleSubmit} className="mt-6 rounded-lg border bg-white p-8 shadow-sm dark:border-gray-800 dark:bg-gray-900 max-w-2xl mx-auto">
                        <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">Create a report for a specific day. All other totals (sales, production, expenses) will be calculated automatically as you add records on their respective pages.</p>
                        <div className="space-y-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Report Date</label>
                                <input type="date" name="date" value={formData.date} onChange={handleDateChange} className="w-full rounded-md border border-gray-200 bg-gray-50 p-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-gray-700 dark:bg-gray-800" required />
                            </div>
                             <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Manual Harvesting Expense (₹)</label>
                                <input name="harvestingExpense" type="number" placeholder="e.g., 3200" value={formData.harvestingExpense} onChange={handleChange} className="w-full rounded-md border border-gray-200 bg-gray-50 p-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-gray-700 dark:bg-gray-800" />
                                <p className="text-xs text-gray-400 mt-1">Enter any harvesting costs not related to staff wages. This is optional.</p>
                            </div>
                        </div>
                        <button type="submit" className="mt-8 w-full rounded-lg bg-indigo-600 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700">Create Report</button>
                        {message && <p className="mt-4 text-center text-sm text-green-600 dark:text-green-400">{message}</p>}
                    </form>
                </main>
            </div>
        </div>
    );
}
