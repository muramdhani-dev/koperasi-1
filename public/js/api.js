/**
 * Layer Komunikasi API ke Google Apps Script (Web App)
 * Menggunakan Content-Type: text/plain;charset=utf-8 pada POST untuk menghindari CORS preflight.
 * Mendukung session token autentikasi di localStorage.
 */
window.API = {
  TOKEN_KEY: 'baiturrahman_pay_token',

  isConfigured() {
    const { GAS_WEB_APP_URL, USE_MOCK_DATA } = window.APP_CONFIG || {};
    return !USE_MOCK_DATA && Boolean(GAS_WEB_APP_URL && GAS_WEB_APP_URL.trim().startsWith('http'));
  },

  getToken() {
    try {
      return localStorage.getItem(this.TOKEN_KEY) || '';
    } catch (_) {
      return '';
    }
  },

  setToken(token) {
    try {
      if (token) localStorage.setItem(this.TOKEN_KEY, String(token));
      else localStorage.removeItem(this.TOKEN_KEY);
    } catch (_) {}
  },

  async request(action, payload = {}, options = {}) {
    if (!this.isConfigured()) {
      throw new Error(
        'API Google Apps Script belum aktif. Pastikan USE_MOCK_DATA: false dan GAS_WEB_APP_URL sudah diisi di public/js/config.js.'
      );
    }

    const url = window.APP_CONFIG.GAS_WEB_APP_URL.trim();
    const token = options.skipAuth ? '' : this.getToken();

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'text/plain;charset=utf-8',
        },
        body: JSON.stringify({
          action,
          token,
          payload,
          timestamp: new Date().toISOString(),
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP Error ${response.status}`);
      }

      const json = await response.json();
      if (json && json.ok === false) {
        const err = new Error(json.message || 'Terjadi kesalahan pada server Apps Script.');
        err.code = json.code || 'API_ERROR';
        throw err;
      }
      return json;
    } catch (err) {
      console.error(`[API Error - ${action}]:`, err);
      throw err;
    }
  },

  // --- AUTENTIKASI ---
  async login(username, password) {
    const res = await this.request('LOGIN', { username, password }, { skipAuth: true });
    if (res && res.data && res.data.token) {
      this.setToken(res.data.token);
    }
    return res;
  },

  async logout() {
    try {
      if (this.getToken()) {
        await this.request('LOGOUT', {});
      }
    } catch (_) {
      // Abaikan error jaringan saat logout
    } finally {
      this.setToken('');
    }
  },

  async verifySession() {
    return this.request('VERIFY_SESSION', {});
  },

  async changePassword(oldPassword, newPassword) {
    return this.request('CHANGE_PASSWORD', { oldPassword, newPassword });
  },

  async upsertUser(userPayload) {
    return this.request('UPSERT_USER', userPayload);
  },

  // --- DATA UTAMA ---
  async getAllData() {
    return this.request('GET_ALL_DATA');
  },

  async saveMember(member, mode = 'add', account = null) {
    return this.request(mode === 'add' ? 'ADD_MEMBER' : 'UPDATE_MEMBER', { member, account });
  },

  async toggleWajib(memberId, year, monthIdx, isChecked, historyItem) {
    return this.request('TOGGLE_WAJIB', { memberId, year, monthIdx, isChecked, historyItem });
  },

  async saveTagihan(memberId, tagihanBulanIni) {
    return this.request('UPDATE_TAGIHAN', { memberId, tagihanBulanIni });
  },

  async saveLoan(loan, cashEntries) {
    return this.request('CREATE_LOAN', { loan, cashEntries });
  },

  async updateLoanStatus(loanId, status, cashEntries = []) {
    return this.request('UPDATE_LOAN_STATUS', { loanId, status, cashEntries });
  },

  async saveRecap(recap) {
    return this.request('SAVE_RECAP', { recap });
  },

  async postRecap(recapId, postedAt, updatedMembers, updatedLoans, newCashEntries) {
    return this.request('POST_RECAP', {
      recapId,
      postedAt,
      updatedMembers,
      updatedLoans,
      newCashEntries,
    });
  },

  async saveKas(entry) {
    return this.request('ADD_KAS', { entry });
  },

  async deleteKas(trxId) {
    return this.request('DELETE_KAS', { trxId });
  },
};