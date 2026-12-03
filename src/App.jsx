import { useCallback, useEffect, useState } from 'react'
import {
  Link,
  Route,
  Routes,
  useNavigate,
  useParams,
  useSearchParams,
} from 'react-router-dom'

import {
  Search,
  Menu,
  X,
  Clock3,
  ChevronRight,
  Radio,
  ArrowUpRight,
  RefreshCw,
} from 'lucide-react'

import {
  apiRequest,
  getCategories,
  getPublicArticles,
  getPublicArticle,
  getBreakingNews,
  mediaUrl,
} from './api'

import {
  LoginPage,
  ChangePasswordPage,
  AdminDashboard,
  EditorDashboard
} from './Workspace'
import './App.css'

function formatDate(value) {
  if (!value) return ''

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return ''

  return new Intl.DateTimeFormat('en-KE', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date)
}

function SiteHeader({ categories }) {
  const [search, setSearch] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)
  const navigate = useNavigate()

  function submitSearch(event) {
    event.preventDefault()
    const value = search.trim()

    navigate(value ? `/?q=${encodeURIComponent(value)}` : '/')
    setMenuOpen(false)
  }

  return (
    <header className="site-header">
      <div className="masthead">
        <div className="masthead-inner">
          <Link to="/" className="brand" aria-label="NEWS24 home">
            <span className="brand-news">NEWS</span>
            <span className="brand-number">24</span>
          </Link>

          <div className="masthead-right">
            <span className="brand-description">
              INDEPENDENT. INFORMED. CONNECTED.
            </span>

            <form className="search-form" onSubmit={submitSearch}>
              <input
                value={search}
                onChange={event => setSearch(event.target.value)}
                placeholder="Search NEWS24"
                aria-label="Search news"
              />
              <button type="submit" aria-label="Submit search">
                <Search size={19} />
              </button>
            </form>
          </div>

          <button
            className="mobile-menu-button"
            onClick={() => setMenuOpen(value => !value)}
            aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}
          >
            {menuOpen ? <X /> : <Menu />}
          </button>
        </div>
      </div>

      <nav className={`main-navigation ${menuOpen ? 'navigation-open' : ''}`}>
        <div className="navigation-inner">
          <Link
            to="/"
            className="nav-home"
            onClick={() => setMenuOpen(false)}
          >
            Home
          </Link>

          <Link
            to="/login"
            className="staff-navigation-link"
            onClick={() => setMenuOpen(false)}
          >
            Staff sign in
          </Link>
          {categories.map(category => (
            <Link
              key={category}
              to={`/category/${encodeURIComponent(category)}`}
              onClick={() => setMenuOpen(false)}
            >
              {category}
            </Link>
          ))}
        </div>
      </nav>
    </header>
  )
}

function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <Link to="/" className="footer-brand">NEWS24</Link>
        <p>Independent. Informed. Connected.</p>
        <span>© {new Date().getFullYear()} NEWS24</span>
      </div>
    </footer>
  )
}

function SectionHeading({ title, description }) {
  return (
    <div className="section-heading">
      <div>
        <h2>{title}</h2>
        {description && <p>{description}</p>}
      </div>
      <span className="section-heading-line" />
    </div>
  )
}

function StoryImage({ story, className = '' }) {
  if (!story.featured_image_path) return null

  return (
    <Link
      to={`/article/${encodeURIComponent(story.slug)}`}
      className={`story-image ${className}`}
      aria-label={`Read ${story.headline}`}
    >
      <img
        src={mediaUrl(story.featured_image_path)}
        alt={story.headline}
        loading="lazy"
      />
    </Link>
  )
}

function StoryMeta({ story }) {
  return (
    <div className="story-meta">
      {story.category && <span className="story-category">{story.category}</span>}

      {story.author_name && <span>{story.author_name}</span>}

      {story.published_at && (
        <span className="story-date">
          <Clock3 size={13} />
          {formatDate(story.published_at)}
        </span>
      )}
    </div>
  )
}

function StoryCard({ story, variant = 'standard' }) {
  return (
    <article className={`story-card story-${variant}`}>
      <StoryImage story={story} />

      <div className="story-content">
        <StoryMeta story={story} />

        <h3>
          <Link to={`/article/${encodeURIComponent(story.slug)}`}>
            {story.headline}
          </Link>
        </h3>

        {story.summary && <p>{story.summary}</p>}

        <Link
          className="read-story-link"
          to={`/article/${encodeURIComponent(story.slug)}`}
        >
          Read full story <ArrowUpRight size={15} />
        </Link>
      </div>
    </article>
  )
}

