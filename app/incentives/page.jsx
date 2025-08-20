// src/app/incentives/page.jsx
'use client';
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Sidebar } from '../components/Sidebar';
import { Header } from '../components/Header';
import { useSupabase } from '../supabase-provider';

const API_URL = 'http://localhost:3002';

export default function IncentivesPage() {
    const { user, supabase } = useSupabase();
    const [incentives, setIncentives] = useState([]);
    const [reports, setReports] = useState([]);
    const [staff, setStaff] = useState([]);
    
    // Form state
    const [selectedReportId, setSelectedReportId] = useState('');
    const [selectedStaffId, setSelectedStaffId] = useState('');
    const [amount, setAmount] = useState('');
    const [description, setDescription] = useState('');
    const [isDarkMode, setIsDarkMode] = useState(false);

    const toggleDarkMode = () => setIsDarkMode(!isDarkMode);

    const fetchData = async () => {
        try {
            const [incentivesRes, reportsRes, staffRes] = await Promise.all([
                axios.get(`${API_URL}/incentives`),
                axios.get(`${API_URL}/reports`),
                axios.get(`${API_URL}/staff`)
            ]);
            
            setIncentives(incentivesRes.data);
            
            const sortedReports = reportsRes.data.sort((a, b) => new Date(b.date) - new Date(a.date));
            setReports(sortedReports);
            if (sortedReports.length > 0) {
                setSelectedReportId(sortedReports[0].id);
            }

            setStaff(staffRes.data);
            if (staffRes.data.length > 0) {
                setSelectedStaffId(staffRes.data[0].id);
            }

        } catch (error) {
            console.error("Failed to fetch data", error);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!selectedReportId || !selectedStaffId) {
            alert("Please select a report and a staff member.");
            return;
        }
        
        const incentiveData = {
            amount: parseFloat(amount),
            description,
            staffId: selectedStaffId,
            reportId: selectedReportId
        };

        await axios.post(`${API_URL}/incentives`, incentiveData);
        fetchData(); // Refresh all data
        setAmount('');
        setDescription('');
    };

    return (
        <div className={`flex h-screen bg-gray-50 font-sans dark:bg-gray-950 ${isDarkMode ? 'dark' : ''}`}>
            <Sidebar />
            <div className="flex-1 flex flex-col overflow-y-auto">
                <Header isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode} user={user} supabase={supabase} />
                <main className="flex-1 p-6 lg:p-8">
                    <h2 className="text-3xl font-bold tracking-tight text-gray-800 dark:text-white">Staff Incentives</h2>
                    <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-3">
                        <div className="lg:col-span-1">
                            <form onSubmit={handleSubmit} className="rounded-lg border bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900">
                                <h3 className="text-lg font-semibold text-gray-800 dark:text-white">Add New Incentive</h3>
                                <div className="mt-4 space-y-4">
                                    <div>
                                        <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Report Date</label>
                                        <select value={selectedReportId} onChange={e => setSelectedReportId(e.target.value)} className="mt-1 w-full rounded-md border border-gray-200 bg-gray-50 p-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-gray-700 dark:bg-gray-800" required>
                                            <option value="">Select a Date</option>
                                            {reports.map(report => (
                                                <option key={report.id} value={report.id}>
                                                    {new Date(report.date).toLocaleDateString()}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Staff Member</label>
                                        <select value={selectedStaffId} onChange={e => setSelectedStaffId(e.target.value)} className="mt-1 w-full rounded-md border border-gray-200 bg-gray-50 p-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-gray-700 dark:bg-gray-800" required>
                                            <option value="">Select Staff</option>
                                            {staff.map(member => (
                                                <option key={member.id} value={member.id}>
                                                    {member.name}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Amount (₹)</label>
                                        <input type="number" value={amount} onChange={e => setAmount(e.target.value)} placeholder="e.g., 150" className="mt-1 w-full rounded-md border border-gray-200 bg-gray-50 p-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-gray-700 dark:bg-gray-800" required />
                                    </div>
                                    <div>
                                        <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Description</label>
                                        <input value={description} onChange={e => setDescription(e.target.value)} placeholder="(Optional)" className="mt-1 w-full rounded-md border border-gray-200 bg-gray-50 p-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-gray-700 dark:bg-gray-800" />
                                    </div>
                                </div>
                                <button type="submit" className="mt-6 w-full rounded-lg bg-indigo-600 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700">Add Incentive</button>
                            </form>
                        </div>
                        <div className="rounded-lg border bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900 lg:col-span-2">
                            <h3 className="text-lg font-semibold text-gray-800 dark:text-white">All Incentives</h3>
                            <div className="mt-4 overflow-x-auto">
                                <table className="w-full text-left">
                                    <thead>
                                        <tr className="border-b dark:border-gray-800">
                                            <th className="p-3 text-sm font-semibold text-gray-600 dark:text-gray-400">Staff</th>
                                            <th className="p-3 text-sm font-semibold text-gray-600 dark:text-gray-400">Description</th>
                                            <th className="p-3 text-sm font-semibold text-gray-600 dark:text-gray-400">Amount</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {incentives.map(inc => (
                                            <tr key={inc.id} className="border-b dark:border-gray-800">
                                                <td className="p-3 text-gray-800 dark:text-white">{inc.staff?.name || 'N/A'}</td>
                                                <td className="p-3 text-gray-500 dark:text-gray-400">{inc.description}</td>
                                                <td className="p-3 font-medium text-gray-800 dark:text-white">₹{Number(inc.amount).toLocaleString()}</td>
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
