// src/app/harvest/page.jsx
'use client';
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Sidebar } from '../components/Sidebar';
import { Header } from '../components/Header';
import { useSupabase } from '../supabase-provider';

const API_URL = 'http://localhost:3002';

export default function HarvestPage() {
    const { user, supabase } = useSupabase();
    const [logs, setLogs] = useState([]);
    const [reports, setReports] = useState([]);
    const [selectedReportId, setSelectedReportId] = useState('');
    
    // Form state
    const [plotNumber, setPlotNumber] = useState('');
    const [quantityInTons, setQuantityInTons] = useState(''); // Changed state name for clarity
    const [isDarkMode, setIsDarkMode] = useState(false);

    const toggleDarkMode = () => setIsDarkMode(!isDarkMode);

    const fetchData = async () => {
        try {
            const [logsRes, reportsRes] = await Promise.all([
                axios.get(`${API_URL}/harvest`),
                axios.get(`${API_URL}/reports`)
            ]);
            
            setLogs(logsRes.data);
            
            const sortedReports = reportsRes.data.sort((a, b) => new Date(b.date) - new Date(a.date));
            setReports(sortedReports);
            if (sortedReports.length > 0) {
                setSelectedReportId(sortedReports[0].id);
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
        if (!selectedReportId) {
            alert("Please select a report date first.");
            return;
        }
        
        // Convert tons to kilograms before sending to backend
        const quantityInKg = parseFloat(quantityInTons) * 1000;

        const logData = {
            plotNumber,
            quantity: quantityInKg,
            reportId: selectedReportId
        };

        await axios.post(`${API_URL}/harvest`, logData);
        fetchData(); // Refresh list
        setPlotNumber('');
        setQuantityInTons(''); // Reset tons input
    };

    return (
        <div className={`flex h-screen bg-gray-50 font-sans dark:bg-gray-950 ${isDarkMode ? 'dark' : ''}`}>
            <Sidebar />
            <div className="flex-1 flex flex-col overflow-y-auto">
                <Header isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode} user={user} supabase={supabase} />
                <main className="flex-1 p-6 lg:p-8">
                    <h2 className="text-3xl font-bold tracking-tight text-gray-800 dark:text-white">Harvest Logs</h2>
                    <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-3">
                        <div className="lg:col-span-1">
                            <form onSubmit={handleSubmit} className="rounded-lg border bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900">
                                <h3 className="text-lg font-semibold text-gray-800 dark:text-white">Add New Harvest Log</h3>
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
                                        <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Plot Number</label>
                                        <input value={plotNumber} onChange={e => setPlotNumber(e.target.value)} placeholder="e.g., 7+16" className="mt-1 w-full rounded-md border border-gray-200 bg-gray-50 p-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-gray-700 dark:bg-gray-800" required />
                                    </div>
                                    <div>
                                        <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Quantity (Tons)</label>
                                        <input type="number" step="0.01" value={quantityInTons} onChange={e => setQuantityInTons(e.target.value)} placeholder="e.g., 5.5" className="mt-1 w-full rounded-md border border-gray-200 bg-gray-50 p-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-gray-700 dark:bg-gray-800" required />
                                    </div>
                                </div>
                                <button type="submit" className="mt-6 w-full rounded-lg bg-indigo-600 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700">Add Log</button>
                            </form>
                        </div>
                        <div className="rounded-lg border bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900 lg:col-span-2">
                            <h3 className="text-lg font-semibold text-gray-800 dark:text-white">All Harvest Logs</h3>
                            <div className="mt-4 overflow-x-auto">
                                <table className="w-full text-left">
                                    <thead>
                                        <tr className="border-b dark:border-gray-800">
                                            <th className="p-3 text-sm font-semibold text-gray-600 dark:text-gray-400">Plot No.</th>
                                            <th className="p-3 text-sm font-semibold text-gray-600 dark:text-gray-400">Quantity (Tons)</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {logs.map(log => (
                                            <tr key={log.id} className="border-b dark:border-gray-800">
                                                <td className="p-3 text-gray-800 dark:text-white">{log.plotNumber}</td>
                                                {/* Convert kg from database back to tons for display */}
                                                <td className="p-3 text-gray-500 dark:text-gray-400">{(Number(log.quantity) / 1000).toLocaleString()} tons</td>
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
