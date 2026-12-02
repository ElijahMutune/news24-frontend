const SESSION_KEY = 'news24_session'

export function getSession() {
  try {
    const value = sessionStorage.getItem(SESSION_KEY)
    return value ? JSON.parse(value) : null
  } catch {
    return null
  }
}

export function saveSession(response) {
  const session = {
    accessToken: response.access_token,
    user: response.user,
    mustChangePassword: Boolean(response.must_change_password),
  }

  sessionStorage.setItem(SESSION_KEY, JSON.stringify(session))
  return session
}

export function clearSession() {
  sessionStorage.removeItem(SESSION_KEY)
}

export function getAuthHeaders() {
  const session = getSession()

  return session?.accessToken
    ? { Authorization: `Bearer ${session.accessToken}` }
    : {}
}