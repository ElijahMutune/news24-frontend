import { useCallback, useEffect, useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import {
  LogOut, Users, FileText, Newspaper, Plus, RefreshCw,
  ShieldCheck, CheckCircle, AlertCircle, Archive, Send,
  Copy, KeyRound, LayoutDashboard
} from 'lucide-react'

import { apiRequest, getCategories } from './api'
import {
  getSession, saveSession, clearSession, getAuthHeaders
} from './session'

function dateLabel(value) {
  if (!value) return 'Not published'

  const date = new Date(value)
  return Number.isNaN(date.getTime())
    ? 'Date unavailable'
    : new Intl.DateTimeFormat('en-KE', {
        dateStyle: 'medium',
        timeStyle: 'short'
      }).format(date)
}

function ErrorMessage({ children }) {
  return children
    ? <div className="workspace-alert"><AlertCircle size={17} />{children}</div>
    : null
}

function SuccessMessage({ children }) {
  return children
    ? <div className="workspace-success"><CheckCircle size={17} />{children}</div>
    : null
}

function LoadingMessage() {
  return (
    <div className="workspace-loading">
      <RefreshCw className="spin" size={21} />
      <span>Loading your workspace...</span>
    </div>
  )
}

function useWorkspaceAccess(requiredRole) {
  const navigate = useNavigate()
  const [user, setUser] = useState(null)
  const [status, setStatus] = useState('checking')

  useEffect(() => {
    let active = true
    const session = getSession()

    if (!session?.accessToken) {
      clearSession()
      navigate('/login', { replace: true })
      return
    }

    apiRequest('/api/auth/me', {
      headers: getAuthHeaders()
    })
      .then(result => {
        if (!active) return

        if (result.must_change_password) {
          navigate('/change-password', { replace: true })
          return
        }

        if (requiredRole && result.user?.role !== requiredRole) {
          navigate(
            result.user?.role === 'main_admin'
              ? '/admin'
              : '/editor-dashboard',
            { replace: true }
          )
          return
        }

        setUser(result.user)
        setStatus('ready')
      })
      .catch(() => {
        if (!active) return
        clearSession()
        navigate('/login', { replace: true })
      })

    return () => {
      active = false
    }
  }, [navigate, requiredRole])

  return { user, status }
}

function WorkspaceFrame({ user, title, description, children }) {
  const navigate = useNavigate()
  const [loggingOut, setLoggingOut] = useState(false)

  async function logout() {
    setLoggingOut(true)

    try {
      await apiRequest('/api/auth/logout', {
        method: 'POST',
        headers: getAuthHeaders()
      })
    } catch {
      // Clear the browser session even if the API is unavailable.
    } finally {
      clearSession()
      navigate('/login', { replace: true })
    }
  }

  return (
    <main className="workspace">
      <aside className="workspace-sidebar">
        <Link to="/" className="workspace-brand">
          NEWS<span>24</span>
        </Link>

        <div className="workspace-sidebar-label">WORKSPACE</div>

        <Link className="workspace-side-link active" to={
          user.role === 'main_admin' ? '/admin' : '/editor-dashboard'
        }>
          <LayoutDashboard size={18} />
          Dashboard
        </Link>

        <Link className="workspace-side-link" to="/">
          <Newspaper size={18} />
          Public news site
        </Link>

        <div className="workspace-sidebar-bottom">
          <div className="workspace-user">
            <div className="workspace-avatar">
              {(user.display_name || user.username || 'U').slice(0, 1).toUpperCase()}
            </div>
            <div>
              <strong>{user.display_name}</strong>
              <span>{user.role === 'main_admin' ? 'Main Administrator' : 'Editor'}</span>
            </div>
          </div>

          <button
            className="workspace-logout"
            onClick={logout}
            disabled={loggingOut}
          >
            <LogOut size={17} />
            {loggingOut ? 'Signing out...' : 'Sign out'}
          </button>
        </div>
      </aside>

      <section className="workspace-main">
        <header className="workspace-topbar">
          <div>
            <span>NEWS24 MANAGEMENT</span>
            <h1>{title}</h1>
          </div>
          <ShieldCheck size={25} />
        </header>

        <div className="workspace-content">
          <div className="workspace-welcome">
            <div>
              <h2>Welcome, {user.display_name}</h2>
              <p>{description}</p>
            </div>
          </div>

          {children}
        </div>
      </section>
    </main>
  )
}

export function LoginPage() {
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const existingSession = getSession()

  if (existingSession?.accessToken) {
    if (existingSession.mustChangePassword) {
      return <Navigate to="/change-password" replace />
    }

    if (existingSession.user?.role === 'main_admin') {
      return <Navigate to="/admin" replace />
    }

    if (existingSession.user?.role === 'editor') {
      return <Navigate to="/editor-dashboard" replace />
    }
  }

  async function submit(event) {
    event.preventDefault()
    setError('')
    setSubmitting(true)

    try {
      const result = await apiRequest('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: username.trim(), password })
      })

      saveSession(result)

      if (result.must_change_password) {
        navigate('/change-password', { replace: true })
      } else if (result.user.role === 'main_admin') {
        navigate('/admin', { replace: true })
      } else if (result.user.role === 'editor') {
        navigate('/editor-dashboard', { replace: true })
      } else {
        clearSession()
        setError('This account does not have access to the staff workspace.')
      }
    } catch (err) {
      setError(err.message || 'Login failed. Check your connection and credentials.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="staff-auth-page">
      <Link to="/" className="staff-auth-brand">NEWS<span>24</span></Link>

      <section className="staff-auth-card">
        <div className="staff-auth-icon"><ShieldCheck size={26} /></div>
        <span className="workspace-eyebrow">NEWS24 STAFF PORTAL</span>
        <h1>Sign in</h1>
        <p>Access your editorial or administration workspace.</p>

        <ErrorMessage>{error}</ErrorMessage>

        <form onSubmit={submit} className="workspace-form">
          <label>
            Username
            <input
              value={username}
              onChange={event => setUsername(event.target.value)}
              autoComplete="username"
              required
            />
          </label>

          <label>
            Password
            <input
              type="password"
              value={password}
              onChange={event => setPassword(event.target.value)}
              autoComplete="current-password"
              required
            />
          </label>

          <button className="workspace-primary-button" disabled={submitting}>
            {submitting ? 'Signing in...' : 'Sign in to NEWS24'}
          </button>
        </form>

        <Link to="/" className="staff-back-link">Return to public news</Link>
      </section>
    </main>
  )
}

export function ChangePasswordPage() {
  const navigate = useNavigate()
  const session = getSession()

  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (!session?.accessToken) navigate('/login', { replace: true })
  }, [navigate, session?.accessToken])

  async function submit(event) {
    event.preventDefault()
    setError('')

    if (newPassword.length < 12) {
      setError('Your new password must contain at least 12 characters.')
      return
    }

    if (newPassword !== confirmPassword) {
      setError('The new passwords do not match.')
      return
    }

    setSubmitting(true)

    try {
      const result = await apiRequest('/api/auth/change-password', {
        method: 'POST',
        headers: {
          ...getAuthHeaders(),
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          current_password: currentPassword,
          new_password: newPassword
        })
      })

      saveSession(result)

      navigate(
        result.user.role === 'main_admin' ? '/admin' : '/editor-dashboard',
        { replace: true }
      )
    } catch (err) {
      setError(err.message || 'Password change failed.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="staff-auth-page">
      <Link to="/" className="staff-auth-brand">NEWS<span>24</span></Link>

      <section className="staff-auth-card">
        <div className="staff-auth-icon"><KeyRound size={25} /></div>
        <span className="workspace-eyebrow">ACCOUNT SECURITY</span>
        <h1>Change your password</h1>
        <p>Your account requires a new password before you continue.</p>

        <ErrorMessage>{error}</ErrorMessage>

        <form onSubmit={submit} className="workspace-form">
          <label>
            Current password
            <input
              type="password"
              value={currentPassword}
              onChange={event => setCurrentPassword(event.target.value)}
              autoComplete="current-password"
              required
            />
          </label>

          <label>
            New password
            <input
              type="password"
              value={newPassword}
              onChange={event => setNewPassword(event.target.value)}
              autoComplete="new-password"
              minLength={12}
              required
            />
          </label>

          <label>
            Confirm new password
            <input
              type="password"
              value={confirmPassword}
              onChange={event => setConfirmPassword(event.target.value)}
              autoComplete="new-password"
              minLength={12}
              required
            />
          </label>

          <button className="workspace-primary-button" disabled={submitting}>
            {submitting ? 'Updating password...' : 'Save new password'}
          </button>
        </form>
      </section>
    </main>
  )
}

export function AdminDashboard() {
  const { user, status } = useWorkspaceAccess('main_admin')

  const [articles, setArticles] = useState([])
  const [editors, setEditors] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [formError, setFormError] = useState('')
  const [creating, setCreating] = useState(false)
  const [temporaryPassword, setTemporaryPassword] = useState('')
  const [newEditor, setNewEditor] = useState({
    username: '',
    display_name: '',
    email: ''
  })

  const loadData = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const [articleRows, editorRows] = await Promise.all([
        apiRequest('/api/admin/articles', { headers: getAuthHeaders() }),
        apiRequest('/api/admin/editors', { headers: getAuthHeaders() })
      ])

      setArticles(Array.isArray(articleRows) ? articleRows : [])
      setEditors(Array.isArray(editorRows) ? editorRows : [])
    } catch (err) {
      setError(err.message || 'Could not load administration data.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (status === 'ready') loadData()
  }, [status, loadData])

  async function createEditor(event) {
    event.preventDefault()
    setFormError('')
    setTemporaryPassword('')
    setCreating(true)

    try {
      const result = await apiRequest('/api/admin/editors', {
        method: 'POST',
        headers: {
          ...getAuthHeaders(),
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          username: newEditor.username,
          display_name: newEditor.display_name,
          email: newEditor.email || null
        })
      })

      setTemporaryPassword(result.temporary_password)
      setNewEditor({ username: '', display_name: '', email: '' })
      await loadData()
    } catch (err) {
      setFormError(err.message || 'Could not create editor.')
    } finally {
      setCreating(false)
    }
  }

  async function toggleEditor(editor) {
    try {
      await apiRequest(`/api/admin/editors/${editor.id}/status`, {
        method: 'PATCH',
        headers: {
          ...getAuthHeaders(),
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ is_active: !editor.is_active })
      })

      await loadData()
    } catch (err) {
      setError(err.message || 'Could not update editor status.')
    }
  }

  async function archiveArticle(article) {
    if (!window.confirm(`Archive "${article.headline}"?`)) return

    try {
      await apiRequest(`/api/admin/articles/${article.id}/archive`, {
        method: 'PATCH',
        headers: getAuthHeaders()
      })

      await loadData()
    } catch (err) {
      setError(err.message || 'Could not archive article.')
    }
  }

  if (status !== 'ready' || !user) return <LoadingMessage />

  const publishedCount = articles.filter(item => item.status === 'published').length
  const draftCount = articles.filter(item => item.status === 'draft').length
  const activeEditors = editors.filter(item => item.is_active).length

  return (
    <WorkspaceFrame
      user={user}
      title="Administration"
      description="Manage editorial accounts and oversee newsroom publishing."
    >
      <ErrorMessage>{error}</ErrorMessage>

      <div className="workspace-stat-grid">
        <div className="workspace-stat">
          <span>All articles</span>
          <strong>{articles.length}</strong>
          <FileText size={21} />
        </div>
        <div className="workspace-stat">
          <span>Published</span>
          <strong>{publishedCount}</strong>
          <Newspaper size={21} />
        </div>
        <div className="workspace-stat">
          <span>Drafts</span>
          <strong>{draftCount}</strong>
          <FileText size={21} />
        </div>
        <div className="workspace-stat">
          <span>Active editors</span>
          <strong>{activeEditors}</strong>
          <Users size={21} />
        </div>
      </div>

      <section className="workspace-panel">
        <div className="workspace-panel-heading">
          <div>
            <span className="workspace-eyebrow">TEAM MANAGEMENT</span>
            <h3>Create editor account</h3>
          </div>
          <Users size={22} />
        </div>

        <ErrorMessage>{formError}</ErrorMessage>

        <form className="workspace-inline-form" onSubmit={createEditor}>
          <label>
            Username
            <input
              value={newEditor.username}
              onChange={event => setNewEditor({
                ...newEditor, username: event.target.value
              })}
              minLength={3}
              maxLength={50}
              required
            />
          </label>

          <label>
            Display name
            <input
              value={newEditor.display_name}
              onChange={event => setNewEditor({
                ...newEditor, display_name: event.target.value
              })}
              maxLength={120}
              required
            />
          </label>

          <label>
            Email (optional)
            <input
              type="email"
              value={newEditor.email}
              onChange={event => setNewEditor({
                ...newEditor, email: event.target.value
              })}
            />
          </label>

          <button className="workspace-primary-button" disabled={creating}>
            <Plus size={17} />
            {creating ? 'Creating...' : 'Create editor'}
          </button>
        </form>

        {temporaryPassword && (
          <div className="temporary-password">
            <div>
              <strong>Temporary password created</strong>
              <p>Copy this password now. The server shows it only once.</p>
              <code>{temporaryPassword}</code>
            </div>
            <button
              className="workspace-secondary-button"
              onClick={() => navigator.clipboard.writeText(temporaryPassword)}
            >
              <Copy size={16} /> Copy
            </button>
          </div>
        )}
      </section>

      <section className="workspace-panel">
        <div className="workspace-panel-heading">
          <div>
            <span className="workspace-eyebrow">EDITORIAL TEAM</span>
            <h3>Editors</h3>
          </div>
          <span className="workspace-count">{editors.length} accounts</span>
        </div>

        {loading ? <LoadingMessage /> : editors.length === 0 ? (
          <p className="workspace-empty">No editor accounts have been created.</p>
        ) : (
          <div className="workspace-table-wrap">
            <table className="workspace-table">
              <thead>
                <tr>
                  <th>Editor</th>
                  <th>Email</th>
                  <th>Status</th>
                  <th>Created</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {editors.map(editor => (
                  <tr key={editor.id}>
                    <td>
                      <strong>{editor.display_name}</strong>
                      <small>@{editor.username}</small>
                    </td>
                    <td>{editor.email || '—'}</td>
                    <td>
                      <span className={`workspace-status ${editor.is_active ? 'is-active' : 'is-inactive'}`}>
                        {editor.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td>{dateLabel(editor.created_at)}</td>
                    <td>
                      <button
                        className="workspace-text-button"
                        onClick={() => toggleEditor(editor)}
                      >
                        {editor.is_active ? 'Deactivate' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="workspace-panel">
        <div className="workspace-panel-heading">
          <div>
            <span className="workspace-eyebrow">NEWSROOM</span>
            <h3>All articles</h3>
          </div>
          <span className="workspace-count">{articles.length} articles</span>
        </div>

        {loading ? <LoadingMessage /> : articles.length === 0 ? (
          <p className="workspace-empty">There are no articles in the newsroom yet.</p>
        ) : (
          <div className="workspace-table-wrap">
            <table className="workspace-table">
              <thead>
                <tr>
                  <th>Headline</th>
                  <th>Category</th>
                  <th>Author</th>
                  <th>Status</th>
                  <th>Published by</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {articles.map(article => (
                  <tr key={article.id}>
                    <td><strong>{article.headline}</strong></td>
                    <td>{article.category}</td>
                    <td>{article.author_name || article.author_username}</td>
                    <td><span className="workspace-status">{article.status}</span></td>
                    <td>{article.publisher_name || '—'}</td>
                    <td>
                      {article.status !== 'archived' && (
                        <button
                          className="workspace-text-button danger"
                          onClick={() => archiveArticle(article)}
                        >
                          <Archive size={14} /> Archive
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <button className="workspace-refresh" onClick={loadData}>
        <RefreshCw size={16} /> Refresh newsroom data
      </button>
    </WorkspaceFrame>
  )
}

export function EditorDashboard() {
  const { user, status } = useWorkspaceAccess('editor')

  const [articles, setArticles] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [formError, setFormError] = useState('')
  const [creating, setCreating] = useState(false)

  const [draft, setDraft] = useState({
    headline: '',
    summary: '',
    category: '',
    body: ''
  })

  const loadData = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const [articleRows, categoryRows] = await Promise.all([
        apiRequest('/api/editor/articles', { headers: getAuthHeaders() }),
        getCategories()
      ])

      setArticles(Array.isArray(articleRows) ? articleRows : [])
      setCategories(Array.isArray(categoryRows) ? categoryRows : [])

      if (!draft.category && Array.isArray(categoryRows) && categoryRows.length) {
        setDraft(current => ({
          ...current,
          category: categoryRows[0]
        }))
      }
    } catch (err) {
      setError(err.message || 'Could not load editor data.')
    } finally {
      setLoading(false)
    }
  }, [draft.category])

  useEffect(() => {
    if (status === 'ready') loadData()
  }, [status, loadData])

  async function createArticle(event) {
    event.preventDefault()
    setFormError('')

    if (!categories.includes(draft.category)) {
      setFormError('Choose a category returned by the newsroom API.')
      return
    }

    setCreating(true)

    try {
      await apiRequest('/api/articles', {
        method: 'POST',
        headers: {
          ...getAuthHeaders(),
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          headline: draft.headline,
          summary: draft.summary || null,
          category: draft.category,
          is_breaking: false,
          body: {
            type: 'doc',
            content: [{
              type: 'paragraph',
              content: [{ type: 'text', text: draft.body }]
            }]
          }
        })
      })

      setDraft({
        headline: '',
        summary: '',
        category: categories[0] || '',
        body: ''
      })

      await loadData()
    } catch (err) {
      setFormError(err.message || 'Could not create article.')
    } finally {
      setCreating(false)
    }
  }

  async function publishArticle(article) {
    if (!window.confirm(`Publish "${article.headline}"?`)) return

    try {
      await apiRequest(`/api/articles/${article.id}/publish`, {
        method: 'POST',
        headers: getAuthHeaders()
      })

      await loadData()
    } catch (err) {
      setError(err.message || 'Could not publish this article.')
    }
  }

  if (status !== 'ready' || !user) return <LoadingMessage />

  const publishedCount = articles.filter(item => item.status === 'published').length
  const draftCount = articles.filter(item => item.status === 'draft').length

  return (
    <WorkspaceFrame
      user={user}
      title="Editorial workspace"
      description="Write, manage and publish your newsroom reports."
    >
      <ErrorMessage>{error}</ErrorMessage>

      <div className="workspace-stat-grid editor-stat-grid">
        <div className="workspace-stat">
          <span>My articles</span>
          <strong>{articles.length}</strong>
          <FileText size={21} />
        </div>
        <div className="workspace-stat">
          <span>Drafts</span>
          <strong>{draftCount}</strong>
          <FileText size={21} />
        </div>
        <div className="workspace-stat">
          <span>Published</span>
          <strong>{publishedCount}</strong>
          <Newspaper size={21} />
        </div>
      </div>

      <section className="workspace-panel">
        <div className="workspace-panel-heading">
          <div>
            <span className="workspace-eyebrow">EDITORIAL TOOLS</span>
            <h3>Create a news article</h3>
          </div>
          <Plus size={22} />
        </div>

        <ErrorMessage>{formError}</ErrorMessage>

        {categories.length === 0 ? (
          <p className="workspace-empty">
            The backend has not returned any published categories. Category selection is unavailable until the category API provides options.
          </p>
        ) : (
          <form className="workspace-form article-create-form" onSubmit={createArticle}>
            <label>
              Headline
              <input
                value={draft.headline}
                onChange={event => setDraft({
                  ...draft, headline: event.target.value
                })}
                minLength={5}
                maxLength={240}
                required
              />
            </label>

            <label>
              Summary
              <textarea
                rows={2}
                maxLength={500}
                value={draft.summary}
                onChange={event => setDraft({
                  ...draft, summary: event.target.value
                })}
              />
            </label>

            <label>
              Category
              <select
                value={draft.category}
                onChange={event => setDraft({
                  ...draft, category: event.target.value
                })}
                required
              >
                {categories.map(category => (
                  <option value={category} key={category}>{category}</option>
                ))}
              </select>
            </label>

            <label>
              Article content
              <textarea
                rows={8}
                value={draft.body}
                onChange={event => setDraft({
                  ...draft, body: event.target.value
                })}
                required
              />
            </label>

            <button className="workspace-primary-button" disabled={creating}>
              <Plus size={17} />
              {creating ? 'Saving draft...' : 'Save as draft'}
            </button>
          </form>
        )}
      </section>

      <section className="workspace-panel">
        <div className="workspace-panel-heading">
          <div>
            <span className="workspace-eyebrow">MY NEWSROOM</span>
            <h3>My articles</h3>
          </div>
          <span className="workspace-count">{articles.length} articles</span>
        </div>

        {loading ? <LoadingMessage /> : articles.length === 0 ? (
          <p className="workspace-empty">You have not created any articles yet.</p>
        ) : (
          <div className="workspace-table-wrap">
            <table className="workspace-table">
              <thead>
                <tr>
                  <th>Headline</th>
                  <th>Category</th>
                  <th>Status</th>
                  <th>Updated</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {articles.map(article => (
                  <tr key={article.id}>
                    <td><strong>{article.headline}</strong></td>
                    <td>{article.category}</td>
                    <td><span className="workspace-status">{article.status}</span></td>
                    <td>{dateLabel(article.updated_at)}</td>
                    <td>
                      {article.status === 'draft' && (
                        <button
                          className="workspace-text-button"
                          onClick={() => publishArticle(article)}
                        >
                          <Send size={14} /> Publish
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <button className="workspace-refresh" onClick={loadData}>
        <RefreshCw size={16} /> Refresh my articles
      </button>
    </WorkspaceFrame>
  )
}