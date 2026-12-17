import React from 'react';
import { BookPlus, BookUp2, Menu } from 'lucide-react';
import { NavSection } from '../types/library';

interface HeaderProps {
  activeSection: NavSection;
  libraryName: string;
  onOpenSidebar: () => void;
  onNavigate: (section: NavSection) => void;
}

const SECTION_META: Record<NavSection, { title: string; breadcrumb: string }> = {
  dashboard: { title: 'Dashboard', breadcrumb: 'Overview' },
  books: { title: 'All Books', breadcrumb: 'Catalog Management' },
  'add-book': { title: 'Add New Book', breadcrumb: 'Catalog Management' },
  'issue-book': { title: 'Issue Books', breadcrumb: 'Circulation' },
  'return-book': { title: 'Return Books', breadcrumb: 'Circulation' },
  students: { title: 'Students', breadcrumb: 'Member Directory' },
  transactions: { title: 'Transactions', breadcrumb: 'Circulation Ledger' },
  settings: { title: 'Settings', breadcrumb: 'System Preferences' },
};

export const Header: React.FC<HeaderProps> = ({
  activeSection,
  libraryName,
  onOpenSidebar,
  onNavigate,
}) => {
  const meta = SECTION_META[activeSection];

  return (
    <header
      data-testid="top-header"
      className="sticky top-0 z-20 flex items-center justify-between gap-4 border-b border-slate-200 bg-white/95 px-4 py-3.5 backdrop-blur-sm dark:border-slate-800 dark:bg-slate-900/95 sm:px-6 lg:px-8"
    >
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenSidebar}
          aria-label="Open navigation menu"
          data-testid="open-sidebar-btn"
          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="min-w-0">
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="truncate">{libraryName}</span>
            <span aria-hidden="true">/</span>
            <span className="whitespace-nowrap">{meta.breadcrumb}</span>
          </div>
          <h1
            data-testid="page-heading"
            className="truncate text-lg font-bold tracking-tight text-slate-900 dark:text-white sm:text-xl"
          >
            {meta.title}
          </h1>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2.5">
        {activeSection !== 'issue-book' && (
          <button
            type="button"
            onClick={() => onNavigate('issue-book')}
            data-testid="header-quick-issue-btn"
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 whitespace-nowrap transition-colors hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 sm:text-sm"
          >
            <BookUp2 className="h-4 w-4 text-purple-600 dark:text-purple-400" />
            <span>Issue Book</span>
          </button>
        )}

        {activeSection !== 'add-book' && (
          <button
            type="button"
            onClick={() => onNavigate('add-book')}
            data-testid="header-quick-add-book-btn"
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white whitespace-nowrap shadow-xs transition-colors hover:bg-blue-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 sm:text-sm"
          >
            <BookPlus className="h-4 w-4" />
            <span>Add New Book</span>
          </button>
        )}
      </div>
    </header>
  );
};
