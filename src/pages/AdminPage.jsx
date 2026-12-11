import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  collection,
  doc,
  getCountFromServer,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  startAfter,
} from 'firebase/firestore';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import logoLight from '../assets/37-8x-logo.png';
import {
  auth,
  db,
  isFirebaseConfigured,
  missingFirebaseEnvVars,
} from '../lib/firebase';

const PAGE_SIZE = 50;

const DATE_FORMATTER = new Intl.DateTimeFormat('en-US', {
  year: 'numeric',
  month: 'short',
  day: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
});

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
  const [authLoading, setAuthLoading] = useState(isFirebaseConfigured);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState('');
  const [accessDenied, setAccessDenied] = useState(false);
  const [deniedIdentity, setDeniedIdentity] = useState(null);
  const [user, setUser] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);

  const [rows, setRows] = useState([]);
  const [totalCount, setTotalCount] = useState(null);
  const [lastDoc, setLastDoc] = useState(null);
  const [hasMore, setHasMore] = useState(false);
  const [listLoading, setListLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [listError, setListError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedId, setCopiedId] = useState('');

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
      setListError('Could not load waitlist entries. Check Firestore rules and your network connection.');
    } finally {
      setListLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isFirebaseConfigured || !auth || !db) {
      setAuthLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (!currentUser) {
        setUser(null);
        setIsAdmin(false);
        setRows([]);
        setTotalCount(null);
        setLastDoc(null);
        setHasMore(false);
        setAuthLoading(false);
        return;
      }

      setAuthLoading(true);
      setAuthError('');

      try {
        const adminSnap = await getDoc(doc(db, 'admins', currentUser.uid));
        if (!adminSnap.exists()) {
          const deniedInfo = {
            email: currentUser.email || '',
            uid: currentUser.uid,
          };
          await signOut(auth);
          setDeniedIdentity(deniedInfo);
          setAccessDenied(true);
          setUser(null);
          setIsAdmin(false);
          setAuthLoading(false);
          return;
        }

        setDeniedIdentity(null);
        setAccessDenied(false);
        setUser(currentUser);
        setIsAdmin(true);
        setAuthLoading(false);
        await loadInitialWaitlist();
      } catch (error) {
        console.error('[37.8x admin] Admin verification failed:', error);
        try {
          await signOut(auth);
        } catch {
          // Ignore sign-out failure during recovery
        }
        setDeniedIdentity(null);
        setAccessDenied(false);
        if (error?.code === 'permission-denied') {
          setAuthError(
            `Firestore denied reading admins/${currentUser.uid}. Publish firestore.rules in Firebase Console → Firestore Database → Rules.`
          );
        } else {
          setAuthError(
            `Could not verify admin access (${error?.code || 'unknown error'}). Confirm Cloud Firestore is created in project xwaitlist-6b6a7.`
          );
        }
        setUser(null);
        setIsAdmin(false);
        setAuthLoading(false);
      }
    });

    return () => unsubscribe();
  }, [loadInitialWaitlist]);

  async function handleGoogleSignIn() {
    if (!auth) return;
    setAuthBusy(true);
    setAuthError('');
    setAccessDenied(false);
    setDeniedIdentity(null);

    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      await signInWithPopup(auth, provider);
    } catch (error) {
      console.error('[37.8x admin] Google sign-in failed:', error);
      if (error?.code === 'auth/popup-closed-by-user' || error?.code === 'auth/cancelled-popup-request') {
        return;
      }

      if (
        error?.code === 'auth/operation-not-allowed' ||
        error?.code === 'auth/configuration-not-found'
      ) {
        setAuthError(
          'Google sign-in is not enabled yet. In Firebase Console → Authentication → Sign-in method, enable Google and save.'
        );
      } else if (error?.code === 'auth/unauthorized-domain') {
        setAuthError(
          `Domain "${window.location.hostname}" is not authorized. Add it in Firebase Console → Authentication → Settings → Authorized domains.`
        );
      } else if (error?.code === 'auth/popup-blocked') {
        setAuthError('Sign-in popup was blocked by your browser. Please allow popups and try again.');
      } else {
        setAuthError(
          `Google sign-in failed (${error?.code || 'unknown error'}). Check the browser console for details.`
        );
      }
    } finally {
      setAuthBusy(false);
    }
  }

  async function handleSignOut() {
    if (!auth) return;
    setAuthError('');
    setAccessDenied(false);
    setDeniedIdentity(null);
    try {
      await signOut(auth);
    } catch (error) {
      console.error('[37.8x admin] Sign-out failed:', error);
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

  function handleExportCsv() {
    const header = ['Email', 'Name', 'Habit', 'Joined'];
    const csvLines = [
      header.join(','),
      ...rows.map((row) =>
        [
          escapeCsvCell(row.email || row.id),
          escapeCsvCell(row.name || ''),
          escapeCsvCell(row.habit || ''),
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
    return rows.filter((row) => {
      const emailMatch = (row.email || row.id || '').toLowerCase().includes(q);
      const nameMatch = (row.name || '').toLowerCase().includes(q);
      return emailMatch || nameMatch;
    });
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
              {isAdmin && user && (
                <>
                  <span className="admin-nav__user">{user.email}</span>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="admin-btn admin-btn--ghost"
                  >
                    Sign out
                  </button>
                </>
              )}
            </div>
          </div>
        </nav>
      </header>

      <main className="admin-main">
        <div className="admin-container">
          {!isFirebaseConfigured ? (
            <section className="admin-card" aria-labelledby="admin-config-heading">
              <span className="section-label">— setup required</span>
              <h1 id="admin-config-heading" className="admin-card__title">
                Firebase is not configured
              </h1>
              <p className="admin-card__body">
                Copy <code>.env.example</code> to <code>.env</code> and set all required
                environment variables:
              </p>
              <ul className="admin-missing-list">
                {missingFirebaseEnvVars.map((key) => (
                  <li key={key}>
                    <code>{key}</code>
                  </li>
                ))}
              </ul>
            </section>
          ) : authLoading ? (
            <section className="admin-card" aria-live="polite">
              <p className="admin-card__body">Checking admin access…</p>
            </section>
          ) : !isAdmin ? (
            <section className="admin-card" aria-labelledby="admin-signin-heading">
              <span className="section-label">— waitlist admin</span>
              <h1 id="admin-signin-heading" className="admin-card__title">
                Sign in to view sign-ups
              </h1>
              <p className="admin-card__body">
                Access is restricted to authorized Firebase admin accounts.
              </p>

              {accessDenied && (
                <div className="admin-alert admin-alert--error" role="alert">
                  <p style={{ margin: 0 }}>You don&apos;t have access.</p>
                  {deniedIdentity && (
                    <p
                      style={{
                        margin: '6px 0 0',
                        fontSize: '12px',
                        fontFamily: 'var(--font-mono)',
                        wordBreak: 'break-all',
                      }}
                    >
                      Checked <code>admins/{deniedIdentity.uid}</code> for{' '}
                      {deniedIdentity.email} — document does not exist.
                    </p>
                  )}
                </div>
              )}

              {authError && (
                <p className="admin-alert admin-alert--error" role="alert">
                  {authError}
                </p>
              )}

              <div className="admin-card__actions">
                <button
                  type="button"
                  onClick={handleGoogleSignIn}
                  disabled={authBusy}
                  className="admin-btn admin-btn--primary"
                >
                  {authBusy ? 'Signing in…' : 'Sign in with Google'}
                </button>
              </div>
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

              <div className="admin-toolbar">
                <div className="admin-search-wrap">
                  <label htmlFor="admin-search" className="sr-only">
                    Search by email or name
                  </label>
                  <input
                    id="admin-search"
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Filter loaded entries by email or name…"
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
              ) : filteredRows.length === 0 ? (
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
                        <th scope="col">Name</th>
                        <th scope="col">Habit</th>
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
                        return (
                          <tr key={row.id}>
                            <td className="admin-cell-email">{displayEmail}</td>
                            <td>{row.name || '—'}</td>
                            <td className="admin-cell-habit">{row.habit || '—'}</td>
                            <td className="admin-cell-date">
                              {formatTimestamp(row.createdAt)}
                            </td>
                            <td className="admin-table__actions-col">
                              <button
                                type="button"
                                onClick={() => handleCopyEmail(row)}
                                className={`admin-copy-btn ${
                                  isCopied ? 'admin-copy-btn--copied' : ''
                                }`}
                              >
                                {isCopied ? 'Copied' : 'Copy email'}
                              </button>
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
