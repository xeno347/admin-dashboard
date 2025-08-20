'use client';
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import { Bar } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from 'chart.js';
import { Tractor, DollarSign } from 'lucide-react';
import { Sidebar } from '../components/Sidebar';
import { Header } from '../components/Header';
import { useSupabase } from '../supabase-provider';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const API_URL = 'http://localhost:3002';

// --- KPI Card ---
const KpiCard = ({ title, value, icon, currency = false, change }) => {
  const isPositive = change >= 0;
  return (
    <div className="rounded-lg border bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{title}</p>
          <p className="mt-1 text-3xl font-bold text-gray-800 dark:text-white">
            {currency && '₹'}
            {value.toLocaleString()}
          </p>
        </div>
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-indigo-100 text-indigo-500 dark:bg-indigo-900/50">
          {icon}
        </div>
      </div>
      {change !== null && (
        <p className={`mt-2 text-xs ${isPositive ? 'text-green-500' : 'text-red-500'}`}>
          {isPositive ? '+' : ''}
          {change}% from last report
        </p>
      )}
    </div>
  );
};

// --- Dashboard Page ---
export default function DashboardPage() {
  const { user, supabase } = useSupabase();
  const router = useRouter();

  const [reports, setReports] = useState([]);
  const [isDarkMode, setIsDarkMode] = useState(false);

  // Redirect to login if not logged in
  useEffect(() => {
    if (user === null) {
      router.push('/');
    }
  }, [user, router]);

  // Fetch reports
  useEffect(() => {
    const fetchReports = async () => {
      try {
        const { data } = await axios.get(`${API_URL}/reports`);
        setReports(data.sort((a, b) => new Date(a.date) - new Date(b.date)));
      } catch (error) {
        console.error('Failed to fetch reports', error);
      }
    };
    fetchReports();
  }, []);

  const toggleDarkMode = () => setIsDarkMode(!isDarkMode);

  // Chart data
  const chartData = {
    labels: reports.map(r =>
      new Date(r.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    ),
    datasets: [
      {
        label: 'Sales (₹)',
        data: reports.map(r => r.totalSales),
        backgroundColor: 'rgba(79, 70, 229, 0.8)',
        borderRadius: 4,
      },
      {
        label: 'Profit (₹)',
        data: reports.map(r => r.profit),
        backgroundColor: 'rgba(34, 197, 94, 0.8)',
        borderRadius: 4,
      },
    ],
  };

  // KPI values
  const kpiValues = (() => {
    if (reports.length === 0)
      return { sales: 0, production: 0, profit: 0, change: null };

    const latest = reports[reports.length - 1];
    const previous = reports.length > 1 ? reports[reports.length - 2] : null;

    let change = null;
    if (previous && previous.profit !== 0) {
      change = (
        ((latest.profit - previous.profit) / Math.abs(previous.profit)) *
        100
      ).toFixed(1);
    }

    return {
      sales: latest.totalSales || 0,
      production: latest.totalProduction || 0,
      profit: latest.profit || 0,
      change: change,
    };
  })();

  if (!user) {
    return (
      <div className="flex h-screen items-center justify-center bg-gray-100">
        <p className="text-gray-600">Redirecting to login...</p>
      </div>
    );
  }

  return (
    <div
      className={`flex h-screen bg-gray-50 font-sans dark:bg-gray-950 ${
        isDarkMode ? 'dark' : ''
      }`}
    >
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-y-auto">
        <Header
          isDarkMode={isDarkMode}
          toggleDarkMode={toggleDarkMode}
          user={user}
          supabase={supabase}
        />
        <main className="flex-1 p-6 lg:p-8">
          <h2 className="text-3xl font-bold tracking-tight text-gray-800 dark:text-white">
            Dashboard
          </h2>
          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            <KpiCard
              title="Latest Sales"
              value={kpiValues.sales}
              icon={<DollarSign size={24} />}
              currency
            />
            <KpiCard
              title="Latest Production (kg)"
              value={kpiValues.production}
              icon={<Tractor size={24} />}
            />
            <KpiCard
              title="Latest Profit"
              value={kpiValues.profit}
              icon={<DollarSign size={24} />}
              currency
              change={kpiValues.change}
            />
          </div>
          <div className="mt-8 rounded-lg border bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900">
            <h3 className="text-lg font-semibold text-gray-800 dark:text-white">
              Performance Overview
            </h3>
            <div className="mt-4 h-96">
              <Bar
                data={chartData}
                options={{ responsive: true, maintainAspectRatio: false }}
              />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
