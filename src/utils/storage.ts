import {
  INITIAL_BOOKS,
  INITIAL_SETTINGS,
  INITIAL_STUDENTS,
  INITIAL_TRANSACTIONS,
} from '../data/seedData';
import { Book, LibrarySettings, Student, Transaction } from '../types/library';

export const STORAGE_KEYS = {
  BOOKS: 'libraflow_books_v1',
  STUDENTS: 'libraflow_students_v1',
  TRANSACTIONS: 'libraflow_transactions_v1',
  SETTINGS: 'libraflow_settings_v1',
} as const;

function safeReadJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) {
      window.localStorage.setItem(key, JSON.stringify(fallback));
      return fallback;
    }
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWriteJson<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadBooks(): Book[] {
  return safeReadJson<Book[]>(STORAGE_KEYS.BOOKS, INITIAL_BOOKS);
}

export function saveBooks(books: Book[]): void {
  safeWriteJson(STORAGE_KEYS.BOOKS, books);
}

export function loadStudents(): Student[] {
  return safeReadJson<Student[]>(STORAGE_KEYS.STUDENTS, INITIAL_STUDENTS);
}

export function saveStudents(students: Student[]): void {
  safeWriteJson(STORAGE_KEYS.STUDENTS, students);
}

export function loadTransactions(): Transaction[] {
  return safeReadJson<Transaction[]>(STORAGE_KEYS.TRANSACTIONS, INITIAL_TRANSACTIONS);
}

export function saveTransactions(transactions: Transaction[]): void {
  safeWriteJson(STORAGE_KEYS.TRANSACTIONS, transactions);
}

export function loadSettings(): LibrarySettings {
  return safeReadJson<LibrarySettings>(STORAGE_KEYS.SETTINGS, INITIAL_SETTINGS);
}

export function saveSettings(settings: LibrarySettings): void {
  safeWriteJson(STORAGE_KEYS.SETTINGS, settings);
}

export function resetAllSampleData(): {
  books: Book[];
  students: Student[];
  transactions: Transaction[];
  settings: LibrarySettings;
} {
  saveBooks(INITIAL_BOOKS);
  saveStudents(INITIAL_STUDENTS);
  saveTransactions(INITIAL_TRANSACTIONS);
  saveSettings(INITIAL_SETTINGS);
  return {
    books: INITIAL_BOOKS,
    students: INITIAL_STUDENTS,
    transactions: INITIAL_TRANSACTIONS,
    settings: INITIAL_SETTINGS,
  };
}

export function getTodayDateString(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function addDaysToDateString(dateStr: string, days: number): string {
  const parts = dateStr.split('-').map(Number);
  if (parts.length !== 3 || parts.some(isNaN)) {
    return getTodayDateString();
  }
  const date = new Date(parts[0], parts[1] - 1, parts[2]);
  date.setDate(date.getDate() + days);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function generateNextTransactionId(transactions: Transaction[]): string {
  let maxNum = 1000;
  for (const txn of transactions) {
    const match = txn.id.match(/^TXN-(\d+)$/i);
    if (match) {
      const parsed = parseInt(match[1], 10);
      if (!isNaN(parsed) && parsed > maxNum) {
        maxNum = parsed;
      }
    }
  }
  return `TXN-${maxNum + 1}`;
}
