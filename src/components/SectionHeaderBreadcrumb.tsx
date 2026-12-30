import React from 'react';
import { NavSection } from '../types';
import { ChevronRight, Home } from 'lucide-react';
import { SITE_NAVIGATION } from '../navigation/siteNavigation';

interface SectionHeaderBreadcrumbProps {
  activeSection: NavSection;
  onNavigate: (section: NavSection) => void;
  editorToolbarVisible?: boolean;
}

export const SectionHeaderBreadcrumb: React.FC<SectionHeaderBreadcrumbProps> = ({
  activeSection,
  onNavigate,
  editorToolbarVisible = false
}) => {
  if (activeSection === 'home') return null;

  const current = SITE_NAVIGATION[activeSection];
  const Icon = current.icon;

  return (
    <div className={`w-full max-w-full overflow-hidden border-b border-[#1d3e70] bg-[#071326]/90 backdrop-blur-md md:sticky ${editorToolbarVisible ? 'md:top-[6.75rem]' : 'md:top-16'} z-20 transition-all`}>
      <div className="max-w-7xl mx-auto min-h-11 px-4 sm:px-6 lg:px-8 flex items-center justify-between text-xs text-slate-300 gap-2">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 min-w-0 overflow-hidden">
          <button
            onClick={() => onNavigate('home')}
            className="flex min-h-11 items-center gap-1.5 text-slate-300 hover:text-white transition font-medium text-xs shrink-0"
          >
            <Home className="w-3.5 h-3.5 shrink-0" />
            <span>Home</span>
          </button>
          <ChevronRight className="w-3 h-3 text-slate-500 shrink-0" aria-hidden="true" />
          <div className="flex items-center gap-1.5 font-semibold text-sky-300 min-w-0 truncate">
            <Icon className="h-3.5 w-3.5 shrink-0 text-sky-400" aria-hidden="true" />
            <span className="truncate">{current.label}</span>
          </div>
        </nav>

        <div className="hidden md:flex items-center gap-3 shrink-0">
          <span className="text-[11px] text-slate-300 font-mono hidden md:inline truncate max-w-xs">
            {current.description}
          </span>
        </div>
      </div>
    </div>
  );
};

