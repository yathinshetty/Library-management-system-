export type BookStatus = 'Available' | 'Issued';

export type TransactionStatus = 'Issued' | 'Returned';

export type NavSection =
  | 'dashboard'
  | 'books'
  | 'add-book'
  | 'issue-book'
  | 'return-book'
  | 'students'
  | 'transactions'
  | 'settings';

export type ThemePreference = 'light' | 'dark';

export interface Book {
  id: string;
  title: string;
  author: string;
  category: string;
  publicationYear: number;
  isbn: string;
  status: BookStatus;
  addedAt: string;
}

export interface Student {
  id: string;
  name: string;
  email: string;
  department: string;
  createdAt: string;
}

export interface Transaction {
  id: string;
  bookId: string;
  bookTitle: string;
  studentId: string;
  studentName: string;
  issueDate: string;
  dueDate: string;
  returnDate: string | null;
  status: TransactionStatus;
  createdAt: string;
}

export interface LibrarySettings {
  appName: string;
  libraryName: string;
  librarianName: string;
  contactEmail: string;
  address: string;
  defaultLoanDays: number;
  theme: ThemePreference;
}

export const BOOK_CATEGORIES = [
  'Computer Science',
  'Software Engineering',
  'Database Systems',
  'Mathematics',
  'Artificial Intelligence',
  'Electronics',
  'Business & Management',
  'Literature',
  'Science',
  'History',
] as const;

export const STUDENT_DEPARTMENTS = [
  'Computer Science',
  'Information Technology',
  'Software Engineering',
  'Electronics & Communication',
  'Mechanical Engineering',
  'Mathematics',
  'Business Administration',
] as const;
