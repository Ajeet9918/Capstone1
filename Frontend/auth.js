const Auth = (() => {

  const API         = 'http://localhost:5000/api';
  const SESSION_KEY = 'nova_session';
  const TOKEN_KEY   = 'nova_token';

  function getSession() {
    try { return JSON.parse(localStorage.getItem(SESSION_KEY)); }
    catch { return null; }
  }

  function setSession(user, token) {
    localStorage.setItem(SESSION_KEY, JSON.stringify(user));
    localStorage.setItem(TOKEN_KEY, token);
  }

  function clearSession() {
    localStorage.removeItem(SESSION_KEY);
    localStorage.removeItem(TOKEN_KEY);
  }

  function getToken()   { return localStorage.getItem(TOKEN_KEY); }
  function isLoggedIn() { return !!getSession(); }
  function isAdmin()    { return getSession()?.role === 'admin'; }
  function isUser()     { return getSession()?.role === 'user'; }

  // Redirect to correct page based on role
  function redirectByRole() {
    const session = getSession();
    if (!session) { window.location.href = 'index.html'; return; }
    if (session.role === 'admin') {
      window.location.href = 'admin.html';
    } else {
      window.location.href = 'home.html';
    }
  }

  // Guard for index.html — if logged in, go to correct dashboard
  function redirectIfLoggedIn() {
    if (isLoggedIn()) redirectByRole();
  }

  // Guard for home.html — must be logged in AND be a user
  function requireUser() {
    const session = getSession();
    if (!session) { window.location.href = 'index.html'; return false; }
    if (session.role === 'admin') { window.location.href = 'admin.html'; return false; }
    return true;
  }

  // Guard for admin.html — must be logged in AND be an admin
  function requireAdmin() {
    const session = getSession();
    if (!session) { window.location.href = 'index.html'; return false; }
    if (session.role !== 'admin') { window.location.href = 'home.html'; return false; }
    return true;
  }

  async function login(email, password) {
    try {
      const res  = await fetch(`${API}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (data.success) setSession(data.user, data.token);
      return data;
    } catch {
      return { success: false, message: 'Cannot reach server. Is the backend running?' };
    }
  }

  async function signup(name, email, password, adminCode = '') {
    try {
      const res  = await fetch(`${API}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password, adminCode })
      });
      const data = await res.json();
      if (data.success) setSession(data.user, data.token);
      return data;
    } catch {
      return { success: false, message: 'Cannot reach server. Is the backend running?' };
    }
  }

  // Helper for authenticated API calls
  async function apiCall(endpoint, options = {}) {
    const token = getToken();
    const res = await fetch(`${API}${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
        ...options.headers
      }
    });
    return res.json();
  }

  function logout() {
    clearSession();
    window.location.href = 'index.html';
  }

  function validateEmail(e)  { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e.trim()); }
  function validatePassword(p) { return p.length >= 6; }

  return {
    login, signup, logout, apiCall,
    isLoggedIn, isAdmin, isUser,
    getSession, getToken,
    requireUser, requireAdmin,
    redirectIfLoggedIn, redirectByRole,
    validateEmail, validatePassword
  };

})();