import React from 'react';
import { 
  Home, 
  Scan, 
  FlaskConical, 
  LayoutDashboard, 
  Pill, 
  Sprout, 
  Clock, 
  X
} from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';

export type ActiveTab = 
  | 'home' 
  | 'leaf-disease' 
  | 'soil-analysis' 
  | 'smart-monitoring' 
  | 'fertilizer' 
  | 'crop-advisory' 
  | 'history';

interface SidebarProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  isOpen: boolean;
  onClose: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ 
  activeTab, 
  setActiveTab, 
  isOpen, 
  onClose 
}) => {
  const { t, ui } = useLanguage();

  const navItems = [
    { id: 'home' as ActiveTab, label: t.home, icon: Home },
    { id: 'leaf-disease' as ActiveTab, label: t.leafDiseaseDetection, icon: Scan },
    { id: 'soil-analysis' as ActiveTab, label: t.soilReportAnalysis, icon: FlaskConical },
    {
      id: 'smart-monitoring' as ActiveTab,
      label: t.smartFarmMonitoring,
      icon: LayoutDashboard,
      badge: ui.liveBadge,
    },
    { id: 'fertilizer' as ActiveTab, label: t.fertilizerAndDosage, icon: Pill },
    { id: 'crop-advisory' as ActiveTab, label: t.cropAdvisory, icon: Sprout },
    { id: 'history' as ActiveTab, label: t.history, icon: Clock },
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-40 lg:hidden backdrop-blur-sm"
          onClick={onClose}
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-72 bg-[#062419] text-white flex flex-col justify-between transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        } border-r border-emerald-950/60 shadow-2xl`}
      >
        {/* Brand Header */}
        <div className="p-5 pb-4 border-b border-emerald-900/40">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-start gap-3 min-w-0" title={ui.appFullTitle}>
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-green-400 flex items-center justify-center shadow-lg shadow-emerald-900/40 shrink-0 mt-0.5">
                <svg className="w-6 h-6 text-white" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M17 8C8 10 5.9 16.17 3.82 21.34L5.71 22l1-2.3A4.49 4.49 0 0 0 8 20C19 20 22 3 22 3c-1 2-8 2.25-13 3.25S2 11.5 2 13.5s1.75 3.75 1.75 3.75C7 8 17 8 17 8z" />
                </svg>
              </div>
              <div className="min-w-0">
                <h1 className="text-base font-extrabold tracking-tight text-white leading-tight truncate">
                  {ui.appShortTitle}
                </h1>
                <p className="text-[11px] text-emerald-200/80 font-medium leading-snug mt-0.5 line-clamp-2">
                  {t.tagline}
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="lg:hidden p-1.5 rounded-lg text-emerald-400 hover:text-white hover:bg-emerald-900/40 shrink-0"
              aria-label={ui.closeBtn}
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Navigation Items (Clean Single-Line Style in Exact Core Order) */}
        <nav className="flex-1 px-3 py-3 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  onClose();
                }}
                className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors group cursor-pointer ${
                  isActive
                    ? 'bg-[#0e3b2b] text-white border border-emerald-500/35 font-semibold'
                    : 'text-emerald-100/80 hover:text-white hover:bg-emerald-900/35 border border-transparent'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Icon
                    className={`w-4 h-4 shrink-0 transition-colors ${
                      isActive ? 'text-emerald-400' : 'text-emerald-300/65 group-hover:text-emerald-300'
                    }`}
                  />
                  <span className="truncate">{item.label}</span>
                </div>

                {item.badge && (
                  <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-md bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 shrink-0">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Bottom Slogan & Seedling Illustration */}
        <div className="p-6 pt-2 border-t border-emerald-900/30">
          <div className="flex flex-col items-start gap-4">
            {/* Seedlings graphic matching reference */}
            <div className="w-full flex justify-center py-2">
              <svg className="w-28 h-20 text-emerald-400" viewBox="0 0 140 100" fill="none">
                {/* Soil Mound */}
                <ellipse cx="70" cy="85" rx="58" ry="12" fill="#2d1c0b" opacity="0.6" />
                <path d="M15 85 C35 76, 105 76, 125 85 C105 92, 35 92, 15 85 Z" fill="#3e2712" />
                
                {/* Left sprout */}
                <path d="M42 82 C42 65, 30 52, 22 50 C24 62, 32 75, 42 82 Z" fill="#4ade80" />
                <path d="M42 82 C44 68, 52 58, 60 55 C56 68, 48 76, 42 82 Z" fill="#22c55e" />
                <path d="M42 82 L42 62" stroke="#16a34a" strokeWidth="2.5" strokeLinecap="round" />

                {/* Center taller sprout */}
                <path d="M70 82 C70 50, 52 35, 40 32 C45 52, 58 70, 70 82 Z" fill="#4ade80" />
                <path d="M70 82 C70 48, 88 35, 100 32 C95 52, 82 70, 70 82 Z" fill="#22c55e" />
                <path d="M70 45 C65 28, 70 12, 70 12 C70 12, 75 28, 70 45 Z" fill="#86efac" />
                <path d="M70 82 L70 40" stroke="#15803d" strokeWidth="3.5" strokeLinecap="round" />

                {/* Right sprout */}
                <path d="M98 82 C98 66, 88 56, 80 54 C84 66, 92 76, 98 82 Z" fill="#4ade80" />
                <path d="M98 82 C100 68, 108 58, 118 55 C114 68, 106 77, 98 82 Z" fill="#22c55e" />
                <path d="M98 82 L98 64" stroke="#16a34a" strokeWidth="2.5" strokeLinecap="round" />
              </svg>
            </div>

            <div className="space-y-0.5 leading-snug">
              <p className="text-sm font-light text-emerald-200/90 tracking-wide">{t.growingTagline1}</p>
              <p className="text-base font-semibold text-white tracking-tight">{t.growingTagline2}</p>
              <p className="text-base font-semibold text-emerald-400 tracking-tight">{t.growingTagline3}</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};
