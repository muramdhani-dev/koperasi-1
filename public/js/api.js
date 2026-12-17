/**
 * Layer Komunikasi API ke Google Apps Script (Web App)
 * Menggunakan Content-Type: text/plain;charset=utf-8 pada POST untuk menghindari CORS preflight.
 */
window.API = {
  isConfigured() {
    const { GAS_WEB_APP_URL, USE_MOCK_DATA } = window.APP_CONFIG;
    return !USE_MOCK_DATA && Boolean(GAS_WEB_APP_URL && GAS_WEB_APP_URL.trim().startsWith('http'));
  },

  async request(action, payload = {}) {
    if (!this.isConfigured()) {
      return { ok: true, mode: 'mock', data: null };
    }

    const url = window.APP_CONFIG.GAS_WEB_APP_URL.trim();
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'text/plain;charset=utf-8',
        },
        body: JSON.stringify({
          action,
          payload,
          timestamp: new Date().toISOString(),
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP Error ${response.status}`);
      }

      const json = await response.json();
      if (json && json.ok === false) {
        throw new Error(json.message || 'Terjadi kesalahan pada server Apps Script.');
      }
      return json;
    } catch (err) {
      console.error(`[API Error - ${action}]:`, err);
      throw err;
    }
  },

  async getAllData() {
    return this.request('GET_ALL_DATA');
  },

  async saveMember(member, mode = 'add') {
    return this.request(mode === 'add' ? 'ADD_MEMBER' : 'UPDATE_MEMBER', { member });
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
