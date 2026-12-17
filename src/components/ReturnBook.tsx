import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  BookDown,
  CheckCircle2,
  Search,
  X,
} from 'lucide-react';
import { Book, Transaction } from '../types/library';

interface ReturnBookProps {
  books: Book[];
  transactions: Transaction[];
  onReturnBook: (bookId: string) => { ok: boolean; error?: string; transaction?: Transaction };
}

export const ReturnBook: React.FC<ReturnBookProps> = ({
  books,
  transactions,
  onReturnBook,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [quickBookId, setQuickBookId] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const activeIssuedTransactions = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const issuedBookIds = new Set(
      books.filter((b) => b.status === 'Issued').map((b) => b.id.toLowerCase())
    );

    return transactions
      .filter(
        (txn) =>
          txn.status === 'Issued' && issuedBookIds.has(txn.bookId.toLowerCase())
      )
      .filter((txn) => {
        if (!query) return true;
        return (
          txn.bookId.toLowerCase().includes(query) ||
          txn.studentId.toLowerCase().includes(query) ||
          txn.bookTitle.toLowerCase().includes(query) ||
          txn.studentName.toLowerCase().includes(query) ||
          txn.id.toLowerCase().includes(query)
        );
      });
  }, [books, transactions, searchQuery]);

  const handleReturnAction = (bookId: string) => {
    setErrorMessage('');
    setSuccessMessage('');

    const trimmedId = bookId.trim();
    if (!trimmedId) {
      setErrorMessage('Please enter a Book ID to return.');
      return;
    }

    const result = onReturnBook(trimmedId);
    if (!result.ok) {
      setErrorMessage(result.error || 'Unable to return this book.');
      return;
    }

    setSuccessMessage(
      `Book "${result.transaction?.bookTitle}" (${result.transaction?.bookId}) returned successfully on ${result.transaction?.returnDate}.`
    );
    setQuickBookId('');
  };

  const handleQuickReturnSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleReturnAction(quickBookId);
  };

  return (
    <div data-testid="return-book-view" className="space-y-6">
      {errorMessage && (
        <div
          role="alert"
          data-testid="return-book-error"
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
          data-testid="return-book-success"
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

      {/* Search and Quick Return Controls */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <section
          aria-label="Search issued books"
          className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900 lg:col-span-6"
        >
          <label
            htmlFor="return-search"
            className="block text-sm font-semibold text-slate-700 dark:text-slate-200"
          >
            Search Currently Issued Books
          </label>
          <div className="relative mt-2">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              id="return-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search using Student ID or Book ID..."
              data-testid="return-search-input"
              className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>
        </section>

        <section
          aria-label="Quick return by Book ID"
          className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900 lg:col-span-6"
        >
          <form
            onSubmit={handleQuickReturnSubmit}
            noValidate
            data-testid="quick-return-form"
          >
            <label
              htmlFor="quick-return-book-id"
              className="block text-sm font-semibold text-slate-700 dark:text-slate-200"
            >
              Quick Return by Book ID
            </label>
            <div className="mt-2 flex items-center gap-2.5">
              <input
                id="quick-return-book-id"
                type="text"
                value={quickBookId}
                onChange={(e) => setQuickBookId(e.target.value)}
                placeholder="Enter Book ID (e.g. BK-103)"
                data-testid="input-return-book-id"
                className="flex-1 rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 font-mono-tabular text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
              <button
                type="submit"
                data-testid="quick-return-submit"
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white whitespace-nowrap hover:bg-blue-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
              >
                <BookDown className="h-4 w-4" aria-hidden="true" />
                <span>Return Book</span>
              </button>
            </div>
          </form>
        </section>
      </div>

      {/* Currently Issued Books Table */}
      <section
        aria-label="Currently Issued Books"
        className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 dark:border-slate-800">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Currently Issued Books
          </h2>
          <span
            data-testid="issued-books-count"
            className="text-xs text-slate-500 tabular-nums dark:text-slate-400"
          >
            {activeIssuedTransactions.length} active loans
          </span>
        </div>

        {activeIssuedTransactions.length === 0 ? (
          <div
            data-testid="return-books-empty"
            className="flex flex-col items-center justify-center px-6 py-14 text-center"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400 dark:bg-slate-800">
              <BookDown className="h-6 w-6" aria-hidden="true" />
            </div>
            <h3 className="mt-4 text-base font-semibold text-slate-900 dark:text-white">
              {searchQuery.trim() ? 'No matching issued books' : 'No active book loans'}
            </h3>
            <p className="mt-1 max-w-sm text-sm text-slate-500 dark:text-slate-400">
              {searchQuery.trim()
                ? 'No currently issued books match your Student ID or Book ID search.'
                : 'All books in the catalog are currently available on shelves.'}
            </p>
            {searchQuery.trim() && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                data-testid="return-clear-search-btn"
                className="mt-4 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                Clear Search
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table data-testid="return-books-table" className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-300">
                <tr>
                  <th scope="col" className="px-5 py-3.5 whitespace-nowrap">Transaction ID</th>
                  <th scope="col" className="px-5 py-3.5 whitespace-nowrap">Book ID</th>
                  <th scope="col" className="px-5 py-3.5">Book Title</th>
                  <th scope="col" className="px-5 py-3.5 whitespace-nowrap">Student ID</th>
                  <th scope="col" className="px-5 py-3.5">Student Name</th>
                  <th scope="col" className="px-5 py-3.5 whitespace-nowrap">Issue Date</th>
                  <th scope="col" className="px-5 py-3.5 whitespace-nowrap">Due Date</th>
                  <th scope="col" className="px-5 py-3.5 text-right whitespace-nowrap">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {activeIssuedTransactions.map((txn) => (
                  <tr
                    key={txn.id}
                    data-testid={`return-row-${txn.bookId}`}
                    className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                  >
                    <td className="px-5 py-3.5 font-mono-tabular text-xs font-medium text-slate-600 whitespace-nowrap dark:text-slate-400">
                      {txn.id}
                    </td>
                    <td className="px-5 py-3.5 font-mono-tabular text-xs font-semibold text-slate-800 whitespace-nowrap dark:text-slate-200">
                      {txn.bookId}
                    </td>
                    <td className="px-5 py-3.5 font-medium text-slate-900 dark:text-white">
                      {txn.bookTitle}
                    </td>
                    <td className="px-5 py-3.5 font-mono-tabular text-xs text-slate-700 whitespace-nowrap dark:text-slate-300">
                      {txn.studentId}
                    </td>
                    <td className="px-5 py-3.5 text-slate-700 dark:text-slate-300">
                      {txn.studentName}
                    </td>
                    <td className="px-5 py-3.5 font-mono-tabular text-xs text-slate-600 whitespace-nowrap dark:text-slate-400">
                      {txn.issueDate}
                    </td>
                    <td className="px-5 py-3.5 font-mono-tabular text-xs font-medium text-slate-700 whitespace-nowrap dark:text-slate-300">
                      {txn.dueDate}
                    </td>
                    <td className="px-5 py-3.5 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => handleReturnAction(txn.bookId)}
                        data-testid={`return-book-btn-${txn.bookId}`}
                        aria-label={`Return Book ${txn.bookTitle}`}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 px-3 py-1.5 text-xs font-semibold text-white whitespace-nowrap hover:from-blue-700 hover:to-purple-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                      >
                        <BookDown className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Return Book</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
