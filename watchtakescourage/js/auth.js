/* =============================================
   Watch Takes Courage — Auth Module
   Simple localStorage/sessionStorage auth.
   ============================================= */

const AUTH_KEY    = 'wtc_session';
const MEMBERS_KEY = 'wtc_members';

const Auth = {

  session() {
    try { return JSON.parse(sessionStorage.getItem(AUTH_KEY)); }
    catch { return null; }
  },

  isLoggedIn() {
    const s = this.session();
    return !!(s && s.username && s.approved);
  },

  isAdmin() {
    const s = this.session();
    return !!(s && s.role === 'Admin');
  },

  login(username, password) {
    const user = this.getMembers().find(
      m => m.username.toLowerCase() === username.toLowerCase().trim()
        && m.password === btoa(password)
    );
    if (!user)          return { ok: false, error: 'Invalid username or password.' };
    if (!user.approved) return { ok: false, error: 'Your account is pending approval by a WTC administrator.' };
    sessionStorage.setItem(AUTH_KEY, JSON.stringify({
      id: user.id, username: user.username, name: user.name,
      email: user.email, role: user.role, county: user.county,
      approved: true
    }));
    return { ok: true };
  },

  logout() {
    sessionStorage.removeItem(AUTH_KEY);
    window.location.href = 'index.html';
  },

  register(fields) {
    const members = this.getMembers();
    if (members.find(m => m.username.toLowerCase() === fields.username.toLowerCase()))
      return { ok: false, error: 'That username is already taken.' };
    if (members.find(m => m.email.toLowerCase() === fields.email.toLowerCase()))
      return { ok: false, error: 'An account with that email already exists.' };
    const member = {
      id:        Date.now().toString(),
      username:  fields.username.trim(),
      password:  btoa(fields.password),
      name:      fields.name.trim(),
      email:     fields.email.trim(),
      role:      fields.role || 'Member',
      county:    fields.county || '',
      phone:     fields.phone || '',
      approved:  false,
      createdAt: new Date().toISOString()
    };
    this._saveMembers(members.concat(member));
    return { ok: true };
  },

  approve(id) {
    this._saveMembers(this.getMembers().map(m =>
      m.id === id ? { ...m, approved: true } : m
    ));
  },

  remove(id) {
    this._saveMembers(this.getMembers().filter(m => m.id !== id));
  },

  getMembers() {
    try { return JSON.parse(localStorage.getItem(MEMBERS_KEY) || '[]'); }
    catch { return []; }
  },

  _saveMembers(list) {
    localStorage.setItem(MEMBERS_KEY, JSON.stringify(list));
  },

  /* Redirect to login if not authenticated. Call at page top. */
  guard() {
    if (!this.isLoggedIn()) {
      window.location.replace('login.html?redirect=' + encodeURIComponent(window.location.pathname.split('/').pop()));
    }
  },

  /* Render navbar auth state — call after DOM ready */
  renderNavAuth(navEl) {
    if (!navEl) return;
    const s = this.session();
    const authItem = navEl.querySelector('.nav-auth');
    if (!authItem) return;
    if (s) {
      authItem.innerHTML = `
        <span style="color:#ccc;font-size:.82rem;padding:.5rem .5rem;">👤 ${s.name.split(' ')[0]}</span>
        <a href="members.html" style="">Member Area</a>
        <button onclick="Auth.logout()" class="nav-logout-btn">Log Out</button>
      `;
    } else {
      authItem.innerHTML = `<a href="login.html" class="nav-cta">Member Login</a>`;
    }
  }
};

/* ── Seed default admin on first load ── */
(function() {
  const members = Auth.getMembers();
  if (!members.find(m => m.username === 'admin')) {
    Auth._saveMembers(members.concat({
      id:        'admin',
      username:  'admin',
      password:  btoa('WatchTakesCourage2024'),
      name:      'WTC Administrator',
      email:     'info@watchtakescourage.org',
      role:      'Admin',
      county:    'Fulton',
      phone:     '',
      approved:  true,
      createdAt: new Date().toISOString()
    }));
  }
})();
