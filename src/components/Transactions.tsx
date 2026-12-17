import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeftRight,
  CheckCircle2,
  Clock,
  Search,
} from 'lucide-react';
import { Transaction } from '../types/library';
import { getTodayDateString } from '../utils/storage';

interface TransactionsProps {
  transactions: Transaction[];
}

export const Transactions: React.FC<TransactionsProps> = ({ transactions }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Issued' | 'Returned'>('All');
  const today = getTodayDateString();

  const filteredTransactions = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return [...transactions]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .filter((txn) => {
        const matchesSearch =
          !query ||
          txn.id.toLowerCase().includes(query) ||
          txn.studentName.toLowerCase().includes(query) ||
          txn.studentId.toLowerCase().includes(query) ||
          txn.bookTitle.toLowerCase().includes(query) ||
          txn.bookId.toLowerCase().includes(query);

        const matchesStatus = statusFilter === 'All' || txn.status === statusFilter;

        return matchesSearch && matchesStatus;
      });
  }, [transactions, searchQuery, statusFilter]);

  const hasActiveFilters = searchQuery.trim() !== '' || statusFilter !== 'All';

  return (
    <div data-testid="transactions-view" className="space-y-5">
      {/* Search & Status Filter */}
      <section
        aria-label="Filter transactions"
        className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900 sm:p-5"
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-12 md:items-end">
          <div className="md:col-span-7">
            <label
              htmlFor="transactions-search"
              className="block text-xs font-semibold text-slate-600 dark:text-slate-300"
            >
              Search Transactions
            </label>
            <div className="relative mt-1.5">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                id="transactions-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by Transaction ID, student, or book..."
                data-testid="transactions-search-input"
                className="w-full rounded-lg border border-slate-200 bg-white py-2 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>
          </div>

          <div className="md:col-span-3">
            <label
              htmlFor="transactions-status-filter"
              className="block text-xs font-semibold text-slate-600 dark:text-slate-300"
            >
              Transaction Status
            </label>
            <select
              id="transactions-status-filter"
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as 'All' | 'Issued' | 'Returned')
              }
              data-testid="transactions-status-filter"
              className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            >
              <option value="All">All Statuses</option>
              <option value="Issued">Issued</option>
              <option value="Returned">Returned</option>
            </select>
          </div>

          <div className="flex items-center justify-end md:col-span-2">
            {hasActiveFilters && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setStatusFilter('All');
                }}
                data-testid="transactions-clear-filters"
                className="rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                Clear Filters
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Transactions Table */}
      <section
        aria-label="Transaction History Table"
        className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5 dark:border-slate-800">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
            Circulation History
          </h2>
          <span
            data-testid="transactions-count-label"
            className="text-xs text-slate-500 tabular-nums dark:text-slate-400"
          >
            Showing {filteredTransactions.length} of {transactions.length} transactions
          </span>
        </div>

        {filteredTransactions.length === 0 ? (
          <div
            data-testid="transactions-empty"
            className="flex flex-col items-center justify-center px-6 py-14 text-center"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400 dark:bg-slate-800">
              <ArrowLeftRight className="h-6 w-6" aria-hidden="true" />
            </div>
            <h3 className="mt-4 text-base font-semibold text-slate-900 dark:text-white">
              No transactions found
            </h3>
            <p className="mt-1 max-w-sm text-sm text-slate-500 dark:text-slate-400">
              {hasActiveFilters
                ? 'No transaction records match your search or status filter.'
                : 'Circulation transactions will appear here once books are issued.'}
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setStatusFilter('All');
                }}
                data-testid="transactions-empty-clear-btn"
                className="mt-4 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                Clear Search &amp; Filters
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table data-testid="transactions-table" className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-300">
                <tr>
                  <th scope="col" className="px-5 py-3.5 whitespace-nowrap">Transaction ID</th>
                  <th scope="col" className="px-5 py-3.5">Student Name</th>
                  <th scope="col" className="px-5 py-3.5">Book Title</th>
                  <th scope="col" className="px-5 py-3.5 whitespace-nowrap">Issue Date</th>
                  <th scope="col" className="px-5 py-3.5 whitespace-nowrap">Due Date</th>
                  <th scope="col" className="px-5 py-3.5 whitespace-nowrap">Return Date</th>
                  <th scope="col" className="px-5 py-3.5 text-right whitespace-nowrap">
                    Transaction Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredTransactions.map((txn) => {
                  const isOverdue = txn.status === 'Issued' && txn.dueDate < today;
                  return (
                    <tr
                      key={txn.id}
                      data-testid={`transaction-row-${txn.id}`}
                      className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                    >
                      <td className="px-5 py-3.5 font-mono-tabular text-xs font-semibold text-slate-700 whitespace-nowrap dark:text-slate-300">
                        {txn.id}
                      </td>
                      <td className="px-5 py-3.5">
                        <p className="font-medium text-slate-900 dark:text-white">
                          {txn.studentName}
                        </p>
                        <p className="font-mono-tabular text-xs text-slate-500 dark:text-slate-400">
                          {txn.studentId}
                        </p>
                      </td>
                      <td className="px-5 py-3.5">
                        <p className="font-medium text-slate-900 dark:text-white">
                          {txn.bookTitle}
                        </p>
                        <p className="font-mono-tabular text-xs text-slate-500 dark:text-slate-400">
                          {txn.bookId}
                        </p>
                      </td>
                      <td className="px-5 py-3.5 font-mono-tabular text-xs text-slate-600 whitespace-nowrap dark:text-slate-300">
                        {txn.issueDate}
                      </td>
                      <td className="px-5 py-3.5 font-mono-tabular text-xs text-slate-600 whitespace-nowrap dark:text-slate-300">
                        {txn.dueDate}
                      </td>
                      <td className="px-5 py-3.5 font-mono-tabular text-xs text-slate-600 whitespace-nowrap dark:text-slate-300">
                        {txn.returnDate || '—'}
                      </td>
                      <td className="px-5 py-3.5 text-right whitespace-nowrap">
                        {txn.status === 'Returned' ? (
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                            Returned
                          </span>
                        ) : isOverdue ? (
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-700 dark:text-red-400">
                            <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                            Issued (Overdue)
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-purple-700 dark:text-purple-400">
                            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                            Issued
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