function BreakingTicker({ stories }) {
  if (!stories.length) return null

  return (
    <div className="breaking-bar">
      <div className="breaking-label">
        <span className="breaking-pulse" />
        BREAKING NEWS
      </div>

      <div className="breaking-content">
        {stories.map(story => (
          <Link
            key={story.id}
            to={`/article/${encodeURIComponent(story.slug)}`}
            className="breaking-headline"
          >
            {story.headline}
            <ChevronRight size={15} />
          </Link>
        ))}
      </div>
    </div>
  )
}

function LoadingState() {
  return (
    <div className="status-panel">
      <RefreshCw className="spin" size={22} />
      <p>Loading news from NEWS24...</p>
    </div>
  )
}

function ErrorState({ message, retry }) {
  return (
    <div className="status-panel status-error">
      <h2>We couldn't load the news</h2>
      <p>{message}</p>
      <button className="primary-button" onClick={retry}>
        Try again
      </button>
    </div>
  )
}

function EmptyState({ message }) {
  return (
    <div className="status-panel">
      <p>{message}</p>
    </div>
  )
}

function HomePage() {
  const [searchParams] = useSearchParams()
  const query = searchParams.get('q') || ''

  const [articles, setArticles] = useState([])
  const [breaking, setBreaking] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const refresh = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const stories = await getPublicArticles({ q: query, limit: 50 })
      setArticles(Array.isArray(stories) ? stories : [])
    } catch (err) {
      setError(err.message || 'Could not connect to the NEWS24 API.')
    }

    try {
      const alerts = await getBreakingNews()
      setBreaking(Array.isArray(alerts) ? alerts : [])
    } catch {
      setBreaking([])
    }

    setLoading(false)
  }, [query])

  useEffect(() => {
    refresh()

    const stream = new EventSource('/api/live/stream')
    stream.addEventListener('news_update', refresh)
    stream.addEventListener('stream_status', event => {
      if (event.data === 'connected') refresh()
    })
    stream.onerror = () => {
      // EventSource retries automatically; the server also rebinds its PostgreSQL listener.
    }

    return () => stream.close()
  }, [refresh])

  if (loading && articles.length === 0 && !error) {
    return (
      <>
        <BreakingTicker stories={breaking} />
        <main className="page-container">
          <LoadingState />
        </main>
      </>
    )
  }

  return (
    <>
      <BreakingTicker stories={breaking} />

      <main className="page-container">
        {query && (
          <div className="search-results-title">
            <span>SEARCH RESULTS</span>
            <h1>Results for "{query}"</h1>
          </div>
        )}

        {error ? (
          <ErrorState message={error} retry={refresh} />
        ) : articles.length === 0 ? (
          <EmptyState message="There are currently no published stories matching this request." />
        ) : (
          <>
            <SectionHeading
              title={query ? 'Search results' : 'Top stories'}
              description={query ? 'Published stories matching your search' : 'The latest stories from NEWS24'}
            />

            <div className="top-stories-grid">
              <section className="lead-story">
                <StoryImage story={articles[0]} className="lead-image" />
                <div className="lead-story-content">
                  <StoryMeta story={articles[0]} />
                  <h1>
                    <Link to={`/article/${encodeURIComponent(articles[0].slug)}`}>
                      {articles[0].headline}
                    </Link>
                  </h1>
                  {articles[0].summary && (
                    <p>{articles[0].summary}</p>
                  )}
                  <Link
                    className="primary-button"
                    to={`/article/${encodeURIComponent(articles[0].slug)}`}
                  >
                    Read the full story <ArrowUpRight size={17} />
                  </Link>
                </div>
              </section>

              {articles.length > 1 && (
                <aside className="side-stories">
                  {articles.slice(1, 3).map(story => (
                    <StoryCard key={story.id} story={story} variant="compact" />
                  ))}
                </aside>
              )}
            </div>

            {articles.length > 3 && (
              <section className="latest-section">
                <SectionHeading title="Latest news" />

                <div className="latest-grid">
                  {articles.slice(3).map(story => (
                    <StoryCard key={story.id} story={story} />
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </main>
    </>
  )
}

function CategoryPage() {
  const { category } = useParams()
  const decodedCategory = decodeURIComponent(category)

  const [articles, setArticles] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const stories = await getPublicArticles({
        category: decodedCategory,
        limit: 100,
      })

      setArticles(Array.isArray(stories) ? stories : [])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [decodedCategory])

  useEffect(() => {
    load()
  }, [load])

  return (
    <main className="page-container inner-page">
      <div className="category-page-heading">
        <span>NEWS24 / CATEGORY</span>
        <h1>{decodedCategory}</h1>
      </div>

      {loading ? (
        <LoadingState />
      ) : error ? (
        <ErrorState message={error} retry={load} />
      ) : articles.length === 0 ? (
        <EmptyState message={`There are currently no published stories in ${decodedCategory}.`} />
      ) : (
        <div className="latest-grid">
          {articles.map(story => (
            <StoryCard key={story.id} story={story} />
          ))}
        </div>
      )}
    </main>
  )
}

function renderArticleNode(node, index) {
  if (!node) return null

  if (node.type === 'text') {
    let output = node.text

    for (const mark of node.marks || []) {
      switch (mark.type) {
        case 'bold':
          output = <strong>{output}</strong>
          break
        case 'italic':
          output = <em>{output}</em>
          break
        case 'underline':
          output = <u>{output}</u>
          break
        case 'strike':
          output = <s>{output}</s>
          break
        case 'code':
          output = <code>{output}</code>
          break
        case 'link': {
          const href = mark.attrs?.href || '#'
          const safeHref = /^(https?:|mailto:|\/)/i.test(href) ? href : '#'

          output = (
            <a href={safeHref} target="_blank" rel="noreferrer">
              {output}
            </a>
          )
          break
        }
        default:
          break
      }
    }

    return <span key={index}>{output}</span>
  }

  const children = (node.content || []).map((child, childIndex) =>
    renderArticleNode(child, `${index}-${childIndex}`)
  )

  switch (node.type) {
    case 'doc':
      return <div key={index}>{children}</div>
    case 'paragraph':
      return <p key={index}>{children}</p>
    case 'heading': {
      const level = Math.min(Math.max(node.attrs?.level || 2, 2), 4)
      const Heading = `h${level}`
      return <Heading key={index}>{children}</Heading>
    }
    case 'bulletList':
      return <ul key={index}>{children}</ul>
    case 'orderedList':
      return <ol key={index}>{children}</ol>
    case 'listItem':
      return <li key={index}>{children}</li>
    case 'blockquote':
      return <blockquote key={index}>{children}</blockquote>
    case 'hardBreak':
      return <br key={index} />
    case 'horizontalRule':
      return <hr key={index} />
    case 'image':
      return node.attrs?.src ? (
        <figure key={index}>
          <img src={mediaUrl(node.attrs.src)} alt={node.attrs.alt || ''} />
          {node.attrs.title && <figcaption>{node.attrs.title}</figcaption>}
        </figure>
      ) : null
    default:
      return <div key={index}>{children}</div>
  }
}

function ArticlePage() {
  const { slug } = useParams()

  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const data = await getPublicArticle(slug)
      setResult(data)
    } catch (err) {
      setError(err.message)
      setResult(null)
    } finally {
      setLoading(false)
    }
  }, [slug])

  useEffect(() => {
    load()
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [load])

  if (loading) {
    return <main className="page-container"><LoadingState /></main>
  }

  if (error || !result?.article) {
    return (
      <main className="page-container inner-page">
        <ErrorState message={error || 'This published story could not be found.'} retry={load} />
      </main>
    )
  }

  const article = result.article

  return (
    <main className="page-container article-page">
      <div className="article-breadcrumb">
        <Link to="/">Home</Link>
        <ChevronRight size={14} />
        <Link to={`/category/${encodeURIComponent(article.category)}`}>
          {article.category}
        </Link>
      </div>

      <article>
        <header className="article-header">
          <span className="article-category">{article.category}</span>

          {article.is_breaking && (
            <span className="article-breaking">BREAKING NEWS</span>
          )}

          <h1>{article.headline}</h1>

          {article.summary && (
            <p className="article-summary">{article.summary}</p>
          )}

          <div className="article-byline">
            <span>By {result.author_name}</span>
            {article.published_at && (
              <span>{formatDate(article.published_at)}</span>
            )}
          </div>
        </header>

        {article.featured_image_path && (
          <figure className="article-hero-image">
            <img
              src={mediaUrl(article.featured_image_path)}
              alt={article.headline}
            />
          </figure>
        )}

        <div className="article-body">
          {typeof article.body === 'string'
            ? <p>{article.body}</p>
            : renderArticleNode(article.body, 'root')}
        </div>

        <div className="article-end">
          <span>NEWS24</span>
          <p>End of article</p>
        </div>
      </article>
    </main>
  )
}

function NotFoundPage() {
  return (
    <main className="page-container inner-page">
      <div className="status-panel">
        <h1>Page not found</h1>
        <Link className="primary-button" to="/">Return to NEWS24</Link>
      </div>
    </main>
  )
}

export default function App() {
  const [categories, setCategories] = useState([])

  useEffect(() => {
    let active = true

    getCategories()
      .then(result => {
        if (active) setCategories(Array.isArray(result) ? result : [])
      })
      .catch(() => {
        if (active) setCategories([])
      })

    return () => {
      active = false
    }
  }, [])

  return (
    <div className="app-shell">
      <SiteHeader categories={categories} />

      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/category/:category" element={<CategoryPage />} />
        <Route path="/article/:slug" element={<ArticlePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/change-password" element={<ChangePasswordPage />} />
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/editor-dashboard" element={<EditorDashboard />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>

      <SiteFooter />
    </div>
  )
}
