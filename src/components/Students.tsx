import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  Pencil,
  Plus,
  Search,
  Trash2,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { Student, STUDENT_DEPARTMENTS, Transaction } from '../types/library';

interface StudentsProps {
  students: Student[];
  transactions: Transaction[];
  onAddStudent: (student: Student) => void;
  onUpdateStudent: (student: Student) => void;
  onDeleteStudent: (studentId: string) => void;
}

export const Students: React.FC<StudentsProps> = ({
  students,
  transactions,
  onAddStudent,
  onUpdateStudent,
  onDeleteStudent,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('All');

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);

  const [studentId, setStudentId] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [department, setDepartment] = useState<string>(STUDENT_DEPARTMENTS[0]);
  const [formError, setFormError] = useState('');

  const [viewingStudent, setViewingStudent] = useState<Student | null>(null);
  const [deletingStudent, setDeletingStudent] = useState<Student | null>(null);
  const [actionSuccess, setActionSuccess] = useState('');

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isFormOpen) setIsFormOpen(false);
        if (viewingStudent) setViewingStudent(null);
        if (deletingStudent) setDeletingStudent(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isFormOpen, viewingStudent, deletingStudent]);

  const departmentsList = useMemo(() => {
    const set = new Set<string>(STUDENT_DEPARTMENTS);
    students.forEach((s) => set.add(s.department));
    return Array.from(set).sort();
  }, [students]);

  const activeLoansByStudent = useMemo(() => {
    const map: Record<string, number> = {};
    transactions.forEach((txn) => {
      if (txn.status === 'Issued') {
        const key = txn.studentId.toLowerCase();
        map[key] = (map[key] || 0) + 1;
      }
    });
    return map;
  }, [transactions]);

  const filteredStudents = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return students.filter((student) => {
      const matchesSearch =
        !query ||
        student.id.toLowerCase().includes(query) ||
        student.name.toLowerCase().includes(query) ||
        student.email.toLowerCase().includes(query) ||
        student.department.toLowerCase().includes(query);

      const matchesDepartment =
        departmentFilter === 'All' || student.department === departmentFilter;

      return matchesSearch && matchesDepartment;
    });
  }, [students, searchQuery, departmentFilter]);

  const openAddModal = () => {
    setEditingStudent(null);
    setStudentId('');
    setName('');
    setEmail('');
    setDepartment(STUDENT_DEPARTMENTS[0]);
    setFormError('');
    setActionSuccess('');
    setIsFormOpen(true);
  };

  const openEditModal = (student: Student) => {
    setEditingStudent(student);
    setStudentId(student.id);
    setName(student.name);
    setEmail(student.email);
    setDepartment(student.department);
    setFormError('');
    setActionSuccess('');
    setIsFormOpen(true);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    const trimmedId = studentId.trim();
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedDept = department.trim();

    if (!trimmedId || !trimmedName || !trimmedEmail || !trimmedDept) {
      setFormError('All student fields (Student ID, Student Name, Email, and Department) are required.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setFormError('Please enter a valid email address.');
      return;
    }

    if (!editingStudent) {
      const duplicate = students.some(
        (s) => s.id.toLowerCase() === trimmedId.toLowerCase()
      );
      if (duplicate) {
        setFormError(`Student ID "${trimmedId}" already exists. Duplicate Student IDs are not allowed.`);
        return;
      }

      onAddStudent({
        id: trimmedId,
        name: trimmedName,
        email: trimmedEmail,
        department: trimmedDept,
        createdAt: new Date().toISOString(),
      });
      setActionSuccess(`Student "${trimmedName}" (${trimmedId}) added successfully.`);
    } else {
      onUpdateStudent({
        ...editingStudent,
        name: trimmedName,
        email: trimmedEmail,
        department: trimmedDept,
      });
      setActionSuccess(`Student "${trimmedName}" (${editingStudent.id}) updated successfully.`);
    }

    setIsFormOpen(false);
  };

  const handleConfirmDelete = () => {
    if (!deletingStudent) return;
    onDeleteStudent(deletingStudent.id);
    setActionSuccess(`Student "${deletingStudent.name}" (${deletingStudent.id}) deleted.`);
    setDeletingStudent(null);
  };

  const viewingStudentTransactions = useMemo(() => {
    if (!viewingStudent) return [];
    return transactions.filter(
      (t) => t.studentId.toLowerCase() === viewingStudent.id.toLowerCase()
    );
  }, [viewingStudent, transactions]);

  return (
    <div data-testid="students-view" className="space-y-5">
      {actionSuccess && (
        <div
          role="status"
          data-testid="students-action-success"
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

      {/* Search & Action Bar */}
      <section
        aria-label="Search and filter students"
        className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900 sm:p-5"
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-12 md:items-end">
          <div className="md:col-span-6">
            <label
              htmlFor="students-search"
              className="block text-xs font-semibold text-slate-600 dark:text-slate-300"
            >
              Search Students
            </label>
            <div className="relative mt-1.5">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                id="students-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by Student ID, name, email, or department..."
                data-testid="students-search-input"
                className="w-full rounded-lg border border-slate-200 bg-white py-2 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>
          </div>

          <div className="md:col-span-3">
            <label
              htmlFor="students-department-filter"
              className="block text-xs font-semibold text-slate-600 dark:text-slate-300"
            >
              Department
            </label>
            <select
              id="students-department-filter"
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value)}
              data-testid="students-department-filter"
              className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            >
              <option value="All">All Departments</option>
              {departmentsList.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center justify-end md:col-span-3">
            <button
              type="button"
              onClick={openAddModal}
              data-testid="open-add-student-btn"
              className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 px-4 py-2 text-sm font-semibold text-white whitespace-nowrap shadow-xs hover:from-blue-700 hover:to-purple-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Add Student</span>
            </button>
          </div>
        </div>
      </section>

      {/* Students Table */}
      <section
        aria-label="Registered Students Table"
        className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5 dark:border-slate-800">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
            Student Directory
          </h2>
          <span
            data-testid="students-count-label"
            className="text-xs text-slate-500 tabular-nums dark:text-slate-400"
          >
            Showing {filteredStudents.length} of {students.length} students
          </span>
        </div>

        {filteredStudents.length === 0 ? (
          <div
            data-testid="students-empty-state"
            className="flex flex-col items-center justify-center px-6 py-14 text-center"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400 dark:bg-slate-800">
              <Users className="h-6 w-6" aria-hidden="true" />
            </div>
            <h3 className="mt-4 text-base font-semibold text-slate-900 dark:text-white">
              No students found
            </h3>
            <p className="mt-1 max-w-sm text-sm text-slate-500 dark:text-slate-400">
              {searchQuery.trim() || departmentFilter !== 'All'
                ? 'No registered students match your search or department filter.'
                : 'No students are registered yet. Add your first student member.'}
            </p>
            {searchQuery.trim() || departmentFilter !== 'All' ? (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setDepartmentFilter('All');
                }}
                data-testid="students-clear-filters-btn"
                className="mt-4 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                Clear Search &amp; Filters
              </button>
            ) : (
              <button
                type="button"
                onClick={openAddModal}
                className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
              >
                Add First Student
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table data-testid="students-table" className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-300">
                <tr>
                  <th scope="col" className="px-5 py-3.5 whitespace-nowrap">Student ID</th>
                  <th scope="col" className="px-5 py-3.5">Student Name</th>
                  <th scope="col" className="px-5 py-3.5">Email</th>
                  <th scope="col" className="px-5 py-3.5">Department</th>
                  <th scope="col" className="px-5 py-3.5 text-right whitespace-nowrap">
                    Active Loans
                  </th>
                  <th scope="col" className="px-5 py-3.5 text-right whitespace-nowrap">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredStudents.map((student) => {
                  const loanCount = activeLoansByStudent[student.id.toLowerCase()] || 0;
                  return (
                    <tr
                      key={student.id}
                      data-testid={`student-row-${student.id}`}
                      className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                    >
                      <td className="px-5 py-3.5 font-mono-tabular text-xs font-semibold text-slate-700 whitespace-nowrap dark:text-slate-300">
                        {student.id}
                      </td>
                      <td className="px-5 py-3.5 font-semibold text-slate-900 dark:text-white">
                        {student.name}
                      </td>
                      <td className="px-5 py-3.5 text-slate-600 dark:text-slate-300">
                        {student.email}
                      </td>
                      <td className="px-5 py-3.5 text-slate-600 whitespace-nowrap dark:text-slate-300">
                        {student.department}
                      </td>
                      <td className="px-5 py-3.5 text-right font-mono-tabular text-xs font-semibold text-slate-700 whitespace-nowrap dark:text-slate-300">
                        {loanCount}
                      </td>
                      <td className="px-5 py-3.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setViewingStudent(student)}
                            data-testid={`view-student-${student.id}`}
                            aria-label={`View ${student.name}`}
                            className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                          >
                            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>View</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditModal(student)}
                            data-testid={`edit-student-${student.id}`}
                            aria-label={`Edit ${student.name}`}
                            className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:text-blue-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                          >
                            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingStudent(student)}
                            data-testid={`delete-student-${student.id}`}
                            aria-label={`Delete ${student.name}`}
                            className="inline-flex items-center gap-1 rounded-md border border-red-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 dark:border-red-900/60 dark:bg-slate-800 dark:text-red-400 dark:hover:bg-red-950/40"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Delete</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Add / Edit Student Modal */}
      {isFormOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="student-form-modal-title"
          data-testid="student-form-modal"
        >
          <div className="w-full max-w-lg rounded-xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3.5 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <UserPlus className="h-5 w-5 text-blue-600" aria-hidden="true" />
                <h2
                  id="student-form-modal-title"
                  className="text-lg font-bold text-slate-900 dark:text-white"
                >
                  {editingStudent ? 'Edit Student Details' : 'Add New Student'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setIsFormOpen(false)}
                aria-label="Close student form"
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form
              onSubmit={handleFormSubmit}
              noValidate
              data-testid="student-form"
              className="mt-4 space-y-4"
            >
              {formError && (
                <div
                  role="alert"
                  data-testid="student-form-error"
                  className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{formError}</span>
                </div>
              )}

              <div>
                <label
                  htmlFor="student-id"
                  className="block text-xs font-semibold text-slate-600 dark:text-slate-300"
                >
                  Student ID <span className="text-red-600">*</span>
                </label>
                <input
                  id="student-id"
                  type="text"
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value)}
                  disabled={Boolean(editingStudent)}
                  placeholder="e.g. ST-2024-007"
                  data-testid="input-student-id"
                  required
                  className={`mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 font-mono-tabular text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 ${
                    editingStudent
                      ? 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                      : 'bg-white text-slate-900 dark:bg-slate-950 dark:text-white'
                  }`}
                />
              </div>

              <div>
                <label
                  htmlFor="student-name"
                  className="block text-xs font-semibold text-slate-600 dark:text-slate-300"
                >
                  Student Name <span className="text-red-600">*</span>
                </label>
                <input
                  id="student-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Kavya Menon"
                  data-testid="input-student-name"
                  required
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
              </div>

              <div>
                <label
                  htmlFor="student-email"
                  className="block text-xs font-semibold text-slate-600 dark:text-slate-300"
                >
                  Email <span className="text-red-600">*</span>
                </label>
                <input
                  id="student-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. kavya.menon@university.edu"
                  data-testid="input-student-email"
                  required
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
              </div>

              <div>
                <label
                  htmlFor="student-department"
                  className="block text-xs font-semibold text-slate-600 dark:text-slate-300"
                >
                  Department <span className="text-red-600">*</span>
                </label>
                <select
                  id="student-department"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  data-testid="input-student-department"
                  required
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                >
                  {departmentsList.map((dept) => (
                    <option key={dept} value={dept}>
                      {dept}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  data-testid="cancel-student-form-btn"
                  className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  data-testid="submit-student-form-btn"
                  className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                >
                  {editingStudent ? 'Save Changes' : 'Save Student'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Student Details Modal */}
      {viewingStudent && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="view-student-modal-title"
          data-testid="view-student-modal"
        >
          <div className="w-full max-w-xl rounded-xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3.5 dark:border-slate-800">
              <div>
                <h2
                  id="view-student-modal-title"
                  className="text-lg font-bold text-slate-900 dark:text-white"
                >
                  {viewingStudent.name}
                </h2>
                <p className="font-mono-tabular text-xs text-slate-500 dark:text-slate-400">
                  {viewingStudent.id} · {viewingStudent.department}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setViewingStudent(null)}
                aria-label="Close student details"
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 border-b border-slate-100 pb-4 text-sm sm:grid-cols-2 dark:border-slate-800">
              <div>
                <span className="block text-xs text-slate-500 dark:text-slate-400">Email</span>
                <span className="font-medium text-slate-900 dark:text-white">
                  {viewingStudent.email}
                </span>
              </div>
              <div>
                <span className="block text-xs text-slate-500 dark:text-slate-400">
                  Department
                </span>
                <span className="font-medium text-slate-900 dark:text-white">
                  {viewingStudent.department}
                </span>
              </div>
            </div>

            <div className="mt-4">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                Borrowing History ({viewingStudentTransactions.length})
              </h3>
              {viewingStudentTransactions.length === 0 ? (
                <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                  No borrowing records found for this student.
                </p>
              ) : (
                <div className="mt-2 max-h-56 overflow-y-auto divide-y divide-slate-100 rounded-lg border border-slate-200 dark:divide-slate-800 dark:border-slate-800">
                  {viewingStudentTransactions.map((txn) => (
                    <div
                      key={txn.id}
                      className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-slate-900 dark:text-white">
                          {txn.bookTitle}
                        </p>
                        <p className="font-mono-tabular text-slate-500 dark:text-slate-400">
                          {txn.id} · Issued {txn.issueDate} · Due {txn.dueDate}
                        </p>
                      </div>
                      <span
                        className={`shrink-0 font-semibold ${
                          txn.status === 'Returned'
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : 'text-purple-700 dark:text-purple-400'
                        }`}
                      >
                        {txn.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setViewingStudent(null)}
                data-testid="close-view-student-btn"
                className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 dark:bg-slate-700 dark:hover:bg-slate-600"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Student Confirmation Modal */}
      {deletingStudent && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-student-modal-title"
          data-testid="delete-student-modal"
        >
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900">
            <h2
              id="delete-student-modal-title"
              className="text-lg font-bold text-slate-900 dark:text-white"
            >
              Confirm Student Removal
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              Are you sure you want to remove{' '}
              <strong className="text-slate-900 dark:text-white">{deletingStudent.name}</strong> (
              <span className="font-mono-tabular">{deletingStudent.id}</span>) from the directory?
            </p>
            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeletingStudent(null)}
                data-testid="cancel-delete-student-btn"
                className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                data-testid="confirm-delete-student-btn"
                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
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
