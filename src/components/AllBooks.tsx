import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  Clock,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { Book, BOOK_CATEGORIES, NavSection } from '../types/library';

interface AllBooksProps {
  books: Book[];
  onUpdateBook: (updatedBook: Book) => void;
  onDeleteBook: (bookId: string) => void;
  onNavigate: (section: NavSection) => void;
}

export const AllBooks: React.FC<AllBooksProps> = ({
  books,
  onUpdateBook,
  onDeleteBook,
  onNavigate,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [availabilityFilter, setAvailabilityFilter] = useState('All');

  const [editingBook, setEditingBook] = useState<Book | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editAuthor, setEditAuthor] = useState('');
  const [editCategory, setEditCategory] = useState('');
  const [editYear, setEditYear] = useState('');
  const [editIsbn, setEditIsbn] = useState('');
  const [editError, setEditError] = useState('');

  const [deletingBook, setDeletingBook] = useState<Book | null>(null);
  const [actionSuccess, setActionSuccess] = useState('');

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (editingBook) setEditingBook(null);
        if (deletingBook) setDeletingBook(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [editingBook, deletingBook]);

  const availableCategories = useMemo(() => {
    const set = new Set<string>(BOOK_CATEGORIES);
    books.forEach((b) => set.add(b.category));
    return Array.from(set).sort();
  }, [books]);

  const filteredBooks = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return books.filter((book) => {
      const matchesSearch =
        !query ||
        book.id.toLowerCase().includes(query) ||
        book.title.toLowerCase().includes(query) ||
        book.author.toLowerCase().includes(query);

      const matchesCategory =
        categoryFilter === 'All' || book.category === categoryFilter;

      const matchesAvailability =
        availabilityFilter === 'All' || book.status === availabilityFilter;

      return matchesSearch && matchesCategory && matchesAvailability;
    });
  }, [books, searchQuery, categoryFilter, availabilityFilter]);

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    categoryFilter !== 'All' ||
    availabilityFilter !== 'All';

  const handleClearFilters = () => {
    setSearchQuery('');
    setCategoryFilter('All');
    setAvailabilityFilter('All');
  };

  const openEditModal = (book: Book) => {
    setEditingBook(book);
    setEditTitle(book.title);
    setEditAuthor(book.author);
    setEditCategory(book.category);
    setEditYear(String(book.publicationYear));
    setEditIsbn(book.isbn);
    setEditError('');
    setActionSuccess('');
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBook) return;

    const trimmedTitle = editTitle.trim();
    const trimmedAuthor = editAuthor.trim();
    const trimmedCategory = editCategory.trim();
    const trimmedIsbn = editIsbn.trim();
    const yearNum = Number(editYear);
    const maxYear = new Date().getFullYear() + 1;

    if (!trimmedTitle || !trimmedAuthor || !trimmedCategory || !editYear.trim() || !trimmedIsbn) {
      setEditError('All book fields are required.');
      return;
    }

    if (!Number.isInteger(yearNum) || yearNum < 1450 || yearNum > maxYear) {
      setEditError(`Publication year must be a valid year between 1450 and ${maxYear}.`);
      return;
    }

    const cleanedIsbn = trimmedIsbn.replace(/[-\s]/g, '');
    if (!/^[0-9Xx]{10,13}$/.test(cleanedIsbn)) {
      setEditError('ISBN must contain 10 to 13 digits (hyphens allowed).');
      return;
    }

    onUpdateBook({
      ...editingBook,
      title: trimmedTitle,
      author: trimmedAuthor,
      category: trimmedCategory,
      publicationYear: yearNum,
      isbn: trimmedIsbn,
    });

    setActionSuccess(`Book "${trimmedTitle}" (${editingBook.id}) updated successfully.`);
    setEditingBook(null);
  };

  const handleConfirmDelete = () => {
    if (!deletingBook) return;
    onDeleteBook(deletingBook.id);
    setActionSuccess(`Book "${deletingBook.title}" (${deletingBook.id}) was removed from the catalog.`);
    setDeletingBook(null);
  };

  return (
    <div data-testid="all-books-view" className="space-y-5">
      {actionSuccess && (
        <div
          role="status"
          data-testid="books-action-success"
          className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300"
        >
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{actionSuccess}</span>
          </div>
          <button
            type="button"
            onClick={() => setActionSuccess('')}
            aria-label="Dismiss notification"
            className="rounded p-1 hover:bg-emerald-100 dark:hover:bg-emerald-900/60"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Search & Filters Toolbar */}
      <section
        aria-label="Search and filter books"
        className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900 sm:p-5"
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-12 md:items-end">
          <div className="md:col-span-5">
            <label
              htmlFor="books-search"
              className="block text-xs font-semibold text-slate-600 dark:text-slate-300"
            >
              Search Books
            </label>
            <div className="relative mt-1.5">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                id="books-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                data-testid="books-search-input"
                placeholder="Search by title, author, or Book ID..."
                className="w-full rounded-lg border border-slate-200 bg-white py-2 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:placeholder:text-slate-500"
              />
            </div>
          </div>

          <div className="md:col-span-3">
            <label
              htmlFor="books-category-filter"
              className="block text-xs font-semibold text-slate-600 dark:text-slate-300"
            >
              Category
            </label>
            <select
              id="books-category-filter"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              data-testid="books-category-filter"
              className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            >
              <option value="All">All Categories</option>
              {availableCategories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <label
              htmlFor="books-availability-filter"
              className="block text-xs font-semibold text-slate-600 dark:text-slate-300"
            >
              Availability
            </label>
            <select
              id="books-availability-filter"
              value={availabilityFilter}
              onChange={(e) => setAvailabilityFilter(e.target.value)}
              data-testid="books-availability-filter"
              className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            >
              <option value="All">All Status</option>
              <option value="Available">Available</option>
              <option value="Issued">Issued</option>
            </select>
          </div>

          <div className="flex items-center justify-end gap-2 md:col-span-2">
            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleClearFilters}
                data-testid="books-clear-filters"
                className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 whitespace-nowrap hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                Reset
              </button>
            )}
            <button
              type="button"
              onClick={() => onNavigate('add-book')}
              data-testid="books-add-button"
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-sm font-semibold text-white whitespace-nowrap hover:bg-blue-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Add Book</span>
            </button>
          </div>
        </div>
      </section>

      {/* Books Table */}
      <section
        aria-label="Books Catalog Table"
        className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5 dark:border-slate-800">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
            Catalog Inventory
          </h2>
          <span
            data-testid="books-count-label"
            className="text-xs text-slate-500 tabular-nums dark:text-slate-400"
          >
            Showing {filteredBooks.length} of {books.length} books
          </span>
        </div>

        {filteredBooks.length === 0 ? (
          <div
            data-testid="books-empty-state"
            className="flex flex-col items-center justify-center px-6 py-14 text-center"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400 dark:bg-slate-800">
              <BookOpen className="h-6 w-6" aria-hidden="true" />
            </div>
            <h3 className="mt-4 text-base font-semibold text-slate-900 dark:text-white">
              No books found
            </h3>
            <p className="mt-1 max-w-sm text-sm text-slate-500 dark:text-slate-400">
              {hasActiveFilters
                ? 'No books match your current search or filter criteria. Try adjusting or clearing your filters.'
                : 'Your library catalog is currently empty. Add your first book to get started.'}
            </p>
            {hasActiveFilters ? (
              <button
                type="button"
                onClick={handleClearFilters}
                data-testid="books-empty-clear-btn"
                className="mt-4 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                Clear Search &amp; Filters
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onNavigate('add-book')}
                className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
              >
                Add First Book
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table data-testid="books-table" className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-300">
                <tr>
                  <th scope="col" className="px-5 py-3.5 whitespace-nowrap">Book ID</th>
                  <th scope="col" className="px-5 py-3.5">Book Title</th>
                  <th scope="col" className="px-5 py-3.5">Author</th>
                  <th scope="col" className="px-5 py-3.5">Category</th>
                  <th scope="col" className="px-5 py-3.5 text-right whitespace-nowrap">
                    Publication Year
                  </th>
                  <th scope="col" className="px-5 py-3.5 whitespace-nowrap">
                    Availability Status
                  </th>
                  <th scope="col" className="px-5 py-3.5 text-right whitespace-nowrap">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredBooks.map((book) => (
                  <tr
                    key={book.id}
                    data-testid={`book-row-${book.id}`}
                    className="transition-colors hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                  >
                    <td className="px-5 py-3.5 font-mono-tabular text-xs font-semibold text-slate-700 whitespace-nowrap dark:text-slate-300">
                      {book.id}
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-slate-900 dark:text-white">
                        {book.title}
                      </p>
                      <p className="font-mono-tabular text-xs text-slate-500 dark:text-slate-400">
                        ISBN: {book.isbn}
                      </p>
                    </td>
                    <td className="px-5 py-3.5 text-slate-700 dark:text-slate-300">
                      {book.author}
                    </td>
                    <td className="px-5 py-3.5 text-slate-600 whitespace-nowrap dark:text-slate-300">
                      {book.category}
                    </td>
                    <td className="px-5 py-3.5 text-right font-mono-tabular text-slate-700 whitespace-nowrap dark:text-slate-300">
                      {book.publicationYear}
                    </td>
                    <td className="px-5 py-3.5 whitespace-nowrap">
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
                    <td className="px-5 py-3.5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => openEditModal(book)}
                          data-testid={`edit-book-${book.id}`}
                          aria-label={`Edit ${book.title}`}
                          className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:text-blue-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                        >
                          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingBook(book)}
                          data-testid={`delete-book-${book.id}`}
                          aria-label={`Delete ${book.title}`}
                          className="inline-flex items-center gap-1 rounded-md border border-red-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 dark:border-red-900/60 dark:bg-slate-800 dark:text-red-400 dark:hover:bg-red-950/40"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Edit Book Modal */}
      {editingBook && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-book-modal-title"
          data-testid="edit-book-modal"
        >
          <div className="w-full max-w-lg rounded-xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3.5 dark:border-slate-800">
              <h2
                id="edit-book-modal-title"
                className="text-lg font-bold text-slate-900 dark:text-white"
              >
                Edit Book Details
              </h2>
              <button
                type="button"
                onClick={() => setEditingBook(null)}
                aria-label="Close edit dialog"
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleEditSubmit} noValidate className="mt-4 space-y-4">
              {editError && (
                <div
                  role="alert"
                  data-testid="edit-book-error"
                  className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
                >
                  <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{editError}</span>
                </div>
              )}

              <div>
                <label
                  htmlFor="edit-book-id"
                  className="block text-xs font-semibold text-slate-600 dark:text-slate-300"
                >
                  Book ID
                </label>
                <input
                  id="edit-book-id"
                  type="text"
                  value={editingBook.id}
                  disabled
                  data-testid="edit-book-id-input"
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-100 px-3 py-2 font-mono-tabular text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400"
                />
              </div>

              <div>
                <label
                  htmlFor="edit-book-title"
                  className="block text-xs font-semibold text-slate-600 dark:text-slate-300"
                >
                  Book Title
                </label>
                <input
                  id="edit-book-title"
                  type="text"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  data-testid="edit-book-title-input"
                  required
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
              </div>

              <div>
                <label
                  htmlFor="edit-book-author"
                  className="block text-xs font-semibold text-slate-600 dark:text-slate-300"
                >
                  Author Name
                </label>
                <input
                  id="edit-book-author"
                  type="text"
                  value={editAuthor}
                  onChange={(e) => setEditAuthor(e.target.value)}
                  data-testid="edit-book-author-input"
                  required
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="edit-book-category"
                    className="block text-xs font-semibold text-slate-600 dark:text-slate-300"
                  >
                    Category
                  </label>
                  <select
                    id="edit-book-category"
                    value={editCategory}
                    onChange={(e) => setEditCategory(e.target.value)}
                    data-testid="edit-book-category-input"
                    className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  >
                    {availableCategories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="edit-book-year"
                    className="block text-xs font-semibold text-slate-600 dark:text-slate-300"
                  >
                    Publication Year
                  </label>
                  <input
                    id="edit-book-year"
                    type="number"
                    value={editYear}
                    onChange={(e) => setEditYear(e.target.value)}
                    data-testid="edit-book-year-input"
                    required
                    className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono-tabular text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="edit-book-isbn"
                  className="block text-xs font-semibold text-slate-600 dark:text-slate-300"
                >
                  ISBN Number
                </label>
                <input
                  id="edit-book-isbn"
                  type="text"
                  value={editIsbn}
                  onChange={(e) => setEditIsbn(e.target.value)}
                  data-testid="edit-book-isbn-input"
                  required
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono-tabular text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
              </div>

              <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setEditingBook(null)}
                  data-testid="cancel-edit-book-btn"
                  className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  data-testid="save-edit-book-btn"
                  className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletingBook && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-book-modal-title"
          data-testid="delete-book-modal"
        >
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900">
            <h2
              id="delete-book-modal-title"
              className="text-lg font-bold text-slate-900 dark:text-white"
            >
              Confirm Book Deletion
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              Are you sure you want to delete{' '}
              <strong className="text-slate-900 dark:text-white">{deletingBook.title}</strong> (
              <span className="font-mono-tabular">{deletingBook.id}</span>)?
            </p>
            {deletingBook.status === 'Issued' && (
              <p className="mt-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-300">
                Note: This book is currently marked as Issued. Deleting it will remove the record from the catalog.
              </p>
            )}

            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeletingBook(null)}
                data-testid="cancel-delete-book-btn"
                className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                data-testid="confirm-delete-book-btn"
                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
