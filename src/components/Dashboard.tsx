import React from 'react';
import {
  ArrowRight,
  BookCheck,
  BookOpen,
  BookUp2,
  CheckCircle2,
  Clock,
  Users,
} from 'lucide-react';
import { Book, NavSection, Student, Transaction } from '../types/library';

interface DashboardProps {
  books: Book[];
  students: Student[];
  transactions: Transaction[];
  onNavigate: (section: NavSection) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  books,
  students,
  transactions,
  onNavigate,
}) => {
  const totalBooks = books.length;
  const availableBooks = books.filter((b) => b.status === 'Available').length;
  const issuedBooks = books.filter((b) => b.status === 'Issued').length;
  const totalStudents = students.length;

  const availablePct = totalBooks > 0 ? Math.round((availableBooks / totalBooks) * 100) : 0;
  const issuedPct = totalBooks > 0 ? 100 - availablePct : 0;

  const recentlyAddedBooks = [...books]
    .sort((a, b) => new Date(b.addedAt).getTime() - new Date(a.addedAt).getTime())
    .slice(0, 5);

  const issuedBookIds = new Set(
    books.filter((b) => b.status === 'Issued').map((b) => b.id.toLowerCase())
  );

  const recentlyIssuedTransactions = [...transactions]
    .filter((t) => t.status === 'Issued' && issuedBookIds.has(t.bookId.toLowerCase()))
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);

  const recentTransactions = [...transactions]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);

  const categoryCounts = books.reduce<Record<string, { total: number; available: number }>>(
    (acc, book) => {
      if (!acc[book.category]) {
        acc[book.category] = { total: 0, available: 0 };
      }
      acc[book.category].total += 1;
      if (book.status === 'Available') {
        acc[book.category].available += 1;
      }
      return acc;
    },
    {}
  );

  const topCategories = Object.entries(categoryCounts)
    .sort((a, b) => b[1].total - a[1].total)
    .slice(0, 5);

  return (
    <div data-testid="dashboard-view" className="space-y-6">
      {/* KPI Stat Cards */}
      <section aria-label="Library Summary Statistics" data-testid="dashboard-stats">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div
            data-testid="stat-total-books"
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
                Total Books
              </span>
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400">
                <BookOpen className="h-5 w-5" aria-hidden="true" />
              </span>
            </div>
            <p
              data-testid="stat-total-books-value"
              className="mt-3 text-3xl font-bold tracking-tight text-slate-900 tabular-nums dark:text-white"
            >
              {totalBooks}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Registered catalog titles
            </p>
          </div>

          <div
            data-testid="stat-available-books"
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
                Available Books
              </span>
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
                <BookCheck className="h-5 w-5" aria-hidden="true" />
              </span>
            </div>
            <p
              data-testid="stat-available-books-value"
              className="mt-3 text-3xl font-bold tracking-tight text-slate-900 tabular-nums dark:text-white"
            >
              {availableBooks}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Ready on shelves ({availablePct}%)
            </p>
          </div>

          <div
            data-testid="stat-issued-books"
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
                Issued Books
              </span>
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-purple-50 text-purple-600 dark:bg-purple-950/60 dark:text-purple-400">
                <BookUp2 className="h-5 w-5" aria-hidden="true" />
              </span>
            </div>
            <p
              data-testid="stat-issued-books-value"
              className="mt-3 text-3xl font-bold tracking-tight text-slate-900 tabular-nums dark:text-white"
            >
              {issuedBooks}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Currently borrowed ({issuedPct}%)
            </p>
          </div>

          <div
            data-testid="stat-total-students"
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
                Total Students
              </span>
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
                <Users className="h-5 w-5" aria-hidden="true" />
              </span>
            </div>
            <p
              data-testid="stat-total-students-value"
              className="mt-3 text-3xl font-bold tracking-tight text-slate-900 tabular-nums dark:text-white"
            >
              {totalStudents}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Active library members
            </p>
          </div>
        </div>
      </section>

      {/* Book Availability Overview & Recently Added Books */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section
          aria-labelledby="availability-overview-heading"
          data-testid="availability-overview"
          className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900 lg:col-span-5"
        >
          <div className="flex items-center justify-between gap-2">
            <h2
              id="availability-overview-heading"
              className="text-base font-semibold text-slate-900 dark:text-white"
            >
              Book Availability Overview
            </h2>
            <span className="text-xs font-medium text-slate-500 tabular-nums dark:text-slate-400">
              {totalBooks} total
            </span>
          </div>

          <div className="mt-5">
            <div className="flex items-center justify-between text-xs font-medium text-slate-600 dark:text-slate-300">
              <span>Available ({availableBooks})</span>
              <span>Issued ({issuedBooks})</span>
            </div>
            <div
              className="mt-2 flex h-3 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"
              role="img"
              aria-label={`${availablePct}% available, ${issuedPct}% issued`}
            >
              <div
                className="bg-blue-600 transition-all duration-300"
                style={{ width: `${availablePct}%` }}
              />
              <div
                className="bg-purple-600 transition-all duration-300"
                style={{ width: `${issuedPct}%` }}
              />
            </div>
            <div className="mt-2.5 flex items-center gap-5 text-xs text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-blue-600" aria-hidden="true" />
                Available: <strong className="tabular-nums text-slate-700 dark:text-slate-200">{availablePct}%</strong>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-purple-600" aria-hidden="true" />
                Issued: <strong className="tabular-nums text-slate-700 dark:text-slate-200">{issuedPct}%</strong>
              </span>
            </div>
          </div>

          <div className="mt-6 border-t border-slate-100 pt-5 dark:border-slate-800">
            <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200">
              Inventory by Category
            </h3>
            {topCategories.length === 0 ? (
              <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
                No books in catalog yet.
              </p>
            ) : (
              <ul className="mt-3 space-y-3">
                {topCategories.map(([category, counts]) => {
                  const pct = totalBooks > 0 ? Math.round((counts.total / totalBooks) * 100) : 0;
                  return (
                    <li key={category}>
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-slate-700 dark:text-slate-300">
                          {category}
                        </span>
                        <span className="text-slate-500 tabular-nums dark:text-slate-400">
                          {counts.available}/{counts.total} available
                        </span>
                      </div>
                      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-blue-600 to-purple-600"
                          style={{ width: `${Math.max(pct, 8)}%` }}
                        />
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </section>

        {/* Recently Added Books */}
        <section
          aria-labelledby="recent-added-heading"
          data-testid="recent-added-books"
          className="rounded-xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900 lg:col-span-7"
        >
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 dark:border-slate-800">
            <h2
              id="recent-added-heading"
              className="text-base font-semibold text-slate-900 dark:text-white"
            >
              Recently Added Books
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('books')}
              data-testid="dashboard-view-all-books"
              className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
            >
              <span>View all</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="overflow-x-auto">
            {recentlyAddedBooks.length === 0 ? (
              <div className="p-6 text-center text-sm text-slate-500 dark:text-slate-400">
                No books have been added yet.
              </div>
            ) : (
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-100 bg-slate-50/70 text-xs font-semibold text-slate-500 dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-400">
                  <tr>
                    <th scope="col" className="px-5 py-3">Book ID</th>
                    <th scope="col" className="px-5 py-3">Title &amp; Author</th>
                    <th scope="col" className="px-5 py-3">Category</th>
                    <th scope="col" className="px-5 py-3 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {recentlyAddedBooks.map((book) => (
                    <tr
                      key={book.id}
                      className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                    >
                      <td className="px-5 py-3 font-mono-tabular text-xs font-medium text-slate-700 dark:text-slate-300">
                        {book.id}
                      </td>
                      <td className="px-5 py-3">
                        <p className="font-medium text-slate-900 dark:text-white line-clamp-1">
                          {book.title}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {book.author}
                        </p>
                      </td>
                      <td className="px-5 py-3 text-xs text-slate-600 dark:text-slate-300 whitespace-nowrap">
                        {book.category}
                      </td>
                      <td className="px-5 py-3 text-right whitespace-nowrap">
                        {book.status === 'Available' ? (
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                            Available
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-purple-700 dark:text-purple-400">
                            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                            Issued
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </section>
      </div>

      {/* Recently Issued Books & Recent Transactions */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section
          aria-labelledby="recent-issued-heading"
          data-testid="recent-issued-books"
          className="rounded-xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900"
        >
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 dark:border-slate-800">
            <h2
              id="recent-issued-heading"
              className="text-base font-semibold text-slate-900 dark:text-white"
            >
              Recently Issued Books
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('return-book')}
              data-testid="dashboard-manage-returns"
              className="inline-flex items-center gap-1 text-xs font-semibold text-purple-600 hover:text-purple-700 dark:text-purple-400 dark:hover:text-purple-300"
            >
              <span>Process returns</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="overflow-x-auto">
            {recentlyIssuedTransactions.length === 0 ? (
              <div className="p-6 text-center text-sm text-slate-500 dark:text-slate-400">
                All catalog books are currently available.
              </div>
            ) : (
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-100 bg-slate-50/70 text-xs font-semibold text-slate-500 dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-400">
                  <tr>
                    <th scope="col" className="px-5 py-3">Book</th>
                    <th scope="col" className="px-5 py-3">Issued To</th>
                    <th scope="col" className="px-5 py-3 text-right">Due Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {recentlyIssuedTransactions.map((txn) => (
                    <tr
                      key={txn.id}
                      className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                    >
                      <td className="px-5 py-3">
                        <p className="font-medium text-slate-900 dark:text-white line-clamp-1">
                          {txn.bookTitle}
                        </p>
                        <p className="font-mono-tabular text-xs text-slate-500 dark:text-slate-400">
                          {txn.bookId}
                        </p>
                      </td>
                      <td className="px-5 py-3">
                        <p className="text-slate-800 dark:text-slate-200">{txn.studentName}</p>
                        <p className="font-mono-tabular text-xs text-slate-500 dark:text-slate-400">
                          {txn.studentId}
                        </p>
                      </td>
                      <td className="px-5 py-3 text-right font-mono-tabular text-xs font-medium text-slate-700 whitespace-nowrap dark:text-slate-300">
                        {txn.dueDate}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </section>

        <section
          aria-labelledby="recent-transactions-heading"
          data-testid="recent-transactions"
          className="rounded-xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900"
        >
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 dark:border-slate-800">
            <h2
              id="recent-transactions-heading"
              className="text-base font-semibold text-slate-900 dark:text-white"
            >
              Recent Transactions
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('transactions')}
              data-testid="dashboard-view-all-transactions"
              className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
            >
              <span>Full ledger</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="overflow-x-auto">
            {recentTransactions.length === 0 ? (
              <div className="p-6 text-center text-sm text-slate-500 dark:text-slate-400">
                No transactions recorded yet.
              </div>
            ) : (
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-100 bg-slate-50/70 text-xs font-semibold text-slate-500 dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-400">
                  <tr>
                    <th scope="col" className="px-5 py-3">TXN ID</th>
                    <th scope="col" className="px-5 py-3">Book &amp; Student</th>
                    <th scope="col" className="px-5 py-3 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {recentTransactions.map((txn) => (
                    <tr
                      key={txn.id}
                      className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                    >
                      <td className="px-5 py-3 font-mono-tabular text-xs font-medium text-slate-700 whitespace-nowrap dark:text-slate-300">
                        {txn.id}
                      </td>
                      <td className="px-5 py-3">
                        <p className="font-medium text-slate-900 dark:text-white line-clamp-1">
                          {txn.bookTitle}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {txn.studentName} · {txn.issueDate}
                        </p>
                      </td>
                      <td className="px-5 py-3 text-right whitespace-nowrap">
                        {txn.status === 'Returned' ? (
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                            Returned
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-purple-700 dark:text-purple-400">
                            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                            Issued
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
