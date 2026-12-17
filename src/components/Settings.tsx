import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Moon,
  RotateCcw,
  Save,
  Sun,
  X,
} from 'lucide-react';
import { LibrarySettings, ThemePreference } from '../types/library';

interface SettingsProps {
  settings: LibrarySettings;
  onUpdateSettings: (settings: LibrarySettings) => void;
  onResetSampleData: () => void;
}

export const Settings: React.FC<SettingsProps> = ({
  settings,
  onUpdateSettings,
  onResetSampleData,
}) => {
  const [appName, setAppName] = useState(settings.appName);
  const [libraryName, setLibraryName] = useState(settings.libraryName);
  const [librarianName, setLibrarianName] = useState(settings.librarianName);
  const [contactEmail, setContactEmail] = useState(settings.contactEmail);
  const [address, setAddress] = useState(settings.address);
  const [defaultLoanDays, setDefaultLoanDays] = useState(String(settings.defaultLoanDays));
  const [theme, setTheme] = useState<ThemePreference>(settings.theme);

  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);

  useEffect(() => {
    setAppName(settings.appName);
    setLibraryName(settings.libraryName);
    setLibrarianName(settings.librarianName);
    setContactEmail(settings.contactEmail);
    setAddress(settings.address);
    setDefaultLoanDays(String(settings.defaultLoanDays));
    setTheme(settings.theme);
  }, [settings]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isResetModalOpen) {
        setIsResetModalOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isResetModalOpen]);

  const handleThemeChange = (nextTheme: ThemePreference) => {
    setTheme(nextTheme);
    onUpdateSettings({
      ...settings,
      theme: nextTheme,
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    const trimmedApp = appName.trim();
    const trimmedLib = libraryName.trim();
    const trimmedLibrarian = librarianName.trim();
    const trimmedEmail = contactEmail.trim();
    const trimmedAddress = address.trim();
    const loanDaysNum = Number(defaultLoanDays);

    if (!trimmedApp || !trimmedLib || !trimmedLibrarian || !trimmedEmail || !trimmedAddress) {
      setErrorMessage('All application and library information fields are required.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setErrorMessage('Please enter a valid contact email address.');
      return;
    }

    if (!Number.isInteger(loanDaysNum) || loanDaysNum < 1 || loanDaysNum > 90) {
      setErrorMessage('Default loan duration must be between 1 and 90 days.');
      return;
    }

    onUpdateSettings({
      appName: trimmedApp,
      libraryName: trimmedLib,
      librarianName: trimmedLibrarian,
      contactEmail: trimmedEmail,
      address: trimmedAddress,
      defaultLoanDays: loanDaysNum,
      theme,
    });

    setSuccessMessage('Library settings saved successfully.');
  };

  const handleConfirmReset = () => {
    onResetSampleData();
    setIsResetModalOpen(false);
    setErrorMessage('');
    setSuccessMessage('Sample library catalog, students, transactions, and default settings have been restored.');
  };

  return (
    <div data-testid="settings-view" className="mx-auto max-w-3xl space-y-6">
      {errorMessage && (
        <div
          role="alert"
          data-testid="settings-error"
          className="flex items-start justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{errorMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => setErrorMessage('')}
            aria-label="Dismiss error"
            className="rounded p-1 hover:bg-red-100 dark:hover:bg-red-900/60"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {successMessage && (
        <div
          role="status"
          data-testid="settings-success"
          className="flex items-start justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300"
        >
          <div className="flex items-start gap-2.5">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{successMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => setSuccessMessage('')}
            aria-label="Dismiss notification"
            className="rounded p-1 hover:bg-emerald-100 dark:hover:bg-emerald-900/60"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* General & Library Information Settings */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="border-b border-slate-100 pb-4 dark:border-slate-800">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            Application &amp; Library Information
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Configure the branding, institution details, and display theme persisted in browser LocalStorage.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          noValidate
          data-testid="settings-form"
          className="mt-5 space-y-5"
        >
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="settings-app-name"
                className="block text-sm font-semibold text-slate-700 dark:text-slate-200"
              >
                Application Name
              </label>
              <input
                id="settings-app-name"
                type="text"
                value={appName}
                onChange={(e) => setAppName(e.target.value)}
                data-testid="input-settings-app-name"
                required
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>

            <div>
              <label
                htmlFor="settings-library-name"
                className="block text-sm font-semibold text-slate-700 dark:text-slate-200"
              >
                Library Name
              </label>
              <input
                id="settings-library-name"
                type="text"
                value={libraryName}
                onChange={(e) => setLibraryName(e.target.value)}
                data-testid="input-settings-library-name"
                required
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="settings-librarian-name"
                className="block text-sm font-semibold text-slate-700 dark:text-slate-200"
              >
                Chief Librarian
              </label>
              <input
                id="settings-librarian-name"
                type="text"
                value={librarianName}
                onChange={(e) => setLibrarianName(e.target.value)}
                data-testid="input-settings-librarian-name"
                required
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>

            <div>
              <label
                htmlFor="settings-contact-email"
                className="block text-sm font-semibold text-slate-700 dark:text-slate-200"
              >
                Contact Email
              </label>
              <input
                id="settings-contact-email"
                type="email"
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                data-testid="input-settings-contact-email"
                required
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label
                htmlFor="settings-address"
                className="block text-sm font-semibold text-slate-700 dark:text-slate-200"
              >
                Library Location
              </label>
              <input
                id="settings-address"
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                data-testid="input-settings-address"
                required
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>

            <div>
              <label
                htmlFor="settings-loan-days"
                className="block text-sm font-semibold text-slate-700 dark:text-slate-200"
              >
                Default Loan (Days)
              </label>
              <input
                id="settings-loan-days"
                type="number"
                min={1}
                max={90}
                value={defaultLoanDays}
                onChange={(e) => setDefaultLoanDays(e.target.value)}
                data-testid="input-settings-loan-days"
                required
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 font-mono-tabular text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>
          </div>

          <div>
            <span className="block text-sm font-semibold text-slate-700 dark:text-slate-200">
              Theme Preference
            </span>
            <div
              className="mt-2 inline-flex rounded-lg border border-slate-200 bg-slate-100 p-1 dark:border-slate-700 dark:bg-slate-800"
              role="group"
              aria-label="Theme preference"
            >
              <button
                type="button"
                onClick={() => handleThemeChange('light')}
                aria-pressed={theme === 'light'}
                data-testid="theme-light-btn"
                className={`inline-flex items-center gap-2 rounded-md px-3.5 py-1.5 text-sm font-medium transition-colors ${
                  theme === 'light'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                }`}
              >
                <Sun className="h-4 w-4" aria-hidden="true" />
                <span>Light</span>
              </button>
              <button
                type="button"
                onClick={() => handleThemeChange('dark')}
                aria-pressed={theme === 'dark'}
                data-testid="theme-dark-btn"
                className={`inline-flex items-center gap-2 rounded-md px-3.5 py-1.5 text-sm font-medium transition-colors ${
                  theme === 'dark'
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                }`}
              >
                <Moon className="h-4 w-4" aria-hidden="true" />
                <span>Dark</span>
              </button>
            </div>
          </div>

          <div className="flex justify-end border-t border-slate-100 pt-5 dark:border-slate-800">
            <button
              type="submit"
              data-testid="save-settings-btn"
              className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs hover:from-blue-700 hover:to-purple-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            >
              <Save className="h-4 w-4" aria-hidden="true" />
              <span>Save Settings</span>
            </button>
          </div>
        </form>
      </section>

      {/* Data Management */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Reset Sample Data
            </h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Restore the initial sample books, students, transactions, and default preferences.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsResetModalOpen(true)}
            data-testid="reset-sample-data-btn"
            className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-red-200 bg-white px-4 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 dark:border-red-900/60 dark:bg-slate-800 dark:text-red-400 dark:hover:bg-red-950/40"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Reset Sample Data</span>
          </button>
        </div>
      </section>

      {/* Reset Confirmation Modal */}
      {isResetModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-confirm-title"
          data-testid="reset-confirm-modal"
        >
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900">
            <h2
              id="reset-confirm-title"
              className="text-lg font-bold text-slate-900 dark:text-white"
            >
              Reset Library Data?
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              This will replace all current books, students, transactions, and settings in LocalStorage with the original sample dataset.
            </p>
            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setIsResetModalOpen(false)}
                data-testid="cancel-reset-btn"
                className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmReset}
                data-testid="confirm-reset-btn"
                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
              >
                Confirm Reset
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
