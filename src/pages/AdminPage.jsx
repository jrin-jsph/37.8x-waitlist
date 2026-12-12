import {
  collection,
  deleteDoc,
  doc,
  getCountFromServer,
  getDocs,
  limit,
  orderBy,
  query,
  startAfter,
} from 'firebase/firestore';
import { useCallback, useEffect, useId, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import logoLight from '../assets/37-8x-logo.png';
import { db, resetFirebaseConfig } from '../lib/firebase';

// Firestore rules: to be provided by the user.

const PAGE_SIZE = 50;
const ADMIN_HASH_STORAGE_KEY = '37.8x_admin_password_hash';
const ADMIN_SESSION_KEY = '37.8x_admin_session';

const DATE_FORMATTER = new Intl.DateTimeFormat('en-US', {
  year: 'numeric',
  month: 'short',
  day: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
});

async function sha256Hex(value) {
  const bytes = new TextEncoder().encode(value);
  const digest = await window.crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function getSavedPasswordHash() {
  try {
    return window.localStorage.getItem(ADMIN_HASH_STORAGE_KEY) || '';
  } catch {
    return '';
  }
}

function isSessionActive() {
  try {
    return window.sessionStorage.getItem(ADMIN_SESSION_KEY) === 'active';
  } catch {
    return false;
  }
}

function formatTimestamp(ts) {
  if (!ts) return 'Pending…';
  try {
    const date = typeof ts.toDate === 'function' ? ts.toDate() : new Date(ts);
    return DATE_FORMATTER.format(date);
  } catch {
    return '—';
  }
}

function escapeCsvCell(value) {
  const str = String(value ?? '');
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export default function AdminPage() {
  const createPwId = useId();
  const confirmPwId = useId();
  const loginPwId = useId();
  const currentPwId = useId();
  const newPwId = useId();
  const confirmNewPwId = useId();

  const [savedHash, setSavedHash] = useState(() => getSavedPasswordHash());
  const [isUnlocked, setIsUnlocked] = useState(
    () => Boolean(getSavedPasswordHash()) && isSessionActive()
  );

  // Create / Login password form state
  const [passwordInput, setPasswordInput] = useState('');
  const [confirmInput, setConfirmInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [authBusy, setAuthBusy] = useState(false);

  // Change password state
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [changePwError, setChangePwError] = useState('');
  const [changePwSuccess, setChangePwSuccess] = useState('');
  const [changePwBusy, setChangePwBusy] = useState(false);

  // Waitlist data state
  const [rows, setRows] = useState([]);
  const [totalCount, setTotalCount] = useState(null);
  const [lastDoc, setLastDoc] = useState(null);
  const [hasMore, setHasMore] = useState(false);
  const [listLoading, setListLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [listError, setListError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedId, setCopiedId] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState('');
  const [deletingId, setDeletingId] = useState('');

  const loadInitialWaitlist = useCallback(async () => {
    if (!db) return;
    setListLoading(true);
    setListError('');

    try {
      const waitlistRef = collection(db, 'waitlist');
      const [snapshot, countSnapshot] = await Promise.all([
        getDocs(query(waitlistRef, orderBy('createdAt', 'desc'), limit(PAGE_SIZE))),
        getCountFromServer(waitlistRef),
      ]);

      const mapped = snapshot.docs.map((docSnap) => ({
        id: docSnap.id,
        ...docSnap.data(),
      }));

      setRows(mapped);
      setTotalCount(countSnapshot.data().count);
      setLastDoc(snapshot.docs[snapshot.docs.length - 1] ?? null);
      setHasMore(snapshot.docs.length === PAGE_SIZE);
    } catch (error) {
      console.error('[37.8x admin] Failed to load waitlist:', error);
      const code = error?.code ? ` (${error.code})` : '';
      const detail = error?.message ? ` — ${error.message}` : '';
      setListError(`Could not load waitlist entries${code}${detail}`);
    } finally {
      setListLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isUnlocked) {
      loadInitialWaitlist();
    }
  }, [isUnlocked, loadInitialWaitlist]);

  async function handleCreatePassword(event) {
    event.preventDefault();
    setAuthError('');

    if (passwordInput.length < 6) {
      setAuthError('Password must be at least 6 characters.');
      return;
    }
    if (passwordInput !== confirmInput) {
      setAuthError('Passwords do not match.');
      return;
    }

    setAuthBusy(true);
    try {
      const hash = await sha256Hex(passwordInput);
      window.localStorage.setItem(ADMIN_HASH_STORAGE_KEY, hash);
      window.sessionStorage.setItem(ADMIN_SESSION_KEY, 'active');
      setSavedHash(hash);
      setIsUnlocked(true);
      setPasswordInput('');
      setConfirmInput('');
    } catch (error) {
      console.error('[37.8x admin] Failed to hash password:', error);
      setAuthError('Unable to create password in this browser.');
    } finally {
      setAuthBusy(false);
    }
  }

  async function handlePasswordLogin(event) {
    event.preventDefault();
    setAuthError('');

    if (!passwordInput) {
      setAuthError('Please enter your admin password.');
      return;
    }

    setAuthBusy(true);
    try {
      const hash = await sha256Hex(passwordInput);
      if (hash !== savedHash) {
        setAuthError('Incorrect password.');
        return;
      }

      window.sessionStorage.setItem(ADMIN_SESSION_KEY, 'active');
      setIsUnlocked(true);
      setPasswordInput('');
    } catch (error) {
      console.error('[37.8x admin] Password verification failed:', error);
      setAuthError('Unable to verify password.');
    } finally {
      setAuthBusy(false);
    }
  }

  function handleLogOut() {
    window.sessionStorage.removeItem(ADMIN_SESSION_KEY);
    setIsUnlocked(false);
    setRows([]);
    setTotalCount(null);
    setLastDoc(null);
    setHasMore(false);
    setShowChangePassword(false);
    setAuthError('');
  }

  function handleResetFirebaseKeys() {
    window.sessionStorage.removeItem(ADMIN_SESSION_KEY);
    resetFirebaseConfig();
    window.location.reload();
  }

  async function handleChangePassword(event) {
    event.preventDefault();
    setChangePwError('');
    setChangePwSuccess('');

    if (!currentPassword) {
      setChangePwError('Enter your current password.');
      return;
    }
    if (newPassword.length < 6) {
      setChangePwError('New password must be at least 6 characters.');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setChangePwError('New passwords do not match.');
      return;
    }

    setChangePwBusy(true);
    try {
      const currentHash = await sha256Hex(currentPassword);
      if (currentHash !== savedHash) {
        setChangePwError('Current password is incorrect.');
        return;
      }

      const nextHash = await sha256Hex(newPassword);
      window.localStorage.setItem(ADMIN_HASH_STORAGE_KEY, nextHash);
      setSavedHash(nextHash);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
      setChangePwSuccess('Admin password updated.');
    } catch (error) {
      console.error('[37.8x admin] Change password failed:', error);
      setChangePwError('Unable to update password.');
    } finally {
      setChangePwBusy(false);
    }
  }

  async function handleLoadMore() {
    if (!db || !lastDoc || loadingMore) return;
    setLoadingMore(true);
    setListError('');

    try {
      const nextSnap = await getDocs(
        query(
          collection(db, 'waitlist'),
          orderBy('createdAt', 'desc'),
          startAfter(lastDoc),
          limit(PAGE_SIZE)
        )
      );

      const nextMapped = nextSnap.docs.map((docSnap) => ({
        id: docSnap.id,
        ...docSnap.data(),
      }));

      setRows((prev) => {
        const seen = new Set(prev.map((r) => r.id));
        return [...prev, ...nextMapped.filter((r) => !seen.has(r.id))];
      });
      setLastDoc(nextSnap.docs[nextSnap.docs.length - 1] ?? lastDoc);
      setHasMore(nextSnap.docs.length === PAGE_SIZE);
    } catch (error) {
      console.error('[37.8x admin] Failed to load more waitlist entries:', error);
      setListError('Could not load additional entries. Please try again.');
    } finally {
      setLoadingMore(false);
    }
  }

  async function handleCopyEmail(row) {
    const email = row.email || row.id;
    try {
      await navigator.clipboard.writeText(email);
      setCopiedId(row.id);
      setTimeout(() => {
        setCopiedId((current) => (current === row.id ? '' : current));
      }, 1800);
    } catch (error) {
      console.error('[37.8x admin] Copy failed:', error);
    }
  }

  async function handleDeleteEntry(row) {
    if (!db || deletingId) return;
    setDeletingId(row.id);
    setListError('');
    try {
      await deleteDoc(doc(db, 'waitlist', row.id));
      setRows((prev) => prev.filter((item) => item.id !== row.id));
      setTotalCount((prev) => (typeof prev === 'number' ? Math.max(0, prev - 1) : prev));
      setConfirmDeleteId('');
    } catch (error) {
      console.error('[37.8x admin] Delete failed:', error);
      const code = error?.code ? ` (${error.code})` : '';
      setListError(
        `Could not delete entry${code} — verify "allow delete: if true;" is set in your Firestore rules.`
      );
    } finally {
      setDeletingId('');
    }
  }

  function handleExportCsv() {
    const header = ['Email', 'Joined'];
    const csvLines = [
      header.join(','),
      ...rows.map((row) =>
        [
          escapeCsvCell(row.email || row.id),
          escapeCsvCell(formatTimestamp(row.createdAt)),
        ].join(',')
      ),
    ];

    const blob = new Blob([csvLines.join('\r\n')], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const dateStamp = new Date().toISOString().slice(0, 10);
    link.href = url;
    link.download = `37-8x-waitlist-${dateStamp}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  const filteredRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((row) =>
      (row.email || row.id || '').toLowerCase().includes(q)
    );
  }, [rows, searchQuery]);

  return (
    <div className="page admin-page">
      <header className="top-chrome">
        <nav className="top-nav" aria-label="Admin navigation">
          <div className="top-nav__inner admin-nav__inner">
            <Link to="/" className="top-nav__brand" aria-label="Back to 37.8x home">
              <img
                src={logoLight}
                alt="37.8x"
                className="top-nav__logo"
                width="741"
                height="243"
              />
            </Link>

            <div className="admin-nav__right">
              <span className="admin-nav__badge">Admin</span>
              {isUnlocked && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setShowChangePassword((prev) => !prev);
                      setChangePwError('');
                      setChangePwSuccess('');
                    }}
                    className="admin-btn admin-btn--ghost"
                  >
                    Change password
                  </button>
                  <button
                    type="button"
                    onClick={handleResetFirebaseKeys}
                    className="admin-btn admin-btn--ghost"
                  >
                    Reset Firebase keys
                  </button>
                  <button
                    type="button"
                    onClick={handleLogOut}
                    className="admin-btn admin-btn--ghost"
                  >
                    Log out
                  </button>
                </>
              )}
            </div>
          </div>
        </nav>
      </header>

      <main className="admin-main">
        <div className="admin-container">
          {!savedHash ? (
            <section className="admin-card" aria-labelledby="admin-create-heading">
              <span className="section-label">— first-time setup</span>
              <h1 id="admin-create-heading" className="admin-card__title">
                Create admin password
              </h1>
              <p className="admin-card__body">
                Set a password to protect the waitlist admin panel. Only its SHA-256
                hash is stored locally in your browser.
              </p>

              <form className="admin-form" onSubmit={handleCreatePassword} noValidate>
                <div className="admin-field">
                  <label htmlFor={createPwId} className="admin-field__label">
                    Password
                  </label>
                  <input
                    id={createPwId}
                    type="password"
                    autoComplete="new-password"
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    placeholder="At least 6 characters"
                    className="admin-search-input"
                  />
                </div>

                <div className="admin-field">
                  <label htmlFor={confirmPwId} className="admin-field__label">
                    Confirm password
                  </label>
                  <input
                    id={confirmPwId}
                    type="password"
                    autoComplete="new-password"
                    value={confirmInput}
                    onChange={(e) => setConfirmInput(e.target.value)}
                    placeholder="Re-enter password"
                    className="admin-search-input"
                  />
                </div>

                {authError && (
                  <p className="admin-alert admin-alert--error" role="alert">
                    {authError}
                  </p>
                )}

                <div className="admin-card__actions">
                  <button
                    type="submit"
                    disabled={authBusy}
                    className="admin-btn admin-btn--primary"
                  >
                    {authBusy ? 'Saving…' : 'Create password'}
                  </button>
                </div>
              </form>
            </section>
          ) : !isUnlocked ? (
            <section className="admin-card" aria-labelledby="admin-login-heading">
              <span className="section-label">— waitlist admin</span>
              <h1 id="admin-login-heading" className="admin-card__title">
                Enter admin password
              </h1>
              <p className="admin-card__body">
                Enter your password to view waitlist sign-ups.
              </p>

              <form className="admin-form" onSubmit={handlePasswordLogin} noValidate>
                <div className="admin-field">
                  <label htmlFor={loginPwId} className="admin-field__label">
                    Password
                  </label>
                  <input
                    id={loginPwId}
                    type="password"
                    autoComplete="current-password"
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    placeholder="Enter admin password"
                    className="admin-search-input"
                  />
                </div>

                {authError && (
                  <p className="admin-alert admin-alert--error" role="alert">
                    {authError}
                  </p>
                )}

                <div className="admin-card__actions admin-card__actions--split">
                  <button
                    type="submit"
                    disabled={authBusy}
                    className="admin-btn admin-btn--primary"
                  >
                    {authBusy ? 'Checking…' : 'Unlock admin'}
                  </button>
                  <button
                    type="button"
                    onClick={handleResetFirebaseKeys}
                    className="admin-btn admin-btn--ghost"
                  >
                    Reset Firebase keys
                  </button>
                </div>
              </form>
            </section>
          ) : (
            <section className="admin-dashboard" aria-labelledby="admin-dashboard-heading">
              <div className="admin-header-row">
                <div>
                  <span className="section-label">— waitlist</span>
                  <h1 id="admin-dashboard-heading" className="admin-title">
                    Waitlist sign-ups
                  </h1>
                </div>

                <div className="admin-stat-box">
                  <span className="admin-stat-box__label">Total sign-ups</span>
                  <strong className="admin-stat-box__value">
                    {totalCount !== null ? totalCount : rows.length}
                  </strong>
                </div>
              </div>

              {showChangePassword && (
                <div className="admin-subcard">
                  <div className="admin-subcard__header">
                    <h2 className="admin-subcard__title">Change admin password</h2>
                    <button
                      type="button"
                      onClick={() => setShowChangePassword(false)}
                      className="admin-btn admin-btn--ghost"
                    >
                      Close
                    </button>
                  </div>

                  <form
                    className="admin-change-pw-grid"
                    onSubmit={handleChangePassword}
                    noValidate
                  >
                    <div className="admin-field">
                      <label htmlFor={currentPwId} className="admin-field__label">
                        Current password
                      </label>
                      <input
                        id={currentPwId}
                        type="password"
                        autoComplete="current-password"
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        className="admin-search-input"
                      />
                    </div>
                    <div className="admin-field">
                      <label htmlFor={newPwId} className="admin-field__label">
                        New password
                      </label>
                      <input
                        id={newPwId}
                        type="password"
                        autoComplete="new-password"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        className="admin-search-input"
                      />
                    </div>
                    <div className="admin-field">
                      <label htmlFor={confirmNewPwId} className="admin-field__label">
                        Confirm new password
                      </label>
                      <input
                        id={confirmNewPwId}
                        type="password"
                        autoComplete="new-password"
                        value={confirmNewPassword}
                        onChange={(e) => setConfirmNewPassword(e.target.value)}
                        className="admin-search-input"
                      />
                    </div>
                    <div className="admin-change-pw-submit">
                      <button
                        type="submit"
                        disabled={changePwBusy}
                        className="admin-btn admin-btn--primary"
                      >
                        {changePwBusy ? 'Updating…' : 'Update password'}
                      </button>
                    </div>
                  </form>

                  {changePwError && (
                    <p className="admin-alert admin-alert--error" role="alert">
                      {changePwError}
                    </p>
                  )}
                  {changePwSuccess && (
                    <p className="admin-alert admin-alert--success" role="status">
                      {changePwSuccess}
                    </p>
                  )}
                </div>
              )}

              <div className="admin-toolbar">
                <div className="admin-search-wrap">
                  <label htmlFor="admin-search" className="sr-only">
                    Search by email
                  </label>
                  <input
                    id="admin-search"
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Filter loaded entries by email…"
                    className="admin-search-input"
                  />
                </div>

                <div className="admin-toolbar__actions">
                  <span className="admin-count-meta">
                    Showing {filteredRows.length} of {rows.length} loaded
                  </span>
                  <button
                    type="button"
                    onClick={handleExportCsv}
                    disabled={rows.length === 0}
                    className="admin-btn admin-btn--secondary"
                  >
                    Export CSV
                  </button>
                </div>
              </div>

              {listError && (
                <div className="admin-alert admin-alert--error admin-alert--row" role="alert">
                  <span>{listError}</span>
                  <button
                    type="button"
                    onClick={loadInitialWaitlist}
                    className="admin-btn admin-btn--ghost"
                  >
                    Retry
                  </button>
                </div>
              )}

              {listLoading ? (
                <div className="admin-state-panel" role="status" aria-live="polite">
                  Loading waitlist entries…
                </div>
              ) : listError ? null : filteredRows.length === 0 ? (
                <div className="admin-state-panel">
                  {rows.length === 0
                    ? 'No one has joined the waitlist yet.'
                    : 'No loaded entries match your search.'}
                </div>
              ) : (
                <div className="admin-table-wrap">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th scope="col">Email</th>
                        <th scope="col">Joined</th>
                        <th scope="col" className="admin-table__actions-col">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredRows.map((row) => {
                        const displayEmail = row.email || row.id;
                        const isCopied = copiedId === row.id;
                        const isConfirming = confirmDeleteId === row.id;
                        const isDeleting = deletingId === row.id;
                        return (
                          <tr key={row.id}>
                            <td className="admin-cell-email">{displayEmail}</td>
                            <td className="admin-cell-date">
                              {formatTimestamp(row.createdAt)}
                            </td>
                            <td className="admin-table__actions-col">
                              <div className="admin-actions-group">
                                <button
                                  type="button"
                                  onClick={() => handleCopyEmail(row)}
                                  className={`admin-copy-btn ${
                                    isCopied ? 'admin-copy-btn--copied' : ''
                                  }`}
                                >
                                  {isCopied ? 'Copied' : 'Copy email'}
                                </button>
                                {isConfirming ? (
                                  <>
                                    <button
                                      type="button"
                                      onClick={() => handleDeleteEntry(row)}
                                      disabled={isDeleting}
                                      className="admin-delete-btn admin-delete-btn--confirm"
                                    >
                                      {isDeleting ? 'Deleting…' : 'Confirm'}
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setConfirmDeleteId('')}
                                      disabled={isDeleting}
                                      className="admin-copy-btn"
                                    >
                                      Cancel
                                    </button>
                                  </>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteId(row.id)}
                                    disabled={Boolean(deletingId)}
                                    className="admin-delete-btn"
                                  >
                                    Delete
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}

              {hasMore && !listLoading && (
                <div className="admin-pagination">
                  <button
                    type="button"
                    onClick={handleLoadMore}
                    disabled={loadingMore}
                    className="admin-btn admin-btn--secondary"
                  >
                    {loadingMore ? 'Loading…' : 'Load more'}
                  </button>
                </div>
              )}
            </section>
          )}
        </div>
      </main>
    </div>
  );
}
