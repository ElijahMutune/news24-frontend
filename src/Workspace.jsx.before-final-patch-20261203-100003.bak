import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import {
  LogOut, Users, FileText, Newspaper, Plus, RefreshCw,
  ShieldCheck, CheckCircle, AlertCircle, Archive, Send,
  Copy, KeyRound, LayoutDashboard, History, Bold,
  Italic, Underline, List, ListOrdered, Quote, Heading2, Link2, Save, X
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
  const [resettingEditorId, setResettingEditorId] = useState('')
  const [resetPasswordResult, setResetPasswordResult] = useState(null)
  const [categories, setCategories] = useState([])
  const [categoryFormError, setCategoryFormError] = useState('')
  const [categorySuccess, setCategorySuccess] = useState('')
  const [creatingCategory, setCreatingCategory] = useState(false)
  const [categoryActionId, setCategoryActionId] = useState('')
  const [newCategory, setNewCategory] = useState({
    name: '',
    description: ''
  })
  const [activityRows, setActivityRows] = useState([])
  const [adminHistoryArticle, setAdminHistoryArticle] = useState(null)
  const [adminRevisions, setAdminRevisions] = useState([])
  const [adminHistoryLoading, setAdminHistoryLoading] = useState(false)
  const [adminRestoringId, setAdminRestoringId] = useState('')

  const [pdfFile, setPdfFile] = useState(null)
  const [pdfExtraction, setPdfExtraction] = useState(null)
  const [pdfHeadline, setPdfHeadline] = useState('')
  const [pdfSummary, setPdfSummary] = useState('')
  const [pdfCategory, setPdfCategory] = useState('')
  const [pdfUploading, setPdfUploading] = useState(false)
  const [pdfConverting, setPdfConverting] = useState(false)
  const [pdfError, setPdfError] = useState('')
  const [pdfSuccess, setPdfSuccess] = useState('')
  const [pdfConvertedArticle, setPdfConvertedArticle] = useState(null)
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
      const [articleRows, editorRows, categoryRows, activity] = await Promise.all([
        apiRequest('/api/admin/articles', { headers: getAuthHeaders() }),
        apiRequest('/api/admin/editors', { headers: getAuthHeaders() }),
        apiRequest('/api/admin/categories', { headers: getAuthHeaders() }),
        apiRequest('/api/admin/activity?limit=100', { headers: getAuthHeaders() })
      ])

      setArticles(Array.isArray(articleRows) ? articleRows : [])
      setEditors(Array.isArray(editorRows) ? editorRows : [])
      setCategories(Array.isArray(categoryRows) ? categoryRows : [])
      setActivityRows(Array.isArray(activity) ? activity : [])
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

  async function createCategory(event) {
    event.preventDefault()
    setCategoryFormError('')
    setCategorySuccess('')
    setCreatingCategory(true)

    try {
      await apiRequest('/api/admin/categories', {
        method: 'POST',
        headers: {
          ...getAuthHeaders(),
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          name: newCategory.name.trim(),
          description: newCategory.description.trim() || null
        })
      })

      setNewCategory({ name: '', description: '' })
      setCategorySuccess(
        'Category created successfully. Editors can now select it.'
      )

      await loadData()
    } catch (err) {
      setCategoryFormError(err.message || 'Could not create category.')
    } finally {
      setCreatingCategory(false)
    }
  }

  async function toggleCategory(category) {
    setCategoryFormError('')
    setCategorySuccess('')
    setCategoryActionId(category.id)

    try {
      await apiRequest(`/api/admin/categories/${category.id}/status`, {
        method: 'PATCH',
        headers: {
          ...getAuthHeaders(),
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          is_active: !category.is_active
        })
      })

      setCategorySuccess(
        `${category.name} has been ${category.is_active ? 'deactivated' : 'activated'}.`
      )

      await loadData()
    } catch (err) {
      setCategoryFormError(err.message || 'Could not update category.')
    } finally {
      setCategoryActionId('')
    }
  }
  async function resetEditorPassword(editor) {
    if (!window.confirm(`Reset the password for ${editor.display_name}?`)) return

    setError('')
    setResetPasswordResult(null)
    setResettingEditorId(editor.id)

    try {
      const result = await apiRequest(
        `/api/admin/editors/${editor.id}/reset-password`,
        {
          method: 'POST',
          headers: getAuthHeaders()
        }
      )

      setResetPasswordResult({
        editorId: editor.id,
        username: result.username,
        temporaryPassword: result.temporary_password
      })
    } catch (err) {
      setError(err.message || 'Could not reset editor password.')
    } finally {
      setResettingEditorId('')
    }
  }
  async function extractPdf(event) {
    event.preventDefault()
    setPdfError('')
    setPdfSuccess('')
    setPdfExtraction(null)
    setPdfConvertedArticle(null)

    if (!pdfFile) {
      setPdfError('Select a PDF file first.')
      return
    }

    if (!pdfFile.name.toLowerCase().endsWith('.pdf')) {
      setPdfError('Please select a PDF document.')
      return
    }

    if (pdfFile.size > 20 * 1024 * 1024) {
      setPdfError('The PDF must not exceed 20 MB.')
      return
    }

    setPdfUploading(true)

    try {
      const formData = new FormData()
      formData.append('file', pdfFile)

      const result = await apiRequest('/api/pdf/extract', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: formData
      })

      setPdfExtraction(result)
      setPdfHeadline(pdfFile.name.replace(/\.pdf$/i, '').slice(0, 240))
      setPdfSummary('')
      setPdfCategory(categories.find(item => item.is_active)?.name || '')

      setPdfSuccess(
        `Text extracted successfully from ${result.page_count} pages.`
      )
    } catch (err) {
      setPdfError(err.message || 'Could not extract PDF text.')
    } finally {
      setPdfUploading(false)
    }
  }

  async function convertPdfToDraft(event) {
    event.preventDefault()
    setPdfError('')
    setPdfSuccess('')

    if (!pdfExtraction?.media_asset_id) {
      setPdfError('Upload and extract a PDF first.')
      return
    }

    if (!pdfHeadline.trim() || pdfHeadline.trim().length < 5) {
      setPdfError('The headline must contain at least 5 characters.')
      return
    }

    if (!categories.some(
      item => item.is_active && item.name === pdfCategory
    )) {
      setPdfError('Choose an active newsroom category.')
      return
    }

    setPdfConverting(true)

    try {
      const result = await apiRequest(
        `/api/pdf/${pdfExtraction.media_asset_id}/draft`,
        {
          method: 'POST',
          headers: {
            ...getAuthHeaders(),
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            headline: pdfHeadline.trim(),
            category: pdfCategory,
            summary: pdfSummary.trim() || null,
            is_breaking: false
          })
        }
      )

      setPdfConvertedArticle(result.article)
      setPdfSuccess(
        `Draft created successfully: ${result.article.headline}`
      )

      await loadData()
    } catch (err) {
      setPdfError(err.message || 'Could not convert PDF into an article.')
    } finally {
      setPdfConverting(false)
    }
  }
  async function publishAdminArticle(article) {
    if (!window.confirm(`Publish "${article.headline}"?`)) return
    try {
      await apiRequest(`/api/articles/${article.id}/publish`, { method: 'POST', headers: getAuthHeaders() })
      await loadData()
    } catch (err) {
      setError(err.message || 'Could not publish article.')
    }
  }

  async function showAdminHistory(article) {
    setAdminHistoryArticle(article)
    setAdminRevisions([])
    setAdminHistoryLoading(true)
    try {
      const rows = await apiRequest(`/api/admin/articles/${article.id}/revisions`, { headers: getAuthHeaders() })
      setAdminRevisions(Array.isArray(rows) ? rows : [])
    } catch (err) {
      setError(err.message || 'Could not load article revisions.')
    } finally {
      setAdminHistoryLoading(false)
    }
  }

  async function restoreAdminRevision(revision) {
    if (!adminHistoryArticle) return
    if (!window.confirm(`Restore revision #${revision.revision_number} of "${adminHistoryArticle.headline}"?`)) return
    setAdminRestoringId(revision.id)
    try {
      await apiRequest(`/api/admin/articles/${adminHistoryArticle.id}/revisions/${revision.id}/restore`, { method: 'POST', headers: getAuthHeaders() })
      setAdminHistoryArticle(null)
      await loadData()
    } catch (err) {
      setError(err.message || 'Could not restore article revision.')
    } finally {
      setAdminRestoringId('')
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

                      <button
                        className="workspace-text-button"
                        disabled={resettingEditorId === editor.id}
                        onClick={() => resetEditorPassword(editor)}
                      >
                        <KeyRound size={14} />
                        {resettingEditorId === editor.id
                          ? 'Resetting...'
                          : 'Reset password'}
                      </button>

                      {resetPasswordResult?.editorId === editor.id && (
                        <div className="temporary-password">
                          <div>
                            <strong>New temporary password</strong>
                            <p>
                              Give this password to the editor. They must change
                              it at their next login.
                            </p>
                            <code>{resetPasswordResult.temporaryPassword}</code>
                          </div>
                          <button
                            className="workspace-secondary-button"
                            onClick={() => navigator.clipboard.writeText(
                              resetPasswordResult.temporaryPassword
                            )}
                          >
                            <Copy size={16} /> Copy
                          </button>
                        </div>
                      )}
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
            <span className="workspace-eyebrow">EDITORIAL DOCUMENTS</span>
            <h3>PDF upload and extraction</h3>
          </div>
          <FileText size={22} />
        </div>

        <ErrorMessage>{pdfError}</ErrorMessage>
        <SuccessMessage>{pdfSuccess}</SuccessMessage>

        <form className="workspace-inline-form" onSubmit={extractPdf}>
          <label>
            Select PDF document
            <input
              type="file"
              accept=".pdf,application/pdf"
              onChange={event => {
                setPdfFile(event.target.files?.[0] || null)
                setPdfExtraction(null)
                setPdfConvertedArticle(null)
                setPdfError('')
                setPdfSuccess('')
              }}
              required
            />
          </label>

          <button
            className="workspace-primary-button"
            disabled={!pdfFile || pdfUploading}
          >
            <FileText size={17} />
            {pdfUploading ? 'Extracting text...' : 'Upload and extract'}
          </button>
        </form>

        <p className="workspace-empty">
          Maximum file size: 20 MB. The PDF is stored privately by the backend.
        </p>

        {pdfExtraction && (
          <>
            <div className="workspace-stat-grid">
              <div className="workspace-stat">
                <span>Pages</span>
                <strong>{pdfExtraction.page_count}</strong>
              </div>
              <div className="workspace-stat">
                <span>Extracted characters</span>
                <strong>
                  {Number(pdfExtraction.extracted_characters).toLocaleString()}
                </strong>
              </div>
            </div>

            <div className="workspace-panel-heading">
              <div>
                <span className="workspace-eyebrow">EXTRACTED DOCUMENT</span>
                <h3>{pdfExtraction.filename}</h3>
              </div>
            </div>

            <label>
              Extracted text preview
              <textarea
                rows={12}
                value={pdfExtraction.extracted_text || ''}
                readOnly
              />
            </label>

            {pdfConvertedArticle ? (
              <div className="temporary-password">
                <div>
                  <strong>Article draft created</strong>
                  <p>
                    {pdfConvertedArticle.headline} — {pdfConvertedArticle.category}
                  </p>
                  <span className="workspace-status">
                    {pdfConvertedArticle.status}
                  </span>
                </div>
              </div>
            ) : (
              <form className="workspace-form" onSubmit={convertPdfToDraft}>
                <h3>Convert extracted text into an article draft</h3>

                <label>
                  Article headline
                  <input
                    value={pdfHeadline}
                    onChange={event => setPdfHeadline(event.target.value)}
                    minLength={5}
                    maxLength={240}
                    required
                  />
                </label>

                <label>
                  Category
                  <select
                    value={pdfCategory}
                    onChange={event => setPdfCategory(event.target.value)}
                    required
                  >
                    <option value="">Choose a category</option>
                    {categories
                      .filter(category => category.is_active)
                      .map(category => (
                        <option value={category.name} key={category.id}>
                          {category.name}
                        </option>
                      ))}
                  </select>
                </label>

                <label>
                  Summary (optional)
                  <textarea
                    rows={3}
                    maxLength={500}
                    value={pdfSummary}
                    onChange={event => setPdfSummary(event.target.value)}
                  />
                </label>

                <button
                  className="workspace-primary-button"
                  disabled={
                    pdfConverting ||
                    !categories.some(
                      item => item.is_active && item.name === pdfCategory
                    )
                  }
                >
                  {pdfConverting ? 'Creating draft...' : 'Create article draft'}
                </button>
              </form>
            )}
          </>
        )}
      </section>
      <section className="workspace-panel">
        <div className="workspace-panel-heading">
          <div>
            <span className="workspace-eyebrow">NEWSROOM SETTINGS</span>
            <h3>Manage news categories</h3>
          </div>
          <span className="workspace-count">
            {categories.filter(category => category.is_active).length} active / {categories.length} total
          </span>
        </div>

        <ErrorMessage>{categoryFormError}</ErrorMessage>
        <SuccessMessage>{categorySuccess}</SuccessMessage>

        <form className="workspace-inline-form" onSubmit={createCategory}>
          <label>
            Category name
            <input
              value={newCategory.name}
              onChange={event => setNewCategory({
                ...newCategory,
                name: event.target.value
              })}
              minLength={1}
              maxLength={80}
              placeholder="e.g. Health"
              required
            />
          </label>

          <label>
            Description (optional)
            <input
              value={newCategory.description}
              onChange={event => setNewCategory({
                ...newCategory,
                description: event.target.value
              })}
              placeholder="Brief description of this category"
            />
          </label>

          <button
            className="workspace-primary-button"
            disabled={creatingCategory}
          >
            <Plus size={17} />
            {creatingCategory ? 'Creating...' : 'Add category'}
          </button>
        </form>

        {loading ? <LoadingMessage /> : categories.length === 0 ? (
          <p className="workspace-empty">
            No categories have been created yet.
          </p>
        ) : (
          <div className="workspace-table-wrap">
            <table className="workspace-table">
              <thead>
                <tr>
                  <th>Category</th>
                  <th>Description</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {categories.map(category => (
                  <tr key={category.id}>
                    <td>
                      <strong>{category.name}</strong>
                      <small>{category.slug}</small>
                    </td>
                    <td>{category.description || '—'}</td>
                    <td>
                      <span className={`workspace-status ${
                        category.is_active ? 'is-active' : 'is-inactive'
                      }`}>
                        {category.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td>
                      <button
                        className="workspace-text-button"
                        disabled={categoryActionId === category.id}
                        onClick={() => toggleCategory(category)}
                      >
                        {categoryActionId === category.id
                          ? 'Updating...'
                          : category.is_active
                            ? 'Deactivate'
                            : 'Activate'}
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
                    <td className="workspace-actions-cell">
                      {article.status === 'draft' && (
                        <button className="workspace-text-button" onClick={() => publishAdminArticle(article)}>
                          <Send size={14} /> Publish
                        </button>
                      )}
                      <button className="workspace-text-button" onClick={() => showAdminHistory(article)}>
                        <History size={14} /> History
                      </button>
                      {article.status !== 'archived' && (
                        <button className="workspace-text-button danger" onClick={() => archiveArticle(article)}>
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

      {adminHistoryArticle && (
        <section className="workspace-panel">
          <div className="workspace-panel-heading">
            <div><span className="workspace-eyebrow">VERSION CONTROL</span><h3>Revision history: {adminHistoryArticle.headline}</h3></div>
            <button type="button" className="workspace-secondary-button" onClick={() => setAdminHistoryArticle(null)}>Close</button>
          </div>
          {adminHistoryLoading ? <LoadingMessage /> : adminRevisions.length === 0 ? <p className="workspace-empty">No previous revisions are available.</p> : (
            <div className="workspace-table-wrap"><table className="workspace-table"><thead><tr><th>Version</th><th>Changed by</th><th>Date</th><th>Headline</th><th>Action</th></tr></thead><tbody>
              {adminRevisions.map(revision => <tr key={revision.id}><td>#{revision.revision_number}</td><td>{revision.changed_by_name} (@{revision.changed_by_username})</td><td>{dateLabel(revision.changed_at)}</td><td>{revision.revision_data?.headline || '—'}</td><td><button className="workspace-text-button" disabled={adminRestoringId === revision.id} onClick={() => restoreAdminRevision(revision)}>{adminRestoringId === revision.id ? 'Restoring...' : 'Restore'}</button></td></tr>)}
            </tbody></table></div>
          )}
        </section>
      )}

      <section className="workspace-panel">
        <div className="workspace-panel-heading"><div><span className="workspace-eyebrow">ACCOUNTABILITY</span><h3>Editorial activity log</h3></div><span className="workspace-count">Latest {activityRows.length}</span></div>
        {loading ? <LoadingMessage /> : activityRows.length === 0 ? <p className="workspace-empty">No activity has been recorded yet.</p> : (
          <div className="workspace-table-wrap"><table className="workspace-table"><thead><tr><th>When</th><th>Person</th><th>Action</th><th>Item</th><th>Details</th></tr></thead><tbody>
            {activityRows.map(row => <tr key={row.id}><td>{dateLabel(row.created_at)}</td><td>{row.actor_name || 'System'}{row.actor_username ? ` (@${row.actor_username})` : ''}</td><td>{row.action}</td><td>{row.entity_type}{row.entity_id ? ` · ${row.entity_id.slice(0, 8)}` : ''}</td><td><code>{JSON.stringify(row.details || {})}</code></td></tr>)}
          </tbody></table></div>
        )}
      </section>

      <button className="workspace-refresh" onClick={loadData}>
        <RefreshCw size={16} /> Refresh newsroom data
      </button>
    </WorkspaceFrame>
  )
}

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[char]))
}

function tiptapToEditorHtml(node) {
  if (!node) return ''
  if (typeof node === 'string') return `<p>${escapeHtml(node).replace(/\n/g, '<br>')}</p>`
  if (node.type === 'text') {
    let html = escapeHtml(node.text)
    for (const mark of node.marks || []) {
      if (mark.type === 'bold') html = `<strong>${html}</strong>`
      if (mark.type === 'italic') html = `<em>${html}</em>`
      if (mark.type === 'underline') html = `<u>${html}</u>`
      if (mark.type === 'strike') html = `<s>${html}</s>`
      if (mark.type === 'code') html = `<code>${html}</code>`
      if (mark.type === 'link') {
        const href = mark.attrs?.href || ''
        if (/^(https?:|mailto:|\/)/i.test(href)) {
          html = `<a href="${escapeHtml(href)}">${html}</a>`
        }
      }
    }
    return html
  }
  const children = (node.content || []).map(tiptapToEditorHtml).join('')
  switch (node.type) {
    case 'doc': return children
    case 'paragraph': return `<p>${children || '<br>'}</p>`
    case 'heading': return `<h${Math.min(Math.max(node.attrs?.level || 2, 2), 4)}>${children}</h${Math.min(Math.max(node.attrs?.level || 2, 2), 4)}>`
    case 'bulletList': return `<ul>${children}</ul>`
    case 'orderedList': return `<ol>${children}</ol>`
    case 'listItem': return `<li>${children}</li>`
    case 'blockquote': return `<blockquote>${children}</blockquote>`
    case 'hardBreak': return '<br>'
    case 'horizontalRule': return '<hr>'
    case 'image': {
      const src = node.attrs?.src || ''
      if (!/^(https?:|\/)/i.test(src)) return ''
      return `<p><img src="${escapeHtml(src)}" alt="${escapeHtml(node.attrs?.alt || '')}"></p>`
    }
    default: return children
  }
}

function htmlToTiptapJson(html) {
  const doc = new DOMParser().parseFromString(`<div>${html || ''}</div>`, 'text/html')
  const root = doc.body.firstElementChild

  function inline(node, marks = []) {
    if (node.nodeType === Node.TEXT_NODE) {
      return node.nodeValue ? [{ type: 'text', text: node.nodeValue, ...(marks.length ? { marks } : {}) }] : []
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return []
    const tag = node.tagName.toLowerCase()
    if (tag === 'br') return [{ type: 'hardBreak' }]
    const next = [...marks]
    if (['strong', 'b'].includes(tag)) next.push({ type: 'bold' })
    if (['em', 'i'].includes(tag)) next.push({ type: 'italic' })
    if (tag === 'u') next.push({ type: 'underline' })
    if (['s', 'strike', 'del'].includes(tag)) next.push({ type: 'strike' })
    if (tag === 'code') next.push({ type: 'code' })
    if (tag === 'a') {
      const href = node.getAttribute('href') || ''
      if (/^(https?:|mailto:|\/)/i.test(href)) next.push({ type: 'link', attrs: { href } })
    }
    return [...node.childNodes].flatMap(child => inline(child, next))
  }

  function blocks(parent) {
    const output = []
    for (const node of parent.childNodes) {
      if (node.nodeType === Node.TEXT_NODE) {
        const text = node.nodeValue.trim()
        if (text) output.push({ type: 'paragraph', content: [{ type: 'text', text }] })
        continue
      }
      if (node.nodeType !== Node.ELEMENT_NODE) continue
      const tag = node.tagName.toLowerCase()
      if (tag === 'ul' || tag === 'ol') {
        output.push({
          type: tag === 'ul' ? 'bulletList' : 'orderedList',
          content: [...node.children].filter(child => child.tagName.toLowerCase() === 'li').map(li => ({
            type: 'listItem', content: blocks(li)
          }))
        })
      } else if (tag === 'blockquote') {
        output.push({ type: 'blockquote', content: blocks(node) })
      } else if (/^h[2-4]$/.test(tag)) {
        output.push({ type: 'heading', attrs: { level: Number(tag[1]) }, content: inline(node) })
      } else if (tag === 'hr') {
        output.push({ type: 'horizontalRule' })
      } else if (tag === 'img') {
        const src = node.getAttribute('src') || ''
        if (/^(https?:|\/)/i.test(src)) output.push({ type: 'image', attrs: { src, alt: node.getAttribute('alt') || '' } })
      } else if (tag === 'p' || tag === 'div' || tag === 'li') {
        output.push({ type: 'paragraph', content: inline(node) })
      } else {
        const children = blocks(node)
        output.push(...children)
      }
    }
    return output
  }

  const content = blocks(root)
  return { type: 'doc', content: content.length ? content : [{ type: 'paragraph' }] }
}

function RichTextComposer({ value, onChange }) {
  const editorRef = useRef(null)
  useEffect(() => {
    if (editorRef.current && editorRef.current.innerHTML !== value) {
      editorRef.current.innerHTML = value || '<p><br></p>'
    }
  }, [value])

  function command(name, argument) {
    editorRef.current?.focus()
    document.execCommand(name, false, argument)
    onChange(editorRef.current?.innerHTML || '')
  }

  function link() {
    const url = window.prompt('Enter a full https:// or mailto: link')
    if (!url) return
    if (!/^(https?:\/\/|mailto:)/i.test(url)) {
      window.alert('Only https:// and mailto: links are supported.')
      return
    }
    command('createLink', url)
  }

  const tools = [
    ['Bold', <Bold size={15} />, () => command('bold')],
    ['Italic', <Italic size={15} />, () => command('italic')],
    ['Underline', <Underline size={15} />, () => command('underline')],
    ['Heading 2', <Heading2 size={15} />, () => command('formatBlock', 'h2')],
    ['Bullet list', <List size={15} />, () => command('insertUnorderedList')],
    ['Numbered list', <ListOrdered size={15} />, () => command('insertOrderedList')],
    ['Quote', <Quote size={15} />, () => command('formatBlock', 'blockquote')],
    ['Link', <Link2 size={15} />, link],
  ]

  return (
    <div className="rich-editor-shell">
      <div className="rich-editor-toolbar" role="toolbar" aria-label="Article formatting">
        {tools.map(([label, icon, action]) => (
          <button key={label} type="button" title={label} aria-label={label}
            onMouseDown={event => event.preventDefault()} onClick={action}>
            {icon}
          </button>
        ))}
        <button type="button" title="Clear formatting" onMouseDown={event => event.preventDefault()}
          onClick={() => command('removeFormat')}>Clear</button>
      </div>
      <div ref={editorRef} className="rich-editor-content" contentEditable suppressContentEditableWarning
        role="textbox" aria-multiline="true" data-placeholder="Write the full report here..."
        onInput={event => onChange(event.currentTarget.innerHTML)} />
      <p className="rich-editor-hint">Formatting is saved as structured article content. Featured photos are uploaded separately below.</p>
    </div>
  )
}

export function EditorDashboard() {
  const { user, status } = useWorkspaceAccess('editor')
  const [articles, setArticles] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [formError, setFormError] = useState('')
  const [success, setSuccess] = useState('')
  const [saving, setSaving] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [imageFile, setImageFile] = useState(null)
  const [historyArticle, setHistoryArticle] = useState(null)
  const [revisions, setRevisions] = useState([])
  const [historyLoading, setHistoryLoading] = useState(false)
  const [restoringId, setRestoringId] = useState('')
  const [pdfFile, setPdfFile] = useState(null)
  const [pdfResult, setPdfResult] = useState(null)
  const [pdfHeadline, setPdfHeadline] = useState('')
  const [pdfCategory, setPdfCategory] = useState('')
  const [pdfSummary, setPdfSummary] = useState('')
  const [pdfLoading, setPdfLoading] = useState(false)
  const [pdfConverting, setPdfConverting] = useState(false)
  const [pdfError, setPdfError] = useState('')
  const [pdfMessage, setPdfMessage] = useState('')
  const [draft, setDraft] = useState({ headline: '', summary: '', category: '', is_breaking: false })
  const [editorHtml, setEditorHtml] = useState('<p><br></p>')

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
      setDraft(current => ({
        ...current,
        category: current.category || (Array.isArray(categoryRows) ? categoryRows[0] || '' : '')
      }))
    } catch (err) {
      setError(err.message || 'Could not load editor data.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (status === 'ready') loadData()
  }, [status, loadData])

  function resetComposer() {
    setEditingId(null)
    setDraft({ headline: '', summary: '', category: categories[0] || '', is_breaking: false })
    setEditorHtml('<p><br></p>')
    setImageFile(null)
    setFormError('')
    setSuccess('')
  }

  async function editArticle(article) {
    setFormError('')
    setSuccess('')
    try {
      const result = await apiRequest(`/api/articles/${article.id}`, { headers: getAuthHeaders() })
      setEditingId(result.id)
      setDraft({
        headline: result.headline || '',
        summary: result.summary || '',
        category: result.category || categories[0] || '',
        is_breaking: Boolean(result.is_breaking)
      })
      setEditorHtml(tiptapToEditorHtml(result.body) || '<p><br></p>')
      setImageFile(null)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch (err) {
      setFormError(err.message || 'Could not load this draft for editing.')
    }
  }

  async function saveArticle(event) {
    event.preventDefault()
    setFormError('')
    setSuccess('')
    if (!categories.includes(draft.category)) {
      setFormError('Select an active category.')
      return
    }
    const body = htmlToTiptapJson(editorHtml)
    const hasContent = node => node?.type === 'text'
      ? Boolean(node.text?.trim())
      : node?.type === 'image' || (node?.content || []).some(hasContent)
    if (!hasContent(body)) {
      setFormError('Write the article content before saving.')
      return
    }

    setSaving(true)
    try {
      const payload = {
        headline: draft.headline.trim(),
        summary: draft.summary.trim() || null,
        category: draft.category,
        is_breaking: draft.is_breaking,
        body
      }
      let saved
      if (editingId) {
        saved = await apiRequest(`/api/articles/${editingId}`, {
          method: 'PUT',
          headers: { ...getAuthHeaders(), 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        })
      } else {
        saved = await apiRequest('/api/articles', {
          method: 'POST',
          headers: { ...getAuthHeaders(), 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        })
      }

      // Keep the new article id in the form if the optional image upload fails,
      // so the editor can retry without accidentally creating a duplicate draft.
      setEditingId(saved.id)
      if (imageFile) {
        if (imageFile.size > 5 * 1024 * 1024) {
          throw new Error('Featured images must not exceed 5 MB.')
        }
        const form = new FormData()
        form.append('image', imageFile)
        await apiRequest(`/api/articles/${saved.id}/image`, {
          method: 'POST', headers: getAuthHeaders(), body: form
        })
      }
      const message = editingId ? 'Draft updated successfully.' : 'Article draft saved successfully.'
      resetComposer()
      setSuccess(message)
      await loadData()
    } catch (err) {
      setFormError(err.message || 'Could not save the article.')
    } finally {
      setSaving(false)
    }
  }

  async function publishArticle(article) {
    if (!window.confirm(`Publish "${article.headline}"? This will make the story public.`)) return
    try {
      await apiRequest(`/api/articles/${article.id}/publish`, {
        method: 'POST', headers: getAuthHeaders()
      })
      setSuccess(`Published: ${article.headline}`)
      await loadData()
    } catch (err) {
      setError(err.message || 'Could not publish this article.')
    }
  }

  async function showHistory(article) {
    setHistoryArticle(article)
    setRevisions([])
    setHistoryLoading(true)
    try {
      const rows = await apiRequest(`/api/articles/${article.id}/revisions`, { headers: getAuthHeaders() })
      setRevisions(Array.isArray(rows) ? rows : [])
    } catch (err) {
      setError(err.message || 'Could not load revision history.')
    } finally {
      setHistoryLoading(false)
    }
  }

  async function restoreRevision(revision) {
    if (!historyArticle) return
    if (!window.confirm(`Restore revision ${revision.revision_number} of "${historyArticle.headline}"? The current version will first be saved as a new revision.`)) return
    setRestoringId(revision.id)
    try {
      await apiRequest(`/api/articles/${historyArticle.id}/revisions/${revision.id}/restore`, {
        method: 'POST', headers: getAuthHeaders()
      })
      setSuccess(`Revision ${revision.revision_number} restored.`)
      setHistoryArticle(null)
      await loadData()
    } catch (err) {
      setError(err.message || 'Could not restore this revision.')
    } finally {
      setRestoringId('')
    }
  }

  async function extractEditorPdf(event) {
    event.preventDefault()
    setPdfError('')
    setPdfMessage('')
    setPdfResult(null)
    if (!pdfFile || !pdfFile.name.toLowerCase().endsWith('.pdf')) {
      setPdfError('Choose a PDF file.')
      return
    }
    if (pdfFile.size > 20 * 1024 * 1024) {
      setPdfError('PDF files must not exceed 20 MB.')
      return
    }
    setPdfLoading(true)
    try {
      const form = new FormData()
      form.append('file', pdfFile)
      const result = await apiRequest('/api/pdf/extract', {
        method: 'POST', headers: getAuthHeaders(), body: form
      })
      setPdfResult(result)
      setPdfHeadline(pdfFile.name.replace(/\.pdf$/i, '').slice(0, 240))
      setPdfCategory(categories[0] || '')
      setPdfSummary('')
      setPdfMessage(`Extracted ${result.extracted_characters.toLocaleString()} characters from ${result.page_count} pages.`)
    } catch (err) {
      setPdfError(err.message || 'PDF extraction failed.')
    } finally {
      setPdfLoading(false)
    }
  }

  async function convertEditorPdf(event) {
    event.preventDefault()
    setPdfError('')
    if (!pdfResult?.media_asset_id) return setPdfError('Extract a PDF first.')
    if (!categories.includes(pdfCategory)) return setPdfError('Choose an active category.')
    setPdfConverting(true)
    try {
      const result = await apiRequest(`/api/pdf/${pdfResult.media_asset_id}/draft`, {
        method: 'POST', headers: { ...getAuthHeaders(), 'Content-Type': 'application/json' },
        body: JSON.stringify({ headline: pdfHeadline.trim(), category: pdfCategory, summary: pdfSummary.trim() || null, is_breaking: false })
      })
      setPdfMessage(`Draft created: ${result.article.headline}`)
      setPdfResult(null)
      setPdfFile(null)
      await loadData()
    } catch (err) {
      setPdfError(err.message || 'Could not convert the PDF into a draft.')
    } finally {
      setPdfConverting(false)
    }
  }

  if (status !== 'ready' || !user) return <LoadingMessage />
  const publishedCount = articles.filter(item => item.status === 'published').length
  const draftCount = articles.filter(item => item.status === 'draft').length

  return (
    <WorkspaceFrame user={user} title="Editorial workspace" description="Write, revise, illustrate and publish your newsroom reports.">
      <ErrorMessage>{error}</ErrorMessage>
      <SuccessMessage>{success}</SuccessMessage>

      <div className="workspace-stat-grid editor-stat-grid">
        <div className="workspace-stat"><span>My articles</span><strong>{articles.length}</strong><FileText size={21} /></div>
        <div className="workspace-stat"><span>Drafts</span><strong>{draftCount}</strong><FileText size={21} /></div>
        <div className="workspace-stat"><span>Published</span><strong>{publishedCount}</strong><Newspaper size={21} /></div>
      </div>

      <section className="workspace-panel" id="article-composer">
        <div className="workspace-panel-heading">
          <div><span className="workspace-eyebrow">EDITORIAL WRITING</span><h3>{editingId ? 'Edit article draft' : 'Create a news article'}</h3></div>
          {editingId ? <button className="workspace-secondary-button" type="button" onClick={resetComposer}><X size={15} /> Cancel edit</button> : <Plus size={22} />}
        </div>
        <ErrorMessage>{formError}</ErrorMessage>
        <form className="workspace-form article-create-form" onSubmit={saveArticle}>
          <label>Headline<input value={draft.headline} onChange={event => setDraft({ ...draft, headline: event.target.value })} minLength={5} maxLength={240} required /></label>
          <label>Summary<textarea rows={2} maxLength={500} value={draft.summary} onChange={event => setDraft({ ...draft, summary: event.target.value })} /></label>
          <label>Category<select value={draft.category} onChange={event => setDraft({ ...draft, category: event.target.value })} required><option value="">Choose category</option>{categories.map(category => <option value={category} key={category}>{category}</option>)}</select></label>
          <label className="workspace-checkbox-label"><input type="checkbox" checked={draft.is_breaking} onChange={event => setDraft({ ...draft, is_breaking: event.target.checked })} /> Mark as breaking news</label>
          <div className="workspace-field"><span>Article content</span><RichTextComposer value={editorHtml} onChange={setEditorHtml} /></div>
          <label>Featured image (JPEG, PNG or WebP, up to 5 MB)<input type="file" accept="image/jpeg,image/png,image/webp" onChange={event => setImageFile(event.target.files?.[0] || null)} /></label>
          {imageFile && <p className="rich-editor-hint">Selected image: {imageFile.name} ({(imageFile.size / 1024 / 1024).toFixed(2)} MB)</p>}
          <button className="workspace-primary-button" disabled={saving || categories.length === 0}><Save size={16} />{saving ? 'Saving...' : editingId ? 'Save changes' : 'Save as draft'}</button>
        </form>
      </section>

      <section className="workspace-panel">
        <div className="workspace-panel-heading"><div><span className="workspace-eyebrow">PDF IMPORT</span><h3>Import a report from PDF</h3></div><FileText size={22} /></div>
        <ErrorMessage>{pdfError}</ErrorMessage><SuccessMessage>{pdfMessage}</SuccessMessage>
        <form className="workspace-inline-form" onSubmit={extractEditorPdf}>
          <label>Select PDF<input type="file" accept="application/pdf,.pdf" onChange={event => { setPdfFile(event.target.files?.[0] || null); setPdfResult(null); setPdfError('') }} required /></label>
          <button className="workspace-primary-button" disabled={!pdfFile || pdfLoading}>{pdfLoading ? 'Extracting...' : 'Upload and extract'}</button>
        </form>
        {pdfResult && <>
          <p className="rich-editor-hint">{pdfResult.filename} · {pdfResult.page_count} pages · {pdfResult.extracted_characters.toLocaleString()} characters</p>
          <label>Extracted text preview<textarea rows={10} value={pdfResult.extracted_text} readOnly /></label>
          <form className="workspace-form" onSubmit={convertEditorPdf}>
            <label>Article headline<input value={pdfHeadline} onChange={event => setPdfHeadline(event.target.value)} minLength={5} maxLength={240} required /></label>
            <label>Category<select value={pdfCategory} onChange={event => setPdfCategory(event.target.value)} required><option value="">Choose category</option>{categories.map(category => <option key={category} value={category}>{category}</option>)}</select></label>
            <label>Summary<textarea rows={2} maxLength={500} value={pdfSummary} onChange={event => setPdfSummary(event.target.value)} /></label>
            <button className="workspace-primary-button" disabled={pdfConverting}>{pdfConverting ? 'Converting...' : 'Create editable draft'}</button>
          </form>
        </>}
      </section>

      <section className="workspace-panel">
        <div className="workspace-panel-heading"><div><span className="workspace-eyebrow">MY NEWSROOM</span><h3>My articles</h3></div><span className="workspace-count">{articles.length} articles</span></div>
        {loading ? <LoadingMessage /> : articles.length === 0 ? <p className="workspace-empty">You have not created any articles yet.</p> : (
          <div className="workspace-table-wrap"><table className="workspace-table"><thead><tr><th>Headline</th><th>Category</th><th>Status</th><th>Updated</th><th>Actions</th></tr></thead><tbody>
            {articles.map(article => <tr key={article.id}><td><strong>{article.headline}</strong></td><td>{article.category}</td><td><span className="workspace-status">{article.status}</span></td><td>{dateLabel(article.updated_at)}</td><td className="workspace-actions-cell">
              {article.status === 'draft' && <button className="workspace-text-button" onClick={() => editArticle(article)}><FileText size={14} /> Edit</button>}
              <button className="workspace-text-button" onClick={() => showHistory(article)}><History size={14} /> History</button>
              {article.status === 'draft' && <button className="workspace-text-button" onClick={() => publishArticle(article)}><Send size={14} /> Publish</button>}
            </td></tr>)}
          </tbody></table></div>
        )}
      </section>

      {historyArticle && <section className="workspace-panel">
        <div className="workspace-panel-heading"><div><span className="workspace-eyebrow">VERSION CONTROL</span><h3>Revision history: {historyArticle.headline}</h3></div><button type="button" className="workspace-secondary-button" onClick={() => setHistoryArticle(null)}><X size={15} /> Close</button></div>
        {historyLoading ? <LoadingMessage /> : revisions.length === 0 ? <p className="workspace-empty">No saved revisions yet. Changes will appear here after the next edit or publish.</p> : <div className="workspace-table-wrap"><table className="workspace-table"><thead><tr><th>Version</th><th>Changed by</th><th>Date</th><th>Headline in version</th><th>Action</th></tr></thead><tbody>
          {revisions.map(revision => <tr key={revision.id}><td>#{revision.revision_number}</td><td>{revision.changed_by_name} (@{revision.changed_by_username})</td><td>{dateLabel(revision.changed_at)}</td><td>{revision.revision_data?.headline || '—'}</td><td><button className="workspace-text-button" disabled={restoringId === revision.id} onClick={() => restoreRevision(revision)}>{restoringId === revision.id ? 'Restoring...' : 'Restore'}</button></td></tr>)}
        </tbody></table></div>}
      </section>}

      <button className="workspace-refresh" onClick={loadData}><RefreshCw size={16} /> Refresh my articles</button>
    </WorkspaceFrame>
  )
}
