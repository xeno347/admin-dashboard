// src/app/attendance/page.jsx
'use client';
import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { Sidebar } from '../components/Sidebar';
import { Header } from '../components/Header';
import { useSupabase } from '../supabase-provider';

const API_URL = 'http://localhost:3002';

export default function AttendancePage() {
    const { user, supabase } = useSupabase();
    const [reports, setReports] = useState([]);
    const [staff, setStaff] = useState([]);
    const [selectedReportId, setSelectedReportId] = useState('');
    const [presentStaffIds, setPresentStaffIds] = useState(new Set());
    const [message, setMessage] = useState('');
    const [isDarkMode, setIsDarkMode] = useState(false);

    const toggleDarkMode = () => setIsDarkMode(!isDarkMode);

    const fetchData = useCallback(async () => {
        try {
            const [staffRes, reportsRes] = await Promise.all([
                axios.get(`${API_URL}/staff`),
                axios.get(`${API_URL}/reports`)
            ]);
            
            setStaff(staffRes.data);
            const sortedReports = reportsRes.data.sort((a, b) => new Date(b.date) - new Date(a.date));
            setReports(sortedReports);

            if (sortedReports.length > 0) {
                setSelectedReportId(sortedReports[0].id);
            }
        } catch (error) {
            console.error("Failed to fetch initial data", error);
        }
    }, []);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    useEffect(() => {
        if (!selectedReportId) return;

        const fetchAttendanceForReport = async () => {
            try {
                const { data } = await axios.get(`${API_URL}/attendance/${selectedReportId}`);
                const presentIds = new Set(data.map(att => att.staffId));
                setPresentStaffIds(presentIds);
            } catch (error) {
                console.error("Failed to fetch attendance", error);
                setPresentStaffIds(new Set()); // Reset on error
            }
        };
        fetchAttendanceForReport();
    }, [selectedReportId]);

    const handleCheckboxChange = (staffId) => {
        setPresentStaffIds(prevIds => {
            const newIds = new Set(prevIds);
            if (newIds.has(staffId)) {
                newIds.delete(staffId);
            } else {
                newIds.add(staffId);
            }
            return newIds;
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage('');
        if (!selectedReportId) {
            alert("Please select a report date.");
            return;
        }

        try {
            await axios.post(`${API_URL}/attendance`, {
                reportId: selectedReportId,
                staffIds: Array.from(presentStaffIds),
            });
            setMessage('Attendance saved successfully! Daily report has been updated.');
        } catch (error) {
            setMessage('Failed to save attendance.');
            console.error("Error saving attendance:", error);
        }
    };

    return (
        <div className={`flex h-screen bg-gray-50 font-sans dark:bg-gray-950 ${isDarkMode ? 'dark' : ''}`}>
            <Sidebar />
            <div className="flex-1 flex flex-col overflow-y-auto">
                <Header isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode} user={user} supabase={supabase} />
                <main className="flex-1 p-6 lg:p-8">
                    <h2 className="text-3xl font-bold tracking-tight text-gray-800 dark:text-white">Staff Attendance</h2>
                    <form onSubmit={handleSubmit} className="mt-6 rounded-lg border bg-white p-8 shadow-sm dark:border-gray-800 dark:bg-gray-900 max-w-4xl mx-auto">
                        <div className="mb-6">
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Select Report Date</label>
                            <select value={selectedReportId} onChange={e => setSelectedReportId(e.target.value)} className="w-full rounded-md border border-gray-200 bg-gray-50 p-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-gray-700 dark:bg-gray-800" required>
                                <option value="">-- Select a Date --</option>
                                {reports.map(report => (
                                    <option key={report.id} value={report.id}>
                                        {new Date(report.date).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                                    </option>
                                ))}
                            </select>
                        </div>
                        
                        <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">Mark Staff as Present</h3>
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 mb-6">
                            {staff.map(member => (
                                <label key={member.id} className="flex items-center p-3 border rounded-lg hover:bg-gray-50 cursor-pointer dark:border-gray-700 dark:hover:bg-gray-800">
                                    <input
                                        type="checkbox"
                                        checked={presentStaffIds.has(member.id)}
                                        onChange={() => handleCheckboxChange(member.id)}
                                        className="h-5 w-5 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                                    />
                                    <span className="ml-3 text-gray-700 dark:text-gray-300">{member.name}</span>
                                </label>
                            ))}
                        </div>

                        <button type="submit" className="w-full rounded-lg bg-indigo-600 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700">Save Attendance</button>
                        {message && <p className="mt-4 text-center text-sm text-green-600 dark:text-green-400">{message}</p>}
                    </form>
                </main>
            </div>
        </div>
    );
}
