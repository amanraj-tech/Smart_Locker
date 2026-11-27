import {
  BookOpen,
  Cpu,
  History,
  LayoutDashboard,
  Lock,
  Settings,
  X,
} from 'lucide-react';
import type { NavSection } from '../types/logic';

interface SidebarProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  isRunning: boolean;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: {
  id: NavSection;
  label: string;
  icon: typeof LayoutDashboard;
}[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'simulator', label: 'Digital Logic Simulator', icon: Cpu },
  { id: 'how-it-works', label: 'How It Works', icon: BookOpen },
  { id: 'history', label: 'Activity History', icon: History },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export function Sidebar({
  activeSection,
  onSelectSection,
  isRunning,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const handleNavigate = (section: NavSection) => {
    onSelectSection(section);
    onCloseMobile();
  };

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-[#101D3A]/60 backdrop-blur-xs lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[264px] shrink-0 flex-col bg-[#101D3A] text-white transition-transform duration-200 ease-out lg:static lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
        aria-label="Primary Navigation"
      >
        {/* Brand Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#174A91] text-[#F2B928] ring-1 ring-white/15">
              <Lock className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="font-display text-base font-bold tracking-tight text-white whitespace-nowrap">
                SMART LOCKER
              </div>
              <div className="text-xs text-slate-300/80 whitespace-nowrap">
                Digital Logic Security
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onCloseMobile}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-300 hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#13B8A6] lg:hidden"
            aria-label="Close navigation menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 space-y-1.5 px-3 py-6">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`group flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#13B8A6] ${
                  isActive
                    ? 'bg-[#174A91] text-white shadow-sm ring-1 ring-white/15'
                    : 'text-slate-300 hover:bg-white/8 hover:text-white'
                }`}
              >
                <Icon
                  className={`h-4.5 w-4.5 shrink-0 transition-colors ${
                    isActive
                      ? 'text-[#13B8A6]'
                      : 'text-slate-400 group-hover:text-white'
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Capstone Metadata Footer */}
        <div className="border-t border-white/10 px-5 py-4">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-400">Program State</span>
            <span
              className={`font-mono font-semibold ${
                isRunning ? 'text-[#13B8A6]' : 'text-[#F2B928]'
              }`}
            >
              {isRunning ? 'RUNNING' : 'STOPPED'}
            </span>
          </div>
          <div className="mt-2.5 text-[11px] leading-relaxed text-slate-400">
            B.Tech CSE (AI & ML) Capstone · LabVIEW 7.1 Logic Architecture
          </div>
        </div>
      </aside>
    </>
  );
}
