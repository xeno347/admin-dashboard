'use client';
import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { Sidebar } from '../components/Sidebar';
import { Header } from '../components/Header';
import { useSupabase } from '../supabase-provider';
import { Bot, PlusCircle } from 'lucide-react';

const API_URL = 'http://localhost:3002';

// --- Modal Component ---
const GrowthModal = ({ plot, mode, onClose, onSave }) => {
  const [formData, setFormData] = useState({
    ...plot,
    sowingDate: plot?.sowingDate
      ? new Date(plot.sowingDate).toLocaleDateString('en-GB')
      : '',
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    const finalValue =
      ['ph', 'organicCarbon', 'nitrogen', 'phosphorus', 'potassium'].includes(name) && value === ''
        ? null
        : value;
    setFormData((prev) => ({
      ...prev,
      [name]: finalValue,
    }));
  };

  const parseDate = (input) => {
    const parts = input.split('/');
    if (parts.length !== 3) return null;
    const [day, month, year] = parts;
    return new Date(`${year}-${month}-${day}`);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const formattedData = {
      ...formData,
      sowingDate: parseDate(formData.sowingDate)?.toISOString(),
    };
    onSave(formattedData);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-60 backdrop-blur-sm">
      <div className="w-full max-w-2xl rounded-lg bg-white p-8 shadow-2xl dark:bg-gray-900">
        <h2 className="text-2xl font-bold text-gray-800 dark:text-white">
          {mode === 'create' ? 'Create New Plot' : `Edit Plot #${plot.plotNumber}`}
        </h2>
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="text-sm">Plot Number</label>
              <input name="plotNumber" value={formData.plotNumber || ''} onChange={handleChange} placeholder="Plot Number" className="mt-1 w-full rounded-md border p-2 dark:border-gray-700 dark:bg-gray-800" required />
            </div>
            <div>
              <label className="text-sm">Crop Name</label>
              <input name="cropName" value={formData.cropName || ''} onChange={handleChange} placeholder="Crop Name" className="mt-1 w-full rounded-md border p-2 dark:border-gray-700 dark:bg-gray-800" />
            </div>
            <div>
              <label className="text-sm">Soil Type</label>
              <input name="soilType" value={formData.soilType || ''} onChange={handleChange} placeholder="Soil Type" className="mt-1 w-full rounded-md border p-2 dark:border-gray-700 dark:bg-gray-800" />
            </div>
            <div>
              <label className="text-sm">Sowing Date</label>
              <input
                name="sowingDate"
                type="text"
                placeholder="dd/mm/yyyy"
                value={formData.sowingDate}
                onChange={handleChange}
                className="w-full rounded-md border p-2 dark:border-gray-700 dark:bg-gray-800"
                pattern="^(0[1-9]|[12][0-9]|3[01])/(0[1-9]|1[012])/[0-9]{4}$"
                title="Date format: dd/mm/yyyy"
                required
              />
            </div>
            <div className="sm:col-span-2"><hr className="dark:border-gray-700"/></div>
            <h3 className="sm:col-span-2 text-md font-semibold">Soil Analysis</h3>
            <input name="ph" type="number" step="0.1" value={formData.ph || ''} onChange={handleChange} placeholder="pH" className="w-full rounded-md border p-2 dark:border-gray-700 dark:bg-gray-800" />
            <input name="organicCarbon" type="number" step="0.01" value={formData.organicCarbon || ''} onChange={handleChange} placeholder="Organic Carbon (%)" className="w-full rounded-md border p-2 dark:border-gray-700 dark:bg-gray-800" />
            <input name="nitrogen" type="number" value={formData.nitrogen || ''} onChange={handleChange} placeholder="Nitrogen (kg/ha)" className="w-full rounded-md border p-2 dark:border-gray-700 dark:bg-gray-800" />
            <input name="phosphorus" type="number" value={formData.phosphorus || ''} onChange={handleChange} placeholder="Phosphorus (kg/ha)" className="w-full rounded-md border p-2 dark:border-gray-700 dark:bg-gray-800" />
            <input name="potassium" type="number" value={formData.potassium || ''} onChange={handleChange} placeholder="Potassium (kg/ha)" className="w-full rounded-md border p-2 dark:border-gray-700 dark:bg-gray-800" />
          </div>
          <div className="mt-6 flex justify-end space-x-4">
            <button type="button" onClick={onClose} className="rounded-lg px-4 py-2 text-sm font-semibold text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800">Cancel</button>
            <button type="submit" className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700">Save</button>
          </div>
        </form>
      </div>
    </div>
  );
};

// --- Main Page Component ---
export default function GrowthPage() {
  const { user, supabase } = useSupabase();
  const [plots, setPlots] = useState([]);
  const [selectedPlot, setSelectedPlot] = useState(null);
  const [modalMode, setModalMode] = useState(null);
  const [suggestions, setSuggestions] = useState([]);
  const [isLoadingAnalysis, setIsLoadingAnalysis] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);

  const toggleDarkMode = () => setIsDarkMode(!isDarkMode);

  const fetchPlots = useCallback(async () => {
    try {
      const { data } = await axios.get(`${API_URL}/growth`);
      setPlots(data);
      if (data.length > 0 && !selectedPlot) {
        setSelectedPlot(data[0]);
      }
    } catch (error) {
      console.error("Failed to fetch plots", error);
    }
  }, [selectedPlot]);

  useEffect(() => {
    fetchPlots();
  }, [fetchPlots]);

  const handleSave = async (plotData) => {
    try {
      if (modalMode === 'edit') {
        await axios.patch(`${API_URL}/growth/${plotData.id}`, plotData);
        setSelectedPlot((prev) => ({ ...prev, ...plotData }));
      } else if (modalMode === 'create') {
        await axios.post(`${API_URL}/growth`, plotData);
      }
      setModalMode(null);
      fetchPlots();
    } catch (error) {
      console.error("Failed to save plot", error);
      alert("Failed to save plot. A plot with this number may already exist.");
    }
  };

  const handleAnalyze = async () => {
    if (!selectedPlot) return;
    setIsLoadingAnalysis(true);
    setSuggestions([]);
    try {
      const { data } = await axios.post(`${API_URL}/growth/analyze`, selectedPlot);
      setSuggestions(data.suggestions);
    } catch (error) {
      console.error("Failed to get analysis", error);
    } finally {
      setIsLoadingAnalysis(false);
    }
  };

  return (
    <div className={`flex h-screen bg-gray-50 font-sans dark:bg-gray-950 ${isDarkMode ? 'dark' : ''}`}>
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-y-auto">
        <Header isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode} user={user} supabase={supabase} />
        <main className="flex-1 p-6 lg:p-8">
          <h2 className="text-3xl font-bold tracking-tight text-gray-800 dark:text-white">Growth Chart & Soil Analysis</h2>
          <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-4">
            <div className="lg:col-span-1">
              <div className="rounded-lg border bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-900">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-800 dark:text-white">Select Plot</h3>
                  <button onClick={() => setModalMode('create')} className="flex items-center rounded-md bg-green-500 px-3 py-1 text-sm font-semibold text-white hover:bg-green-600" title="Create New Plot">
                    <PlusCircle size={16} className="mr-1"/> New
                  </button>
                </div>
                <div className="space-y-2">
                  {plots.map((plot) => (
                    <button key={plot.id} onClick={() => setSelectedPlot(plot)} className={`w-full text-left rounded-md p-2 text-sm ${selectedPlot?.id === plot.id ? 'bg-indigo-100 font-semibold text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-300' : 'hover:bg-gray-100 dark:hover:bg-gray-800'}`}>
                      Plot No. {plot.plotNumber}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="lg:col-span-3">
              {selectedPlot ? (
                <div className="rounded-lg border bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xl font-bold text-gray-800 dark:text-white">Details for Plot #{selectedPlot.plotNumber}</h3>
                    <button onClick={() => setModalMode('edit')} className="rounded-md bg-gray-100 px-3 py-1 text-sm font-semibold text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700">Edit</button>
                  </div>
                  <div className="mt-4 grid grid-cols-2 gap-4 text-sm text-gray-600 dark:text-gray-400">
                    <p><strong>Crop:</strong> {selectedPlot.cropName || 'N/A'}</p>
                    <p><strong>Soil Type:</strong> {selectedPlot.soilType || 'N/A'}</p>
                    <p><strong>Sowing Date:</strong> {selectedPlot.sowingDate ? new Date(selectedPlot.sowingDate).toLocaleDateString('en-GB') : 'N/A'}</p>
                    <p><strong>Harvest Date:</strong> {selectedPlot.harvestingDate ? new Date(selectedPlot.harvestingDate).toLocaleDateString('en-GB') : 'N/A'}</p>
                    <p><strong>pH:</strong> {selectedPlot.ph || 'N/A'}</p>
                    <p><strong>Organic Carbon:</strong> {selectedPlot.organicCarbon ? `${selectedPlot.organicCarbon}%` : 'N/A'}</p>
                    <p><strong>Nitrogen:</strong> {selectedPlot.nitrogen ? `${selectedPlot.nitrogen} kg/ha` : 'N/A'}</p>
                    <p><strong>Phosphorus:</strong> {selectedPlot.phosphorus ? `${selectedPlot.phosphorus} kg/ha` : 'N/A'}</p>
                    <p><strong>Potassium:</strong> {selectedPlot.potassium ? `${selectedPlot.potassium} kg/ha` : 'N/A'}</p>
                  </div>

                  <div className="mt-6 border-t pt-6 dark:border-gray-800">
                    <button onClick={handleAnalyze} disabled={isLoadingAnalysis} className="flex w-full items-center justify-center rounded-lg bg-indigo-600 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:bg-indigo-400">
                      <Bot className="mr-2" size={16} />
                      {isLoadingAnalysis ? 'Analyzing...' : 'Get AI Soil Suggestions'}
                    </button>
                    {suggestions.length > 0 && (
                      <div className="mt-4 space-y-2 rounded-lg bg-indigo-50 p-4 dark:bg-indigo-900/50">
                        <h4 className="font-semibold text-indigo-800 dark:text-indigo-300">Recommendations:</h4>
                        <ul className="list-disc pl-5 space-y-1 text-sm text-indigo-700 dark:text-indigo-200">
                          {suggestions.map((s, i) => <li key={i}>{s}</li>)}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="flex h-full items-center justify-center rounded-lg border-2 border-dashed bg-gray-50 text-gray-400 dark:border-gray-800 dark:bg-gray-900/50">
                  <p>Select a plot to view its details or create a new one.</p>
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
      {modalMode && (
        <GrowthModal
          mode={modalMode}
          plot={modalMode === 'edit' ? selectedPlot : { plotNumber: '' }}
          onClose={() => setModalMode(null)}
          onSave={handleSave}
        />
      )}
    </div>
  );
}
