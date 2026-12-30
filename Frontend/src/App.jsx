import React, { useEffect, useState, useCallback } from 'react';
import ElectricBackground from './components/electric/ElectricBackground';
import Sidebar, { NAV_ITEMS } from './components/layout/Sidebar';
import Topbar from './components/layout/Topbar';
import ThorAssistant from './components/thor/ThorAssistant';
import LandingPage from './pages/LandingPage';
import OverviewPage from './pages/OverviewPage';
import EnvironmentManagementPage from './pages/EnvironmentManagementPage';
import DatasetUploadPage from './pages/DatasetUploadPage';
import EnergyAnalyticsPage from './pages/EnergyAnalyticsPage';
import DemandForecastingPage from './pages/DemandForecastingPage';
import AIAgentMonitoringPage from './pages/AIAgentMonitoringPage';
import OptimizationCentrePage from './pages/OptimizationCentrePage';
import SimulationCentrePage from './pages/SimulationCentrePage';
import SavingsReportsPage from './pages/SavingsReportsPage';
import SettingsPage from './pages/SettingsPage';
import { energyApi } from './services/api';
import { INITIAL_ENVIRONMENTS } from './data/mockData';

export default function App() {
  const [showDashboard, setShowDashboard] = useState(false);
  const [activePage, setActivePage] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [backendStatus, setBackendStatus] = useState('checking');
  const [environments, setEnvironments] = useState(INITIAL_ENVIRONMENTS);
  const [activeDataset, setActiveDataset] = useState(null);

  const syncWithBackend = useCallback(async () => {
    try {
      const healthRes = await energyApi.getHealth();
      if (healthRes.data?.status === 'healthy') {
        setBackendStatus('healthy');
        const [envRes, dsRes] = await Promise.all([
          energyApi.getEnvironments(),
          energyApi.getDatasets(),
        ]);
        if (Array.isArray(envRes.data) && envRes.data.length > 0) {
          setEnvironments(envRes.data);
        }
        if (Array.isArray(dsRes.data) && dsRes.data.length > 0) {
          const validDs = dsRes.data.find((d) => d.validation_status !== 'invalid');
          if (validDs) {
            const detailRes = await energyApi.getDatasetDetail(validDs.id);
            setActiveDataset(detailRes.data);
          }
        }
      } else {
        setBackendStatus('offline');
      }
    } catch {
      setBackendStatus('offline');
    }
  }, []);

  useEffect(() => {
    syncWithBackend();
  }, [syncWithBackend]);

  const currentNav = NAV_ITEMS.find((item) => item.id === activePage) || NAV_ITEMS[0];

  const renderPage = () => {
    switch (activePage) {
      case 'overview':
        return (
          <OverviewPage
            environments={environments}
            backendStatus={backendStatus}
            activeDataset={activeDataset}
            onNavigate={setActivePage}
          />
        );
      case 'environments':
        return (
          <EnvironmentManagementPage
            environments={environments}
            setEnvironments={setEnvironments}
            onRefresh={syncWithBackend}
            backendStatus={backendStatus}
          />
        );
      case 'upload':
        return (
          <DatasetUploadPage
            environments={environments}
            activeDataset={activeDataset}
            onDatasetLoaded={setActiveDataset}
            onNavigate={setActivePage}
          />
        );
      case 'analytics':
        return <EnergyAnalyticsPage activeDataset={activeDataset} onNavigate={setActivePage} />;
      case 'forecasting':
        return <DemandForecastingPage activeDataset={activeDataset} onNavigate={setActivePage} />;
      case 'agents':
        return <AIAgentMonitoringPage />;
      case 'optimization':
        return <OptimizationCentrePage />;
      case 'simulation':
        return <SimulationCentrePage />;
      case 'reports':
        return <SavingsReportsPage />;
      case 'settings':
        return <SettingsPage backendStatus={backendStatus} onCheckHealth={syncWithBackend} />;
      default:
        return (
          <OverviewPage
            environments={environments}
            backendStatus={backendStatus}
            activeDataset={activeDataset}
            onNavigate={setActivePage}
          />
        );
    }
  };

  if (!showDashboard) {
    return (
      <>
        <ElectricBackground />
        <LandingPage
          backendStatus={backendStatus}
          onGetStarted={() => setShowDashboard(true)}
        />
      </>
    );
  }

  return (
    <>
      <ElectricBackground />
      <div className="app-shell">
        <Sidebar
          activePage={activePage}
          onSelectPage={setActivePage}
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
          onBackToHome={() => setShowDashboard(false)}
        />
        <div className={`main-wrapper ${sidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
          <Topbar
            pageTitle={currentNav.label}
            onToggleSidebar={() => setSidebarOpen((prev) => !prev)}
          />
          <main className="main-content">{renderPage()}</main>
        </div>
        <ThorAssistant activeDataset={activeDataset} />
      </div>
    </>
  );
}
