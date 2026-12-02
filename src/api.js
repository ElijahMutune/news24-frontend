const API_BASE = import.meta.env.VITE_API_BASE_URL || ''

export async function apiRequest(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      Accept: 'application/json',
      ...(options.headers || {}),
    },
  })

  if (response.status === 204) return null

  const contentType = response.headers.get('content-type') || ''
  const result = contentType.includes('application/json')
    ? await response.json()
    : await response.text()

  if (!response.ok) {
    throw new Error(
      result?.error ||
      (typeof result === 'string' ? result : null) ||
      `Request failed (${response.status})`
    )
  }

  return result
}

export function mediaUrl(path) {
  if (!path) return null

  if (/^https?:\/\//i.test(path)) return path

  return `${API_BASE}${path.startsWith('/') ? path : `/${path}`}`
}

export function getPublicArticles({ q, category, limit = 50 } = {}) {
  const params = new URLSearchParams({ limit: String(limit) })

  if (q) params.set('q', q)
  if (category) params.set('category', category)

  return apiRequest(`/api/public/articles?${params.toString()}`)
}

export function getCategories() {
  return apiRequest('/api/public/categories')
}

export function getBreakingNews() {
  return apiRequest('/api/live/breaking')
}

export function getPublicArticle(slug) {
  return apiRequest(`/api/public/articles/${encodeURIComponent(slug)}`)
}