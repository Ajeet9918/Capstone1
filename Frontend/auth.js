const Auth = (() => {

  const API = 'http://localhost:5000/api';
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

  function getToken() {
    return localStorage.getItem(TOKEN_KEY);
  }

  function isLoggedIn() { return !!getSession(); }

  function requireAuth() {
    if (!isLoggedIn()) { window.location.href = 'index.html'; return false; }
    return true;
  }

  function redirectIfLoggedIn() {
    if (isLoggedIn()) window.location.href = 'home.html';
  }

  async function login(email, password) {
    try {
      const res = await fetch(`${API}/auth/login`, {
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

  async function signup(name, email, password) {
    try {
      const res = await fetch(`${API}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password })
      });
      const data = await res.json();
      if (data.success) setSession(data.user, data.token);
      return data;
    } catch {
      return { success: false, message: 'Cannot reach server. Is the backend running?' };
    }
  }

  function logout() {
    clearSession();
    window.location.href = 'index.html';
  }

  function validateEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  }

  function validatePassword(pw) { return pw.length >= 6; }

  return {
    login, signup, logout,
    isLoggedIn, getSession, getToken,
    requireAuth, redirectIfLoggedIn,
    validateEmail, validatePassword
  };

})();
