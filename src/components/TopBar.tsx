import { Menu, Play, Square } from 'lucide-react';
import type { LockerOutcome, NavSection } from '../types/logic';

interface TopBarProps {
  activeSection: NavSection;
  isRunning: boolean;
  lockerOutcome: LockerOutcome;
  onToggleProgram: () => void;
  onOpenMobileMenu: () => void;
}

const SECTION_META: Record<
  NavSection,
  { title: string; breadcrumb: string }
> = {
  dashboard: {
    title: 'Security Control Dashboard',
    breadcrumb: 'Smart Locker / Control Panel',
  },
  simulator: {
    title: 'Digital Logic Simulator',
    breadcrumb: 'Smart Locker / Circuit & Truth Table',
  },
  'how-it-works': {
    title: 'Architecture & Gate Theory',
    breadcrumb: 'Smart Locker / How It Works',
  },
  history: {
    title: 'Simulation Activity History',
    breadcrumb: 'Smart Locker / Access Audit Log',
  },
  settings: {
    title: 'Password & System Settings',
    breadcrumb: 'Smart Locker / Protected Configuration',
  },
};

export function TopBar({
  activeSection,
  isRunning,
  lockerOutcome,
  onToggleProgram,
  onOpenMobileMenu,
}: TopBarProps) {
  const meta = SECTION_META[activeSection];

  const statusText = !isRunning
    ? 'PROGRAM STOPPED'
    : lockerOutcome === 'unlocked'
      ? 'PROGRAM RUNNING · UNLOCKED'
      : lockerOutcome === 'locked'
        ? 'PROGRAM RUNNING · LOCKED'
        : 'PROGRAM RUNNING';

  const statusColor = !isRunning
    ? 'text-amber-700'
    : lockerOutcome === 'unlocked'
      ? 'text-[#0E9485]'
      : lockerOutcome === 'locked'
        ? 'text-red-600'
        : 'text-[#174A91]';

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-slate-200 bg-white/95 px-4 py-3.5 backdrop-blur-sm sm:px-8">
      {/* Left: Mobile drawer trigger + Breadcrumb & Page Title */}
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-[#101D3A] hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#174A91] lg:hidden"
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div className="min-w-0">
          <p className="truncate text-xs font-medium text-slate-500">
            {meta.breadcrumb}
          </p>
          <h1 className="truncate font-display text-lg font-bold tracking-tight text-[#101D3A] sm:text-xl">
            {meta.title}
          </h1>
        </div>
      </div>

      {/* Right: Status summary & Primary Program Toggle Action */}
      <div className="flex shrink-0 items-center gap-4 sm:gap-6">
        <div className="hidden items-center gap-2 text-xs font-medium sm:flex">
          <span className="text-slate-500">Status:</span>
          <span className={`font-semibold whitespace-nowrap ${statusColor}`}>
            {statusText}
          </span>
        </div>

        <button
          type="button"
          onClick={onToggleProgram}
          className={`inline-flex min-h-[40px] items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 ${
            isRunning
              ? 'border border-red-200 bg-red-50 text-red-700 hover:bg-red-100 focus-visible:outline-red-600'
              : 'bg-[#13B8A6] text-white hover:bg-[#0E9485] focus-visible:outline-[#13B8A6]'
          }`}
        >
          {isRunning ? (
            <>
              <Square className="h-3.5 w-3.5 fill-current" />
              <span>Stop Program</span>
            </>
          ) : (
            <>
              <Play className="h-3.5 w-3.5 fill-current" />
              <span>Start Program</span>
            </>
          )}
        </button>
      </div>
    </header>
  );
}
