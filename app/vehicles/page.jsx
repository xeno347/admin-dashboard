// src/app/vehicles/page.jsx
'use client';
import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { Sidebar } from '../components/Sidebar';
import { Header } from '../components/Header';
import { useSupabase } from '../supabase-provider';

const API_URL = 'http://localhost:3002'; // Corrected port for the backend

// --- Sub-component for adding a new vehicle to the master list ---
const AddVehicleForm = ({ onVehicleAdded }) => {
    const [name, setName] = useState('');
    const [type, setType] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await axios.post(`${API_URL}/vehicles`, { name, type });
            onVehicleAdded();
            setName('');
            setType('');
        } catch (error) {
            console.error("Failed to add vehicle:", error);
            alert("Failed to add vehicle. It might already exist.");
        }
    };

    return (
        <form onSubmit={handleSubmit} className="rounded-lg border bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900">
            <h3 className="text-lg font-semibold text-gray-800 dark:text-white">Register New Vehicle</h3>
            <div className="mt-4 space-y-4">
                <div>
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Vehicle Name</label>
                    <input value={name} onChange={e => setName(e.target.value)} placeholder="e.g., Jhondeer 5050D" className="mt-1 w-full rounded-md border border-gray-200 bg-gray-50 p-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-gray-700 dark:bg-gray-800" required />
                </div>
                <div>
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Type</label>
                    <input value={type} onChange={e => setType(e.target.value)} placeholder="e.g., Tractor" className="mt-1 w-full rounded-md border border-gray-200 bg-gray-50 p-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-gray-700 dark:bg-gray-800" />
                </div>
            </div>
            <button type="submit" className="mt-6 w-full rounded-lg bg-green-600 py-2.5 text-sm font-semibold text-white hover:bg-green-700">Add Vehicle</button>
        </form>
    );
};

