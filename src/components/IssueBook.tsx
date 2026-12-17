import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  BookUp2,
  CheckCircle2,
  Clock,
  X,
} from 'lucide-react';
import { Book, Student } from '../types/library';
import { addDaysToDateString, getTodayDateString } from '../utils/storage';

interface IssueBookProps {
  books: Book[];
  students: Student[];
  defaultLoanDays: number;
  onIssueBook: (payload: {
    studentId: string;
    studentName: string;
    bookId: string;
    issueDate: string;
    dueDate: string;
  }) => { ok: boolean; error?: string; transactionId?: string; bookId?: string };
}

export const IssueBook: React.FC<IssueBookProps> = ({
  books,
  students,
  defaultLoanDays,
  onIssueBook,
}) => {
  const today = getTodayDateString();
  const [studentId, setStudentId] = useState('');
  const [studentName, setStudentName] = useState('');
  const [bookId, setBookId] = useState('');
  const [issueDate, setIssueDate] = useState(today);
  const [dueDate, setDueDate] = useState(addDaysToDateString(today, defaultLoanDays));

  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const availableBooks = useMemo(
    () => books.filter((b) => b.status === 'Available'),
    [books]
  );

  const handleStudentIdChange = (value: string) => {
    setStudentId(value);
    const matchedStudent = students.find(
      (s) => s.id.toLowerCase() === value.trim().toLowerCase()
    );
    if (matchedStudent) {
      setStudentName(matchedStudent.name);
    }
  };

  const handleIssueDateChange = (value: string) => {
    setIssueDate(value);
    if (value) {
      setDueDate(addDaysToDateString(value, defaultLoanDays));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    const trimmedStudentId = studentId.trim();
    const trimmedStudentName = studentName.trim();
    const trimmedBookId = bookId.trim();

    if (!trimmedStudentId || !trimmedStudentName || !trimmedBookId || !issueDate || !dueDate) {
      setErrorMessage('All fields (Student ID, Student Name, Book ID, Issue Date, and Due Date) are required.');
      return;
    }

    if (dueDate < issueDate) {
      setErrorMessage('Due Date cannot be earlier than the Issue Date.');
      return;
    }

    const result = onIssueBook({
      studentId: trimmedStudentId,
      studentName: trimmedStudentName,
      bookId: trimmedBookId,
      issueDate,
      dueDate,
    });

    if (!result.ok) {
      setErrorMessage(result.error || 'Unable to issue book.');
      return;
    }

    setSuccessMessage(
      `Book ${result.bookId || trimmedBookId} issued to ${trimmedStudentName} (${trimmedStudentId}). Transaction ID: ${result.transactionId}.`
    );
    setBookId('');
  };

  return (
    <div data-testid="issue-book-view" className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Issue Book Form */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900 sm:p-6 lg:col-span-7">
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4 dark:border-slate-800">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Issue Book to Student
            </h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Only books with status Available can be issued. Entering a registered Student ID auto-fills the student name.
            </p>
          </div>
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-purple-50 text-purple-600 dark:bg-purple-950/60 dark:text-purple-400">
            <BookUp2 className="h-5 w-5" aria-hidden="true" />
          </span>
        </div>

        <form
          onSubmit={handleSubmit}
          noValidate
          data-testid="issue-book-form"
          className="mt-6 space-y-5"
        >
          {errorMessage && (
            <div
              role="alert"
              data-testid="issue-book-error"
              className="flex items-start justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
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
              data-testid="issue-book-success"
              className="flex items-start justify-between gap-3 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300"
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

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="issue-student-id"
                className="block text-sm font-semibold text-slate-700 dark:text-slate-200"
              >
                Student ID <span className="text-red-600">*</span>
              </label>
              <input
                id="issue-student-id"
                name="studentId"
                type="text"
                list="students-id-suggestions"
                value={studentId}
                onChange={(e) => handleStudentIdChange(e.target.value)}
                placeholder="e.g. ST-2024-001"
                data-testid="input-issue-student-id"
                required
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 font-mono-tabular text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
              <datalist id="students-id-suggestions">
                {students.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.department})
                  </option>
                ))}
              </datalist>
            </div>

            <div>
              <label
                htmlFor="issue-student-name"
                className="block text-sm font-semibold text-slate-700 dark:text-slate-200"
              >
                Student Name <span className="text-red-600">*</span>
              </label>
              <input
                id="issue-student-name"
                name="studentName"
                type="text"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                placeholder="e.g. Aarav Sharma"
                data-testid="input-issue-student-name"
                required
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="issue-book-id"
              className="block text-sm font-semibold text-slate-700 dark:text-slate-200"
            >
              Book ID <span className="text-red-600">*</span>
            </label>
            <input
              id="issue-book-id"
              name="bookId"
              type="text"
              list="books-id-suggestions"
              value={bookId}
              onChange={(e) => setBookId(e.target.value)}
              placeholder="e.g. BK-101"
              data-testid="input-issue-book-id"
              required
              className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 font-mono-tabular text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
            <datalist id="books-id-suggestions">
              {books.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.title} ({b.status})
                </option>
              ))}
            </datalist>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="issue-date"
                className="block text-sm font-semibold text-slate-700 dark:text-slate-200"
              >
                Issue Date <span className="text-red-600">*</span>
              </label>
              <input
                id="issue-date"
                name="issueDate"
                type="date"
                value={issueDate}
                onChange={(e) => handleIssueDateChange(e.target.value)}
                data-testid="input-issue-date"
                required
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 font-mono-tabular text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>

            <div>
              <label
                htmlFor="due-date"
                className="block text-sm font-semibold text-slate-700 dark:text-slate-200"
              >
                Due Date <span className="text-red-600">*</span>
              </label>
              <input
                id="due-date"
                name="dueDate"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                data-testid="input-due-date"
                required
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 font-mono-tabular text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-5 dark:border-slate-800">
            <button
              type="button"
              onClick={() => {
                setStudentId('');
                setStudentName('');
                setBookId('');
                setIssueDate(today);
                setDueDate(addDaysToDateString(today, defaultLoanDays));
                setErrorMessage('');
                setSuccessMessage('');
              }}
              data-testid="reset-issue-book-btn"
              className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              Reset
            </button>
            <button
              type="submit"
              data-testid="submit-issue-book-btn"
              className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs hover:from-blue-700 hover:to-purple-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            >
              <BookUp2 className="h-4 w-4" aria-hidden="true" />
              <span>Issue Book</span>
            </button>
          </div>
        </form>
      </section>

      {/* Catalog Quick Pick Reference */}
      <aside className="rounded-xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900 lg:col-span-5">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 dark:border-slate-800">
          <div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">
              Catalog Availability
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {availableBooks.length} available to issue
            </p>
          </div>
        </div>

        <div className="max-h-[460px] divide-y divide-slate-100 overflow-y-auto dark:divide-slate-800">
          {books.length === 0 ? (
            <p className="p-5 text-sm text-slate-500 dark:text-slate-400">
              No books in catalog.
            </p>
          ) : (
            books.map((book) => (
              <div
                key={book.id}
                className="flex items-center justify-between gap-3 px-5 py-3.5 hover:bg-slate-50/75 dark:hover:bg-slate-800/40"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono-tabular text-xs font-semibold text-slate-700 dark:text-slate-300">
                      {book.id}
                    </span>
                    <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">
                      ·
                    </span>
                    {book.status === 'Available' ? (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                        <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                        Available
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-purple-700 dark:text-purple-400">
                        <Clock className="h-3 w-3" aria-hidden="true" />
                        Issued
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 truncate text-sm font-medium text-slate-900 dark:text-white">
                    {book.title}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setBookId(book.id)}
                  data-testid={`quick-select-book-${book.id}`}
                  aria-label={`Select book ${book.id}`}
                  className="shrink-0 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:text-blue-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                >
                  Select
                </button>
              </div>
            ))
          )}
        </div>
      </aside>
    </div>
  );
};
