/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { LanguageProvider, useLanguage } from './i18n/LanguageContext';
import { syncAutoCombinedReport } from './utils/historyStore';
import { Sidebar, ActiveTab } from './components/Sidebar';
import { Header } from './components/Header';
import { MonitoringDashboard } from './components/MonitoringDashboard';
import { LeafDiseaseDetector } from './components/LeafDiseaseDetector';
import { SoilAnalysis } from './components/SoilAnalysis';
import { FertilizerCalculator } from './components/FertilizerCalculator';
import { CropAdvisory } from './components/CropAdvisory';
import { HistoryView } from './components/HistoryView';
import { HomeOverview } from './components/HomeOverview';
import { TinkercadModal } from './components/TinkercadModal';

function MainApp() {
  // Always open at the Home page on refresh/reload
  const [activeTab, setActiveTab] = useState<ActiveTab>('home');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [tinkercadModalOpen, setTinkercadModalOpen] = useState(false);
  const [telemetryRefreshKey, setTelemetryRefreshKey] = useState(0);

  const { isRtl } = useLanguage();

  useEffect(() => {
    syncAutoCombinedReport();
  }, []);

  return (
    <div className={`min-h-screen bg-[#f4f7f5] text-slate-900 ${isRtl ? 'rtl' : 'ltr'}`}>
      {/* Left Sidebar */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      {/* Main Content Area (offset by sidebar width 72 on desktop) */}
      <div className="lg:pl-72 flex flex-col min-h-screen">
        {/* Top Header Navbar */}
        <Header
          onOpenSidebar={() => setSidebarOpen(true)}
          onOpenTinkercad={() => setTinkercadModalOpen(true)}
          onNavigateToTab={(tab: ActiveTab) => setActiveTab(tab)}
        />

        {/* Page Content Body with precise spacing matching reference */}
        <main className="flex-1 p-4 sm:p-6 lg:p-7 max-w-7xl w-full mx-auto">
          {activeTab === 'smart-monitoring' && (
            <MonitoringDashboard
              key={telemetryRefreshKey}
              onOpenTinkercad={() => setTinkercadModalOpen(true)}
              onNavigateToTab={(tab: ActiveTab) => setActiveTab(tab)}
            />
          )}

          {activeTab === 'leaf-disease' && <LeafDiseaseDetector />}

          {activeTab === 'home' && (
            <HomeOverview
              onNavigateToTab={(tab: ActiveTab) => setActiveTab(tab)}
              onOpenTinkercad={() => setTinkercadModalOpen(true)}
            />
          )}

          {activeTab === 'soil-analysis' && <SoilAnalysis />}

          {activeTab === 'fertilizer' && <FertilizerCalculator />}

          {activeTab === 'crop-advisory' && <CropAdvisory />}

          {activeTab === 'history' && (
            <HistoryView onNavigateToTab={(tab: ActiveTab) => setActiveTab(tab)} />
          )}
        </main>
      </div>

      {/* Tinkercad Simulation Bridge Modal */}
      <TinkercadModal
        isOpen={tinkercadModalOpen}
        onClose={() => setTinkercadModalOpen(false)}
        onTelemetryUpdated={() => setTelemetryRefreshKey((prev) => prev + 1)}
      />
    </div>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <MainApp />
    </LanguageProvider>
  );
}