// --- Main Page Component ---
export default function VehiclesPage() {
    const { user, supabase } = useSupabase();
    const [vehicles, setVehicles] = useState([]);
    const [logs, setLogs] = useState([]);
    const [reports, setReports] = useState([]);
    const [isDarkMode, setIsDarkMode] = useState(false);
    
    // Form state for logs
    const [selectedReportId, setSelectedReportId] = useState('');
    const [selectedVehicleId, setSelectedVehicleId] = useState('');
    const [openingReading, setOpeningReading] = useState('');
    const [closingReading, setClosingReading] = useState('');
    const [diesel, setDiesel] = useState('');
    const [driverName, setDriverName] = useState('');

    const toggleDarkMode = () => setIsDarkMode(!isDarkMode);

    const fetchData = useCallback(async () => {
        try {
            const [vehiclesRes, logsRes, reportsRes] = await Promise.all([
                axios.get(`${API_URL}/vehicles`),
                axios.get(`${API_URL}/vehicles/logs`),
                axios.get(`${API_URL}/reports`),
            ]);
            
            setVehicles(vehiclesRes.data);
            setLogs(logsRes.data);

            const sortedReports = reportsRes.data.sort((a, b) => new Date(b.date) - new Date(a.date));
            setReports(sortedReports);
            
            if (sortedReports.length > 0 && !selectedReportId) setSelectedReportId(sortedReports[0].id);
            if (vehiclesRes.data.length > 0 && !selectedVehicleId) setSelectedVehicleId(vehiclesRes.data[0].id);
        } catch (error) {
            console.error("Failed to fetch vehicle data", error);
        }
    }, [selectedReportId, selectedVehicleId]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const handleLogSubmit = async (e) => {
        e.preventDefault();
        const logData = {
            reportId: selectedReportId,
            vehicleId: selectedVehicleId,
            openingReading: parseFloat(openingReading),
            closingReading: parseFloat(closingReading),
            diesel: parseFloat(diesel),
            driverName: driverName,
        };
        try {
            await axios.post(`${API_URL}/vehicles/logs`, logData);
            fetchData();
            setOpeningReading('');
            setClosingReading('');
            setDiesel('');
            setDriverName('');
        } catch (error) {
            console.error("Failed to add log:", error);
            alert("Failed to add log. A log for this vehicle may already exist for this date.");
        }
    };

    return (
        <div className={`flex h-screen bg-gray-50 font-sans dark:bg-gray-950 ${isDarkMode ? 'dark' : ''}`}>
            <Sidebar />
            <div className="flex-1 flex flex-col overflow-y-auto">
                <Header isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode} user={user} supabase={supabase} />
                <main className="flex-1 p-6 lg:p-8">
                    <h2 className="text-3xl font-bold tracking-tight text-gray-800 dark:text-white">Vehicle & Machine Management</h2>
                    
                    <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-3">
                        <div className="lg:col-span-1">
                             <AddVehicleForm onVehicleAdded={fetchData} />
                        </div>
                        <div className="rounded-lg border bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900 lg:col-span-2">
                            <h3 className="text-lg font-semibold text-gray-800 dark:text-white">Vehicle Fleet</h3>
                            <ul className="mt-4 space-y-2">
                                {vehicles.map(v => (
                                    <li key={v.id} className="flex items-center justify-between rounded-md border p-3 dark:border-gray-800">
                                        <span className="font-medium text-gray-800 dark:text-white">{v.name}</span>
                                        <span className="text-sm text-gray-500 dark:text-gray-400">{v.type}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>

                    <div className="mt-8 rounded-lg border bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900">
                        <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">New Daily Vehicle Log</h3>
                        <form onSubmit={handleLogSubmit} className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 items-end">
                            <div className="lg:col-span-1">
                                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Report Date</label>
                                <select value={selectedReportId} onChange={e => setSelectedReportId(e.target.value)} className="mt-1 w-full rounded-md border border-gray-200 bg-gray-50 p-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-gray-700 dark:bg-gray-800" required>
                                    {reports.map(r => <option key={r.id} value={r.id}>{new Date(r.date).toLocaleDateString()}</option>)}
                                </select>
                            </div>
                            <div className="lg:col-span-1">
                                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Vehicle</label>
                                <select value={selectedVehicleId} onChange={e => setSelectedVehicleId(e.target.value)} className="mt-1 w-full rounded-md border border-gray-200 bg-gray-50 p-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-gray-700 dark:bg-gray-800" required>
                                    {vehicles.map(v => <option key={v.id} value={v.id}>{v.name}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Driver Name</label>
                                <input value={driverName} onChange={e => setDriverName(e.target.value)} placeholder="Driver's name" className="mt-1 w-full rounded-md border border-gray-200 bg-gray-50 p-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-gray-700 dark:bg-gray-800" />
                            </div>
                            <div>
                                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Opening</label>
                                <input type="number" value={openingReading} onChange={e => setOpeningReading(e.target.value)} placeholder="e.g., 5809.1" className="mt-1 w-full rounded-md border border-gray-200 bg-gray-50 p-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-gray-700 dark:bg-gray-800" required />
                            </div>
                            <div>
                                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Closing</label>
                                <input type="number" value={closingReading} onChange={e => setClosingReading(e.target.value)} placeholder="e.g., 5811.6" className="mt-1 w-full rounded-md border border-gray-200 bg-gray-50 p-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-gray-700 dark:bg-gray-800" required />
                            </div>
                            <div>
                                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Diesel (L)</label>
                                <input type="number" value={diesel} onChange={e => setDiesel(e.target.value)} placeholder="e.g., 10" className="mt-1 w-full rounded-md border border-gray-200 bg-gray-50 p-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-gray-700 dark:bg-gray-800" />
                            </div>
                            <button type="submit" className="lg:col-span-2 w-full rounded-lg bg-indigo-600 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 h-10">Add Log</button>
                        </form>
                    </div>
                </main>
            </div>
        </div>
    );
}
