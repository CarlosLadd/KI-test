import React, { useState, useEffect } from 'react';
import { LayoutDashboard, Sparkles, RefreshCcw } from 'lucide-react';
import { uploadFile, fetchChartData } from './services/api';
import FileUpload from './components/FileUpload';
import LoadingScreen from './components/LoadingScreen';
import DashboardGrid from './components/DashboardGrid';
import AnalysisCard from './components/AnalysisCard';
import QuotaModal from './components/QuotaModal';
import './index.css';

function App() {
  // States: 'upload' | 'analyzing' | 'results'
  const [appState, setAppState] = useState('upload');
  const [dashboardItems, setDashboardItems] = useState([]);
  const [analysisResults, setAnalysisResults] = useState([]);
  const [fileId, setFileId] = useState(null);
  // New state for Quota Modal
  const [showQuotaModal, setShowQuotaModal] = useState(false);

  // Effect to listen for quota exceeded event
  useEffect(() => {
    const handleQuotaExceeded = () => setShowQuotaModal(true);
    window.addEventListener('quota-exceeded', handleQuotaExceeded);

    return () => {
      window.removeEventListener('quota-exceeded', handleQuotaExceeded);
    };
  }, []);

  const handleFileUpload = async (file) => {
    setAppState('analyzing');
    try {
      // 1. Upload File
      const uploadResponse = await uploadFile(file);
      setFileId(uploadResponse.file_id);

      const suggestions = uploadResponse.suggestions;

      // Initialize results with suggestions (no data yet)
      const initialResults = suggestions.map(s => ({ ...s, data: null }));
      setAnalysisResults(initialResults);
      setAppState('results');

      // 2. Fetch Data for each chart
      suggestions.forEach(async (suggestion, index) => {
        try {
          const chartResponse = await fetchChartData(uploadResponse.file_id, suggestion.parameters);

          setAnalysisResults(prevResults => {
            const newResults = [...prevResults];
            newResults[index] = { ...newResults[index], data: chartResponse.data };
            return newResults;
          });
        } catch (err) {
          console.error(`Error fetching data for ${suggestion.title}`, err);
          // Optionally handle error state for specific card
        }
      });

    } catch (error) {
      console.error("Upload failed", error);
      // NOTE: We rely on the interceptor for 429, but for other errors we might alert
      if (!error.response || error.response.status !== 429) {
        alert("File upload failed. Please try again.");
      }
      setAppState('upload');
    }
  };

  const addToDashboard = (item) => {
    // Prevent duplicates based on title
    if (!dashboardItems.some(i => i.title === item.title)) {
      setDashboardItems([...dashboardItems, item]);
    }
  };

  const removeFromDashboard = (index) => {
    const newItems = [...dashboardItems];
    newItems.splice(index, 1);
    setDashboardItems(newItems);
  };

  const resetApp = () => {
    setAppState('upload');
    setDashboardItems([]);
    setAnalysisResults([]);
    setFileId(null);
  };

  return (
    <div style={{ minHeight: '100vh', padding: 'var(--spacing-4)' }}>
      {/* Quota Modal */}
      <QuotaModal isOpen={showQuotaModal} onClose={() => setShowQuotaModal(false)} />

      {/* Header */}
      <header className="glass container" style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 'var(--spacing-4)',
        borderRadius: 'var(--radius-lg)',
        marginBottom: 'var(--spacing-8)',
        marginTop: 'var(--spacing-4)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-3)' }}>
          <LayoutDashboard color="var(--color-primary)" size={28} />
          <h1 style={{ fontSize: '1.5rem', fontWeight: '700' }}>Instant Analytics</h1>
        </div>
        <div>
          {appState === 'results' && (
            <button className="btn" onClick={resetApp} style={{ color: 'var(--color-text-muted)' }}>
              <RefreshCcw size={18} style={{ marginRight: '8px' }} />
              Start Over
            </button>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="container">
        {appState === 'upload' && (
          <div className="animate-fade-in" style={{ marginTop: '10vh' }}>
            <div style={{ textAlign: 'center', marginBottom: 'var(--spacing-8)' }}>
              <h2 style={{ fontSize: '2.5rem', marginBottom: 'var(--spacing-4)' }}>
                Turn your spreadsheets into <span style={{ color: 'var(--color-primary)' }}>Dashboards</span>
              </h2>
              <p style={{ fontSize: '1.2rem', color: 'var(--color-text-muted)', maxWidth: '600px', margin: '0 auto' }}>
                Upload your .xlsx or .csv data. Our AI will analyze it and build a professional dashboard in seconds.
              </p>
            </div>
            <FileUpload onFileSelect={handleFileUpload} />
          </div>
        )}

        {appState === 'analyzing' && (
          <LoadingScreen />
        )}

        {appState === 'results' && (
          <div className="animate-fade-in">
            {/* Dashboard Section */}
            <section style={{ marginBottom: 'var(--spacing-8)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--spacing-6)' }}>
                <h2 style={{ fontSize: '1.8rem' }}>Your Dashboard</h2>
                <span className="glass" style={{ padding: '4px 12px', borderRadius: '20px', fontSize: '0.9rem' }}>
                  {dashboardItems.length} Chart{dashboardItems.length !== 1 ? 's' : ''}
                </span>
              </div>
              <DashboardGrid items={dashboardItems} onRemove={removeFromDashboard} />
            </section>

            <div style={{ height: '1px', backgroundColor: 'var(--color-border)', margin: 'var(--spacing-8) 0' }}></div>

            {/* Analysis Suggestions Section */}
            <section>
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-2)', marginBottom: 'var(--spacing-6)' }}>
                <Sparkles color="var(--color-secondary)" size={24} />
                <h2 style={{ fontSize: '1.8rem' }}>AI Insights</h2>
              </div>

              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))',
                gap: 'var(--spacing-6)'
              }}>
                {analysisResults.map((analysis, index) => (
                  <AnalysisCard
                    key={index}
                    analysis={analysis}
                    onAdd={addToDashboard}
                  />
                ))}
              </div>
            </section>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
