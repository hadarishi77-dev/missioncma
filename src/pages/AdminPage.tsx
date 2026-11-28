import {
  CheckCircle2,
  Eye,
  FileUp,
  Lock,
  LogOut,
  Pencil,
  Trash2,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { PdfPreviewModal } from '../components/PdfPreviewModal';
import {
  deleteMaterial,
  fetchAuthSession,
  fetchMaterials,
  formatFileSize,
  formatShortDate,
  loginAdmin,
  logoutAdmin,
  setupInitialAdminPassword,
  updateMaterial,
  uploadMaterial,
} from '../lib/api';
import {
  ALL_SUBJECTS_BY_LEVEL,
  type MaterialRecord,
  type MaterialType,
  type StudyLevel,
} from '../types/cma';

const MAX_SIZE_BYTES = 25 * 1024 * 1024;
const LEVELS: StudyLevel[] = ['Foundation', 'Intermediate', 'Final'];
const MATERIAL_TYPES: MaterialType[] = ['Notes', 'RTP', 'MTP', 'Past Paper'];

export function AdminPage() {
  const [authLoading, setAuthLoading] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [needsSetup, setNeedsSetup] = useState(false);
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authSubmitting, setAuthSubmitting] = useState(false);

  const [materials, setMaterials] = useState<MaterialRecord[]>([]);
  const [listLoading, setListLoading] = useState(false);

  // Upload form state
  const [title, setTitle] = useState('');
  const [level, setLevel] = useState<StudyLevel>('Foundation');
  const [subject, setSubject] = useState(ALL_SUBJECTS_BY_LEVEL.Foundation[0]);
  const [type, setType] = useState<MaterialType>('Notes');
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadSuccess, setUploadSuccess] = useState<string | null>(null);

  // Edit / Preview / Delete state
  const [editing, setEditing] = useState<MaterialRecord | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editLevel, setEditLevel] = useState<StudyLevel>('Foundation');
  const [editSubject, setEditSubject] = useState('');
  const [editType, setEditType] = useState<MaterialType>('Notes');
  const [savingEdit, setSavingEdit] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [previewMaterial, setPreviewMaterial] = useState<MaterialRecord | null>(null);

  const loadMaterials = useCallback(async () => {
    setListLoading(true);
    try {
      const list = await fetchMaterials();
      setMaterials(list);
    } finally {
      setListLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAuthSession()
      .then((session) => {
        setAuthenticated(session.authenticated);
        setNeedsSetup(Boolean(session.needsSetup));
        if (session.authenticated) {
          void loadMaterials();
        }
      })
      .finally(() => setAuthLoading(false));
  }, [loadMaterials]);

  async function handleLoginSubmit(e: FormEvent) {
    e.preventDefault();
    setAuthError(null);
    setAuthSubmitting(true);
    try {
      if (needsSetup) {
        await setupInitialAdminPassword(password);
      } else {
        await loginAdmin(password);
      }
      setAuthenticated(true);
      setNeedsSetup(false);
      setPassword('');
      await loadMaterials();
    } catch (err) {
      setAuthError((err as Error).message);
    } finally {
      setAuthSubmitting(false);
    }
  }

  async function handleLogout() {
    await logoutAdmin();
    setAuthenticated(false);
    setMaterials([]);
  }

  function handleFileSelected(candidate: File | null) {
    setUploadError(null);
    setUploadSuccess(null);
    if (!candidate) {
      setFile(null);
      return;
    }
    const lowerName = candidate.name.toLowerCase();
    if (!lowerName.endsWith('.pdf') && candidate.type !== 'application/pdf') {
      setUploadError('Only PDF (.pdf) documents are allowed.');
      setFile(null);
      return;
    }
    if (candidate.size <= 0 || candidate.size > MAX_SIZE_BYTES) {
      setUploadError('File size must be greater than 0 and at most 25 MB.');
      setFile(null);
      return;
    }
    setFile(candidate);
  }

  async function handleUploadSubmit(e: FormEvent) {
    e.preventDefault();
    setUploadError(null);
    setUploadSuccess(null);

    if (!file) {
      setUploadError('Please choose a PDF file to upload.');
      return;
    }
    if (file.size > MAX_SIZE_BYTES) {
      setUploadError('PDF file exceeds the 25 MB maximum size limit.');
      return;
    }

    const formData = new FormData();
    formData.append('title', title.trim());
    formData.append('level', level);
    formData.append('subject', subject.trim());
    formData.append('type', type);
    formData.append('file', file);

    setUploading(true);
    try {
      const created = await uploadMaterial(formData);
      setMaterials((prev) => [created, ...prev]);
      setTitle('');
      setFile(null);
      setUploadSuccess(`Uploaded "${created.title}" successfully.`);
    } catch (err) {
      setUploadError((err as Error).message);
    } finally {
      setUploading(false);
    }
  }

  function openEditModal(item: MaterialRecord) {
    setEditing(item);
    setEditTitle(item.title);
    setEditLevel(item.level);
    setEditSubject(item.subject);
    setEditType(item.type);
    setEditError(null);
  }

  async function handleEditSave(e: FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setSavingEdit(true);
    setEditError(null);
    try {
      const updated = await updateMaterial(editing.id, {
        title: editTitle.trim(),
        level: editLevel,
        subject: editSubject.trim(),
        type: editType,
      });
      setMaterials((prev) => prev.map((m) => (m.id === updated.id ? updated : m)));
      setEditing(null);
    } catch (err) {
      setEditError((err as Error).message);
    } finally {
      setSavingEdit(false);
    }
  }

  async function handleDelete(item: MaterialRecord) {
    setDeletingId(item.id);
    try {
      await deleteMaterial(item.id);
      setMaterials((prev) => prev.filter((m) => m.id !== item.id));
    } catch (err) {
      setUploadError((err as Error).message);
    } finally {
      setDeletingId(null);
    }
  }

  if (authLoading) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center bg-[#F8FAFC] dark:bg-[#060E1F]">
        <p className="text-sm text-slate-600 dark:text-slate-300">Verifying administrator session...</p>
      </main>
    );
  }

  if (!authenticated) {
    return (
      <main className="flex min-h-[calc(100vh-12rem)] items-center justify-center bg-[#F5F8FD] px-4 py-16 dark:bg-[#050C1C]">
        <div className="w-full max-w-md rounded-xl border border-[#DCE4F2] bg-white p-8 shadow-sm dark:border-[#192B52] dark:bg-[#0A1733]">
          <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#0D47C7] text-white dark:bg-[#F5C438] dark:text-[#050C1C]">
            <Lock className="h-5 w-5" />
          </div>

          <h1 className="mt-4 font-serif-display text-2xl font-bold text-[#07142B] dark:text-[#F8FAFC]">
            {needsSetup ? 'Set Preview Admin Password' : 'Administrator Sign-In'}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {needsSetup
              ? 'No ADMIN_PASSWORD environment variable is set in this local preview. Claim a temporary password (min 8 characters) to test uploads.'
              : 'Enter the configured ADMIN_PASSWORD to upload, edit, or delete CMA study PDFs.'}
          </p>

          <form onSubmit={handleLoginSubmit} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="admin-password"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
              >
                Administrator Password
              </label>
              <input
                id="admin-password"
                type="password"
                required
                minLength={needsSetup ? 8 : 1}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={needsSetup ? 'Create 8+ character password' : 'Enter ADMIN_PASSWORD'}
                className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-[#F5F8FD] px-3.5 py-2.5 text-sm text-[#07142B] focus:border-[#0D47C7] focus:outline-none dark:border-[#1E335C] dark:bg-[#050C1C] dark:text-slate-100 dark:focus:border-[#F5C438]"
              />
            </div>

            {authError && (
              <p
                role="alert"
                className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-800 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-200"
              >
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={authSubmitting}
              className="w-full rounded-lg bg-[#0D47C7] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1D5CE6] disabled:opacity-60 dark:bg-[#F5C438] dark:text-[#050C1C] dark:hover:bg-[#FDE047]"
            >
              {authSubmitting
                ? 'Authenticating...'
                : needsSetup
                  ? 'Save Password & Enter Admin'
                  : 'Sign In to Admin'}
            </button>
          </form>

          <p className="mt-5 border-t border-[#DCE4F2] pt-4 text-xs text-slate-500 dark:border-[#192B52] dark:text-slate-400">
            Admin Help:{' '}
            <a
              href="mailto:cmahustle17@gmail.com"
              className="font-semibold text-[#0D47C7] hover:underline dark:text-[#F5C438]"
            >
              cmahustle17@gmail.com
            </a>
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-[calc(100vh-14rem)] bg-[#F5F8FD] py-12 dark:bg-[#050C1C]">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#DCE4F2] pb-6 dark:border-[#16274A]">
          <div>
            <p className="text-xs font-semibold tracking-wide text-[#0D47C7] dark:text-[#F5C438]">
              Study Library Manager · Admin Help: cmahustle17@gmail.com
            </p>
            <h1 className="mt-1 font-serif-display text-3xl font-bold text-[#07142B] dark:text-[#F8FAFC]">
              Mission CMA Admin Portal
            </h1>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-2 rounded-lg border border-[#CBD5E1] bg-white px-4 py-2 text-xs font-semibold text-[#07142B] transition-colors hover:border-[#0D47C7] dark:border-[#1E335C] dark:bg-[#0A1733] dark:text-slate-100 dark:hover:border-[#F5C438]"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          {/* Upload PDF Form */}
          <section className="lg:col-span-5">
            <div className="rounded-xl border border-[#DCE4F2] bg-white p-6 dark:border-[#192B52] dark:bg-[#0A1733]">
              <h2 className="font-serif-display text-xl font-bold text-[#07142B] dark:text-[#F8FAFC]">
                Upload Study Material (PDF)
              </h2>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Files are stored in GitHub or Cloudflare R2 (PDF only, max 25 MB) and indexed in D1.
              </p>

              <form onSubmit={handleUploadSubmit} className="mt-5 space-y-4">
                <div>
                  <label
                    htmlFor="upload-title"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
                  >
                    Document Title
                  </label>
                  <input
                    id="upload-title"
                    type="text"
                    required
                    minLength={2}
                    maxLength={180}
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Marginal Costing Summary & Solved Questions"
                    className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-[#F5F8FD] px-3.5 py-2.5 text-sm text-[#07142B] focus:border-[#0D47C7] focus:outline-none dark:border-[#1E335C] dark:bg-[#050C1C] dark:text-slate-100 dark:focus:border-[#F5C438]"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="upload-level"
                      className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
                    >
                      CMA Level
                    </label>
                    <select
                      id="upload-level"
                      value={level}
                      onChange={(e) => {
                        const next = e.target.value as StudyLevel;
                        setLevel(next);
                        setSubject(ALL_SUBJECTS_BY_LEVEL[next][0]);
                      }}
                      className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-[#F5F8FD] px-3.5 py-2.5 text-sm text-[#07142B] focus:border-[#0D47C7] focus:outline-none dark:border-[#1E335C] dark:bg-[#050C1C] dark:text-slate-100 dark:focus:border-[#F5C438]"
                    >
                      {LEVELS.map((l) => (
                        <option key={l} value={l}>
                          {l}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="upload-type"
                      className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
                    >
                      Material Type
                    </label>
                    <select
                      id="upload-type"
                      value={type}
                      onChange={(e) => setType(e.target.value as MaterialType)}
                      className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-[#F5F8FD] px-3.5 py-2.5 text-sm text-[#07142B] focus:border-[#0D47C7] focus:outline-none dark:border-[#1E335C] dark:bg-[#050C1C] dark:text-slate-100 dark:focus:border-[#F5C438]"
                    >
                      {MATERIAL_TYPES.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="upload-subject"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
                  >
                    Subject / Paper
                  </label>
                  <input
                    id="upload-subject"
                    list="cma-subjects-datalist"
                    type="text"
                    required
                    minLength={2}
                    maxLength={120}
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-[#F5F8FD] px-3.5 py-2.5 text-sm text-[#07142B] focus:border-[#0D47C7] focus:outline-none dark:border-[#1E335C] dark:bg-[#050C1C] dark:text-slate-100 dark:focus:border-[#F5C438]"
                  />
                  <datalist id="cma-subjects-datalist">
                    {ALL_SUBJECTS_BY_LEVEL[level].map((s) => (
                      <option key={s} value={s} />
                    ))}
                  </datalist>
                </div>

                <div>
                  <label
                    htmlFor="upload-pdf"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
                  >
                    PDF File (max 25 MB)
                  </label>
                  <label
                    htmlFor="upload-pdf"
                    className="mt-1.5 flex cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-[#CBD5E1] bg-[#F5F8FD] px-4 py-6 text-center transition-colors hover:border-[#0D47C7] dark:border-[#1E335C] dark:bg-[#050C1C] dark:hover:border-[#F5C438]"
                  >
                    <FileUp className="h-6 w-6 text-[#0D47C7] dark:text-[#F5C438]" />
                    <span className="mt-2 text-xs font-medium text-[#07142B] dark:text-slate-200">
                      {file ? `${file.name} (${formatFileSize(file.size)})` : 'Choose a PDF file to upload'}
                    </span>
                    <input
                      id="upload-pdf"
                      type="file"
                      accept=".pdf,application/pdf"
                      className="sr-only"
                      onChange={(e) => handleFileSelected(e.target.files?.[0] ?? null)}
                    />
                  </label>
                </div>

                {uploadError && (
                  <p
                    role="alert"
                    className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-800 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-200"
                  >
                    {uploadError}
                  </p>
                )}

                {uploadSuccess && (
                  <p className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-200">
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    <span>{uploadSuccess}</span>
                  </p>
                )}

                <button
                  type="submit"
                  disabled={uploading}
                  className="w-full rounded-lg bg-[#0D47C7] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1D5CE6] disabled:opacity-60 dark:bg-[#F5C438] dark:text-[#050C1C] dark:hover:bg-[#FDE047]"
                >
                  {uploading ? 'Uploading PDF...' : 'Publish to Study Library'}
                </button>
              </form>
            </div>
          </section>

          {/* Manage Existing Materials */}
          <section className="lg:col-span-7">
            <div className="rounded-xl border border-[#DCE4F2] bg-white p-6 dark:border-[#192B52] dark:bg-[#0A1733]">
              <div className="flex items-center justify-between gap-4">
                <h2 className="font-serif-display text-xl font-bold text-[#07142B] dark:text-[#F8FAFC]">
                  Published Library Files
                </h2>
                <span className="font-mono-tabular text-xs text-slate-500 dark:text-slate-400">
                  {materials.length} total
                </span>
              </div>

              {listLoading ? (
                <p className="mt-6 text-sm text-slate-500 dark:text-slate-400">
                  Loading published PDFs...
                </p>
              ) : materials.length === 0 ? (
                <p className="mt-6 text-sm text-slate-500 dark:text-slate-400">
                  No PDFs published yet. Use the upload form to add your first study resource.
                </p>
              ) : (
                <div className="mt-5 divide-y divide-[#DCE4F2] dark:divide-[#192B52]">
                  {materials.map((item) => (
                    <div
                      key={item.id}
                      className="flex flex-col justify-between gap-4 py-4 sm:flex-row sm:items-center"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-semibold text-[#0D47C7] dark:text-[#F5C438]">
                          <span>{item.level}</span>
                          <span aria-hidden="true"> · </span>
                          <span>{item.type}</span>
                          <span aria-hidden="true"> · </span>
                          <span className="tabular-nums">{formatFileSize(item.file_size)}</span>
                          <span aria-hidden="true"> · </span>
                          <span className="tabular-nums">{formatShortDate(item.created_at)}</span>
                        </div>
                        <p className="mt-1 truncate text-sm font-semibold text-[#07142B] dark:text-[#F8FAFC]">
                          {item.title}
                        </p>
                        <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                          {item.subject}
                        </p>
                      </div>

                      <div className="flex shrink-0 items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setPreviewMaterial(item)}
                          aria-label={`Preview ${item.title}`}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#CBD5E1] text-slate-700 transition-colors hover:border-[#0D47C7] hover:text-[#0D47C7] dark:border-[#1E335C] dark:text-slate-200 dark:hover:border-[#F5C438] dark:hover:text-[#F5C438]"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditModal(item)}
                          aria-label={`Edit ${item.title}`}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#CBD5E1] text-slate-700 transition-colors hover:border-[#0D47C7] hover:text-[#0D47C7] dark:border-[#1E335C] dark:text-slate-200 dark:hover:border-[#F5C438] dark:hover:text-[#F5C438]"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          disabled={deletingId === item.id}
                          onClick={() => handleDelete(item)}
                          aria-label={`Delete ${item.title}`}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-rose-200 text-rose-700 transition-colors hover:bg-rose-50 disabled:opacity-50 dark:border-rose-900 dark:text-rose-400 dark:hover:bg-rose-950/40"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        </div>
      </div>

      {/* Edit Metadata Modal */}
      {editing && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-material-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm"
          onClick={() => setEditing(null)}
        >
          <div
            className="w-full max-w-lg rounded-xl border border-[#DCE4F2] bg-white p-6 shadow-xl dark:border-[#192B52] dark:bg-[#0A1733]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2
                id="edit-material-title"
                className="font-serif-display text-xl font-bold text-[#07142B] dark:text-[#F8FAFC]"
              >
                Edit PDF Details
              </h2>
              <button
                type="button"
                onClick={() => setEditing(null)}
                aria-label="Close edit dialog"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleEditSave} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                  Title
                </label>
                <input
                  type="text"
                  required
                  minLength={2}
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-[#F5F8FD] px-3.5 py-2 text-sm text-[#07142B] dark:border-[#1E335C] dark:bg-[#050C1C] dark:text-slate-100"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                    Level
                  </label>
                  <select
                    value={editLevel}
                    onChange={(e) => setEditLevel(e.target.value as StudyLevel)}
                    className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-[#F5F8FD] px-3.5 py-2 text-sm text-[#07142B] dark:border-[#1E335C] dark:bg-[#050C1C] dark:text-slate-100"
                  >
                    {LEVELS.map((l) => (
                      <option key={l} value={l}>
                        {l}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                    Type
                  </label>
                  <select
                    value={editType}
                    onChange={(e) => setEditType(e.target.value as MaterialType)}
                    className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-[#F5F8FD] px-3.5 py-2 text-sm text-[#07142B] dark:border-[#1E335C] dark:bg-[#050C1C] dark:text-slate-100"
                  >
                    {MATERIAL_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                  Subject
                </label>
                <input
                  type="text"
                  required
                  minLength={2}
                  value={editSubject}
                  onChange={(e) => setEditSubject(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-[#F5F8FD] px-3.5 py-2 text-sm text-[#07142B] dark:border-[#1E335C] dark:bg-[#050C1C] dark:text-slate-100"
                />
              </div>

              {editError && (
                <p role="alert" className="text-xs font-medium text-rose-600 dark:text-rose-400">
                  {editError}
                </p>
              )}

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="rounded-lg border border-[#CBD5E1] px-4 py-2 text-xs font-semibold text-slate-700 dark:border-[#1E335C] dark:text-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingEdit}
                  className="rounded-lg bg-[#0D47C7] px-4 py-2 text-xs font-semibold text-white dark:bg-[#F5C438] dark:text-[#050C1C]"
                >
                  {savingEdit ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <PdfPreviewModal material={previewMaterial} onClose={() => setPreviewMaterial(null)} />
    </main>
  );
}
