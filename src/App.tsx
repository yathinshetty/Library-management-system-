import { useEffect, useState } from 'react';
import { AddBook } from './components/AddBook';
import { AllBooks } from './components/AllBooks';
import { Dashboard } from './components/Dashboard';
import { Header } from './components/Header';
import { IssueBook } from './components/IssueBook';
import { ReturnBook } from './components/ReturnBook';
import { Settings } from './components/Settings';
import { Sidebar } from './components/Sidebar';
import { Students } from './components/Students';
import { Transactions } from './components/Transactions';
import {
  Book,
  LibrarySettings,
  NavSection,
  Student,
  Transaction,
} from './types/library';
import {
  generateNextTransactionId,
  getTodayDateString,
  loadBooks,
  loadSettings,
  loadStudents,
  loadTransactions,
  resetAllSampleData,
  saveBooks,
  saveSettings,
  saveStudents,
  saveTransactions,
} from './utils/storage';

export default function App() {
  const [activeSection, setActiveSection] = useState<NavSection>('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const [books, setBooks] = useState<Book[]>(() => loadBooks());
  const [students, setStudents] = useState<Student[]>(() => loadStudents());
  const [transactions, setTransactions] = useState<Transaction[]>(() => loadTransactions());
  const [settings, setSettings] = useState<LibrarySettings>(() => loadSettings());

  useEffect(() => {
    saveBooks(books);
  }, [books]);

  useEffect(() => {
    saveStudents(students);
  }, [students]);

  useEffect(() => {
    saveTransactions(transactions);
  }, [transactions]);

  useEffect(() => {
    saveSettings(settings);
    document.title = `${settings.appName} — Library Management System`;
    if (settings.theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [settings]);

  const handleAddBook = (newBook: Book) => {
    setBooks((prev) => [newBook, ...prev]);
  };

  const handleUpdateBook = (updatedBook: Book) => {
    setBooks((prev) =>
      prev.map((book) => (book.id === updatedBook.id ? updatedBook : book))
    );
    setTransactions((prev) =>
      prev.map((txn) =>
        txn.bookId.toLowerCase() === updatedBook.id.toLowerCase()
          ? { ...txn, bookTitle: updatedBook.title }
          : txn
      )
    );
  };

  const handleDeleteBook = (bookId: string) => {
    setBooks((prev) => prev.filter((book) => book.id !== bookId));
  };

  const handleIssueBook = (payload: {
    studentId: string;
    studentName: string;
    bookId: string;
    issueDate: string;
    dueDate: string;
  }): { ok: boolean; error?: string; transactionId?: string; bookId?: string } => {
    const targetBook = books.find(
      (b) => b.id.toLowerCase() === payload.bookId.toLowerCase()
    );

    if (!targetBook) {
      return {
        ok: false,
        error: `Book ID "${payload.bookId}" was not found in the library catalog.`,
      };
    }

    if (targetBook.status !== 'Available') {
      return {
        ok: false,
        error: `Book "${targetBook.title}" (${targetBook.id}) is currently Issued and unavailable.`,
      };
    }

    const matchedStudent = students.find(
      (s) => s.id.toLowerCase() === payload.studentId.toLowerCase()
    );

    const txnId = generateNextTransactionId(transactions);
    const newTransaction: Transaction = {
      id: txnId,
      bookId: targetBook.id,
      bookTitle: targetBook.title,
      studentId: matchedStudent ? matchedStudent.id : payload.studentId,
      studentName: payload.studentName,
      issueDate: payload.issueDate,
      dueDate: payload.dueDate,
      returnDate: null,
      status: 'Issued',
      createdAt: new Date().toISOString(),
    };

    setBooks((prev) =>
      prev.map((b) => (b.id === targetBook.id ? { ...b, status: 'Available' } : b))
    );
    setTransactions((prev) => [newTransaction, ...prev]);

    return { ok: true, transactionId: txnId, bookId: targetBook.id };
  };

  const handleReturnBook = (
    bookId: string
  ): { ok: boolean; error?: string; transaction?: Transaction } => {
    const targetBook = books.find(
      (b) => b.id.toLowerCase() === bookId.toLowerCase()
    );

    if (!targetBook) {
      return {
        ok: false,
        error: `Book ID "${bookId}" was not found in the library catalog.`,
      };
    }

    if (targetBook.status !== 'Issued') {
      return {
        ok: false,
        error: `Book "${targetBook.title}" (${targetBook.id}) is currently Available and has not been issued.`,
      };
    }

    const activeTxn = transactions.find(
      (t) =>
        t.bookId.toLowerCase() === targetBook.id.toLowerCase() &&
        t.status === 'Issued'
    );

    if (!activeTxn) {
      return {
        ok: false,
        error: `No active issued transaction was found for Book ID "${targetBook.id}".`,
      };
    }

    const returnDate = getTodayDateString();
    const updatedTransaction: Transaction = {
      ...activeTxn,
      returnDate,
      status: 'Returned',
    };

    setBooks((prev) =>
      prev.map((b) => (b.id === targetBook.id ? { ...b, status: 'Available' } : b))
    );
    setTransactions((prev) =>
      prev.map((t) => (t.id === activeTxn.id ? updatedTransaction : t))
    );

    return { ok: true, transaction: updatedTransaction };
  };

  const handleAddStudent = (newStudent: Student) => {
    setStudents((prev) => [newStudent, ...prev]);
  };

  const handleUpdateStudent = (updatedStudent: Student) => {
    setStudents((prev) =>
      prev.map((s) => (s.id === updatedStudent.id ? updatedStudent : s))
    );
    setTransactions((prev) =>
      prev.map((txn) =>
        txn.studentId.toLowerCase() === updatedStudent.id.toLowerCase()
          ? { ...txn, studentName: updatedStudent.name }
          : txn
      )
    );
  };

  const handleDeleteStudent = (studentId: string) => {
    setStudents((prev) => prev.filter((s) => s.id !== studentId));
  };

  const handleResetSampleData = () => {
    const restored = resetAllSampleData();
    setBooks(restored.books);
    setStudents(restored.students);
    setTransactions(restored.transactions);
    setSettings(restored.settings);
  };

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <Sidebar
        activeSection={activeSection}
        onNavigate={setActiveSection}
        appName={settings.appName}
        libraryName={settings.libraryName}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Header
          activeSection={activeSection}
          libraryName={settings.libraryName}
          onOpenSidebar={() => setIsSidebarOpen(true)}
          onNavigate={setActiveSection}
        />

        <main
          id="main-content"
          data-testid="main-content"
          className="mx-auto w-full max-w-[1360px] flex-1 px-4 py-6 sm:px-6 lg:px-8"
        >
          {activeSection === 'dashboard' && (
            <Dashboard
              books={books}
              students={students}
              transactions={transactions}
              onNavigate={setActiveSection}
            />
          )}

          {activeSection === 'books' && (
            <AllBooks
              books={books}
              onUpdateBook={handleUpdateBook}
              onDeleteBook={handleDeleteBook}
              onNavigate={setActiveSection}
            />
          )}

          {activeSection === 'add-book' && (
            <AddBook
              existingBooks={books}
              onAddBook={handleAddBook}
              onNavigate={setActiveSection}
            />
          )}

          {activeSection === 'issue-book' && (
            <IssueBook
              books={books}
              students={students}
              defaultLoanDays={settings.defaultLoanDays}
              onIssueBook={handleIssueBook}
            />
          )}

          {activeSection === 'return-book' && (
            <ReturnBook
              books={books}
              transactions={transactions}
              onReturnBook={handleReturnBook}
            />
          )}

          {activeSection === 'students' && (
            <Students
              students={students}
              transactions={transactions}
              onAddStudent={handleAddStudent}
              onUpdateStudent={handleUpdateStudent}
              onDeleteStudent={handleDeleteStudent}
            />
          )}

          {activeSection === 'transactions' && (
            <Transactions transactions={transactions} />
          )}

          {activeSection === 'settings' && (
            <Settings
              settings={settings}
              onUpdateSettings={setSettings}
              onResetSampleData={handleResetSampleData}
            />
          )}
        </main>
      </div>
    </div>
  );
}
