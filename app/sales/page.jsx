// src/app/sales/page.jsx
'use client';
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Sidebar } from '../components/Sidebar';
import { Header } from '../components/Header';
import { useSupabase } from '../supabase-provider';

const API_URL = 'http://localhost:3002';

export default function SalesPage() {
    const { user, supabase } = useSupabase();
    const [sales, setSales] = useState([]);
    const [reports, setReports] = useState([]);
    const [selectedReportId, setSelectedReportId] = useState('');
    
    // Form state
    const [buyer, setBuyer] = useState('');
    const [rate, setRate] = useState('');
    const [quantity, setQuantity] = useState('');
    const [isDarkMode, setIsDarkMode] = useState(false);

    const toggleDarkMode = () => setIsDarkMode(!isDarkMode);

    const fetchData = async () => {
        try {
            const [salesRes, reportsRes] = await Promise.all([
                axios.get(`${API_URL}/sales`),
                axios.get(`${API_URL}/reports`)
            ]);
            
            setSales(salesRes.data);
            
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
            alert("Please select a daily report first.");
            return;
        }
        
        const saleData = {
            buyer,
            rate: parseFloat(rate),
            quantity: parseFloat(quantity),
            reportId: selectedReportId
        };

        await axios.post(`${API_URL}/sales`, saleData);
        fetchData(); // Refresh list
        setBuyer('');
        setRate('');
        setQuantity('');
    };

    return (
        <div className={`flex h-screen bg-gray-50 font-sans dark:bg-gray-950 ${isDarkMode ? 'dark' : ''}`}>
            <Sidebar />
            <div className="flex-1 flex flex-col overflow-y-auto">
                <Header isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode} user={user} supabase={supabase} />
                <main className="flex-1 p-6 lg:p-8">
                    <h2 className="text-3xl font-bold tracking-tight text-gray-800 dark:text-white">Sales Management</h2>
                    <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-3">
                        {/* Form Section */}
                        <div className="lg:col-span-1">
                            <form onSubmit={handleSubmit} className="rounded-lg border bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900">
                                <h3 className="text-lg font-semibold text-gray-800 dark:text-white">Add New Sale</h3>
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
                                        <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Buyer Name</label>
                                        <input value={buyer} onChange={e => setBuyer(e.target.value)} placeholder="e.g., Ankit Traders" className="mt-1 w-full rounded-md border border-gray-200 bg-gray-50 p-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-gray-700 dark:bg-gray-800" required />
                                    </div>
                                    <div>
                                        <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Rate (₹)</label>
                                        <input type="number" value={rate} onChange={e => setRate(e.target.value)} placeholder="e.g., 3.5" className="mt-1 w-full rounded-md border border-gray-200 bg-gray-50 p-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-gray-700 dark:bg-gray-800" required />
                                    </div>
                                    <div>
                                        <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Quantity (kg)</label>
                                        <input type="number" value={quantity} onChange={e => setQuantity(e.target.value)} placeholder="e.g., 12000" className="mt-1 w-full rounded-md border border-gray-200 bg-gray-50 p-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-gray-700 dark:bg-gray-800" required />
                                    </div>
                                </div>
                                <button type="submit" className="mt-6 w-full rounded-lg bg-indigo-600 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700">Add Sale</button>
                            </form>
                        </div>

                        {/* Table Section */}
                        <div className="rounded-lg border bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900 lg:col-span-2">
                            <h3 className="text-lg font-semibold text-gray-800 dark:text-white">Sales Transactions</h3>
                            <div className="mt-4 overflow-x-auto">
                                <table className="w-full text-left">
                                    <thead>
                                        <tr className="border-b dark:border-gray-800">
                                            <th className="p-3 text-sm font-semibold text-gray-600 dark:text-gray-400">Buyer</th>
                                            <th className="p-3 text-sm font-semibold text-gray-600 dark:text-gray-400">Rate</th>
                                            <th className="p-3 text-sm font-semibold text-gray-600 dark:text-gray-400">Quantity</th>
                                            <th className="p-3 text-sm font-semibold text-gray-600 dark:text-gray-400">Amount</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {sales.map(sale => (
                                            <tr key={sale.id} className="border-b dark:border-gray-800">
                                                <td className="p-3 text-gray-800 dark:text-white">{sale.buyer}</td>
                                                <td className="p-3 text-gray-500 dark:text-gray-400">₹{Number(sale.rate).toLocaleString()}</td>
                                                <td className="p-3 text-gray-500 dark:text-gray-400">{Number(sale.quantity).toLocaleString()} kg</td>
                                                <td className="p-3 font-medium text-gray-800 dark:text-white">₹{Number(sale.amount).toLocaleString()}</td>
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
