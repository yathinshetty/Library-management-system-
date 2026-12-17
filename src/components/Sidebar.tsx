import React from 'react';
import {
  ArrowLeftRight,
  BookOpen,
  BookPlus,
  BookUp2,
  BookDown,
  LayoutDashboard,
  Settings,
  Users,
  X,
} from 'lucide-react';
import { NavSection } from '../types/library';

interface SidebarProps {
  activeSection: NavSection;
  onNavigate: (section: NavSection) => void;
  appName: string;
  libraryName: string;
  isOpen: boolean;
  onClose: () => void;
}

interface NavItemConfig {
  id: NavSection;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  testId: string;
}

const NAV_ITEMS: NavItemConfig[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, testId: 'nav-dashboard' },
  { id: 'books', label: 'All Books', icon: BookOpen, testId: 'nav-books' },
  { id: 'add-book', label: 'Add New Book', icon: BookPlus, testId: 'nav-add-book' },
  { id: 'issue-book', label: 'Issue Books', icon: BookUp2, testId: 'nav-issue-book' },
  { id: 'return-book', label: 'Return Books', icon: BookDown, testId: 'nav-return-book' },
  { id: 'students', label: 'Students', icon: Users, testId: 'nav-students' },
  { id: 'transactions', label: 'Transactions', icon: ArrowLeftRight, testId: 'nav-transactions' },
  { id: 'settings', label: 'Settings', icon: Settings, testId: 'nav-settings' },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activeSection,
  onNavigate,
  appName,
  libraryName,
  isOpen,
  onClose,
}) => {
  const handleSelect = (section: NavSection) => {
    onNavigate(section);
    onClose();
  };

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-950/50 backdrop-blur-[1px] lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        data-testid="sidebar"
        aria-label="Primary Navigation"
        className={`fixed inset-y-0 left-0 z-40 flex w-[260px] shrink-0 flex-col bg-[#0F172A] text-slate-200 border-r border-slate-800/80 transition-transform duration-200 ease-out lg:static lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between gap-3 border-b border-slate-800/90 px-5 py-5">
          <button
            type="button"
            onClick={() => handleSelect('dashboard')}
            data-testid="sidebar-brand"
            className="flex items-center gap-3 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 rounded-lg"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-blue-600 to-purple-600 text-white shadow-sm">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-5 w-5"
                aria-hidden="true"
              >
                <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />
                <path d="M8 7h6" />
                <path d="M8 11h8" />
              </svg>
            </div>
            <div className="min-w-0">
              <span className="block truncate text-base font-bold tracking-tight text-white">
                {appName || 'LibraFlow'}
              </span>
              <span className="block truncate text-xs text-slate-400">
                {libraryName || 'Central Academic Library'}
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation menu"
            data-testid="close-sidebar-btn"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4" aria-label="Library Sections">
          <ul className="space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeSection === item.id;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    data-testid={item.testId}
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => handleSelect(item.id)}
                    className={`flex w-full items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium whitespace-nowrap transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 ${
                      isActive
                        ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-sm'
                        : 'text-slate-300 hover:bg-slate-800/75 hover:text-white'
                    }`}
                  >
                    <Icon
                      className={`h-4 w-4 shrink-0 ${
                        isActive ? 'text-white' : 'text-slate-400'
                      }`}
                    />
                    <span className="truncate">{item.label}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="border-t border-slate-800/90 px-5 py-4">
          <p className="text-xs font-medium text-slate-400">Library Catalog Portal</p>
          <p className="mt-0.5 truncate text-xs text-slate-500">
            LocalStorage Persistence Active
          </p>
        </div>
      </aside>
    </>
  );
};
