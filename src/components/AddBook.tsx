import React, { useState } from 'react';
import { AlertCircle, ArrowRight, BookPlus, CheckCircle2, X } from 'lucide-react';
import { Book, BOOK_CATEGORIES, NavSection } from '../types/library';

interface AddBookProps {
  existingBooks: Book[];
  onAddBook: (book: Book) => void;
  onNavigate: (section: NavSection) => void;
}

export const AddBook: React.FC<AddBookProps> = ({
  existingBooks,
  onAddBook,
  onNavigate,
}) => {
  const [bookId, setBookId] = useState('');
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [category, setCategory] = useState<string>(BOOK_CATEGORIES[0]);
  const [publicationYear, setPublicationYear] = useState('');
  const [isbn, setIsbn] = useState('');

  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const maxYear = new Date().getFullYear() + 1;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    const errors: Record<string, string> = {};
    const trimmedId = bookId.trim();
    const trimmedTitle = title.trim();
    const trimmedAuthor = author.trim();
    const trimmedCategory = category.trim();
    const trimmedYear = publicationYear.trim();
    const trimmedIsbn = isbn.trim();

    if (!trimmedId) errors.bookId = 'Book ID is required.';
    if (!trimmedTitle) errors.title = 'Book Title is required.';
    if (!trimmedAuthor) errors.author = 'Author Name is required.';
    if (!trimmedCategory) errors.category = 'Category is required.';
    if (!trimmedYear) errors.publicationYear = 'Publication Year is required.';
    if (!trimmedIsbn) errors.isbn = 'ISBN Number is required.';

    if (trimmedId) {
      const duplicate = existingBooks.some(
        (b) => b.id.toLowerCase() === trimmedId.toLowerCase()
      );
      if (duplicate) {
        errors.bookId = `Book ID "${trimmedId}" already exists. Please use a unique Book ID.`;
      }
    }

    if (trimmedYear) {
      const yearNum = Number(trimmedYear);
      if (!Number.isInteger(yearNum) || yearNum < 1450 || yearNum > maxYear) {
        errors.publicationYear = `Publication year must be an integer between 1450 and ${maxYear}.`;
      }
    }

    if (trimmedIsbn) {
      const cleanedIsbn = trimmedIsbn.replace(/[-\s]/g, '');
      if (!/^[0-9Xx]{10,13}$/.test(cleanedIsbn)) {
        errors.isbn = 'ISBN must contain 10 to 13 digits (hyphens allowed).';
      }
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      const firstError = Object.values(errors)[0];
      setErrorMessage(
        Object.keys(errors).length > 1
          ? `Please fix the highlighted form errors. ${firstError}`
          : firstError
      );
      return;
    }

    const newBook: Book = {
      id: trimmedId,
      title: trimmedTitle,
      author: trimmedAuthor,
      category: trimmedCategory,
      publicationYear: Number(trimmedYear),
      isbn: trimmedIsbn,
      status: 'Available',
      addedAt: new Date().toISOString(),
    };

    onAddBook(newBook);
    setFieldErrors({});
    setSuccessMessage(`Book "${newBook.title}" (${newBook.id}) added successfully.`);

    setBookId('');
    setTitle('');
    setAuthor('');
    setCategory(BOOK_CATEGORIES[0]);
    setPublicationYear('');
    setIsbn('');
  };

  const handleReset = () => {
    setBookId('');
    setTitle('');
    setAuthor('');
    setCategory(BOOK_CATEGORIES[0]);
    setPublicationYear('');
    setIsbn('');
    setFieldErrors({});
    setErrorMessage('');
    setSuccessMessage('');
  };

  return (
    <div data-testid="add-book-view" className="mx-auto max-w-3xl space-y-6">
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900 sm:p-6">
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-5 dark:border-slate-800">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Register New Book
            </h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Add a new book record to the library catalog. Every book requires a unique Book ID.
            </p>
          </div>
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400">
            <BookPlus className="h-5 w-5" aria-hidden="true" />
          </span>
        </div>

        <form
          onSubmit={handleSubmit}
          noValidate
          data-testid="add-book-form"
          className="mt-6 space-y-5"
        >
          {errorMessage && (
            <div
              role="alert"
              data-testid="add-book-error"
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
              data-testid="add-book-success"
              className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300"
            >
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{successMessage}</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onNavigate('books')}
                  data-testid="add-book-view-catalog-btn"
                  className="inline-flex items-center gap-1 font-semibold text-emerald-900 underline-offset-2 hover:underline dark:text-emerald-200"
                >
                  <span>View All Books</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setSuccessMessage('')}
                  aria-label="Dismiss notification"
                  className="rounded p-1 hover:bg-emerald-100 dark:hover:bg-emerald-900/60"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="book-id"
                className="block text-sm font-semibold text-slate-700 dark:text-slate-200"
              >
                Book ID <span className="text-red-600">*</span>
              </label>
              <input
                id="book-id"
                name="bookId"
                type="text"
                value={bookId}
                onChange={(e) => {
                  setBookId(e.target.value);
                  if (fieldErrors.bookId) {
                    setFieldErrors((prev) => ({ ...prev, bookId: '' }));
                  }
                }}
                placeholder="e.g. BK-109"
                data-testid="input-book-id"
                aria-invalid={Boolean(fieldErrors.bookId)}
                aria-describedby={fieldErrors.bookId ? 'error-book-id' : undefined}
                required
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 font-mono-tabular text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
              {fieldErrors.bookId && (
                <p id="error-book-id" className="mt-1 text-xs text-red-600 dark:text-red-400" data-testid="error-book-id">
                  {fieldErrors.bookId}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="book-isbn"
                className="block text-sm font-semibold text-slate-700 dark:text-slate-200"
              >
                ISBN Number <span className="text-red-600">*</span>
              </label>
              <input
                id="book-isbn"
                name="isbn"
                type="text"
                value={isbn}
                onChange={(e) => {
                  setIsbn(e.target.value);
                  if (fieldErrors.isbn) {
                    setFieldErrors((prev) => ({ ...prev, isbn: '' }));
                  }
                }}
                placeholder="e.g. 978-0-13-468599-1"
                data-testid="input-book-isbn"
                aria-invalid={Boolean(fieldErrors.isbn)}
                aria-describedby={fieldErrors.isbn ? 'error-book-isbn' : undefined}
                required
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 font-mono-tabular text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
              {fieldErrors.isbn && (
                <p id="error-book-isbn" className="mt-1 text-xs text-red-600 dark:text-red-400" data-testid="error-book-isbn">
                  {fieldErrors.isbn}
                </p>
              )}
            </div>
          </div>

          <div>
            <label
              htmlFor="book-title"
              className="block text-sm font-semibold text-slate-700 dark:text-slate-200"
            >
              Book Title <span className="text-red-600">*</span>
            </label>
            <input
              id="book-title"
              name="title"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (fieldErrors.title) {
                  setFieldErrors((prev) => ({ ...prev, title: '' }));
                }
              }}
              placeholder="e.g. Effective Java"
              data-testid="input-book-title"
              aria-invalid={Boolean(fieldErrors.title)}
              aria-describedby={fieldErrors.title ? 'error-book-title' : undefined}
              required
              className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
            {fieldErrors.title && (
              <p id="error-book-title" className="mt-1 text-xs text-red-600 dark:text-red-400" data-testid="error-book-title">
                {fieldErrors.title}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="book-author"
              className="block text-sm font-semibold text-slate-700 dark:text-slate-200"
            >
              Author Name <span className="text-red-600">*</span>
            </label>
            <input
              id="book-author"
              name="author"
              type="text"
              value={author}
              onChange={(e) => {
                setAuthor(e.target.value);
                if (fieldErrors.author) {
                  setFieldErrors((prev) => ({ ...prev, author: '' }));
                }
              }}
              placeholder="e.g. Joshua Bloch"
              data-testid="input-book-author"
              aria-invalid={Boolean(fieldErrors.author)}
              aria-describedby={fieldErrors.author ? 'error-book-author' : undefined}
              required
              className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
            {fieldErrors.author && (
              <p id="error-book-author" className="mt-1 text-xs text-red-600 dark:text-red-400" data-testid="error-book-author">
                {fieldErrors.author}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="book-category"
                className="block text-sm font-semibold text-slate-700 dark:text-slate-200"
              >
                Category <span className="text-red-600">*</span>
              </label>
              <select
                id="book-category"
                name="category"
                value={category}
                onChange={(e) => {
                  setCategory(e.target.value);
                  if (fieldErrors.category) {
                    setFieldErrors((prev) => ({ ...prev, category: '' }));
                  }
                }}
                data-testid="input-book-category"
                aria-invalid={Boolean(fieldErrors.category)}
                aria-describedby={fieldErrors.category ? 'error-book-category' : undefined}
                required
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              >
                {BOOK_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
              {fieldErrors.category && (
                <p id="error-book-category" className="mt-1 text-xs text-red-600 dark:text-red-400" data-testid="error-book-category">
                  {fieldErrors.category}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="book-year"
                className="block text-sm font-semibold text-slate-700 dark:text-slate-200"
              >
                Publication Year <span className="text-red-600">*</span>
              </label>
              <input
                id="book-year"
                name="publicationYear"
                type="number"
                min={1450}
                max={maxYear}
                value={publicationYear}
                onChange={(e) => {
                  setPublicationYear(e.target.value);
                  if (fieldErrors.publicationYear) {
                    setFieldErrors((prev) => ({ ...prev, publicationYear: '' }));
                  }
                }}
                placeholder={`e.g. ${new Date().getFullYear()}`}
                data-testid="input-book-year"
                aria-invalid={Boolean(fieldErrors.publicationYear)}
                aria-describedby={fieldErrors.publicationYear ? 'error-book-year' : undefined}
                required
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 font-mono-tabular text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
              {fieldErrors.publicationYear && (
                <p id="error-book-year" className="mt-1 text-xs text-red-600 dark:text-red-400" data-testid="error-book-year">
                  {fieldErrors.publicationYear}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-5 dark:border-slate-800">
            <button
              type="button"
              onClick={handleReset}
              data-testid="reset-add-book-btn"
              className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              Clear Form
            </button>
            <button
              type="submit"
              data-testid="submit-add-book-btn"
              className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs hover:from-blue-700 hover:to-purple-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            >
              <BookPlus className="h-4 w-4" aria-hidden="true" />
              <span>Add Book</span>
            </button>
          </div>
        </form>
      </section>
    </div>
  );
};
