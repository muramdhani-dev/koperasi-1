/**
 * Pusat State & Seluruh Logika Bisnis Aplikasi Baiturrahman Pay
 * Terhubung penuh ke Google Apps Script (window.API) & Google Sheets.
 */
(function () {
  const {
    MONTHS,
    MONTH_FULL,
    SALDO_AWAL_BANK,
    SALDO_AWAL_CASH,
    DEFAULT_ADMIN_EMAIL,
    DEFAULT_ADMIN_PASS,
    DEFAULT_MEMBER_PIN,
    STORAGE_KEY,
  } = window.APP_CONFIG;
  const { emptyYearChecklist, getNextPrefixedId, todayISO, downloadRecapCsv } = window.Utils;

  const isApiMode = () => Boolean(window.API && window.API.isConfigured());

  // --- DATA AWAL (hanya dipakai jika USE_MOCK_DATA: true) ---
  const mockMembers = [
    {
      id: 'AGT-001',
      nama: 'dr. Hendra Wijaya',
      unit: 'Dokter',
      status: 'Aktif',
      nominalWajib: 50000,
      koreksiBulanAwal: 12,
      pin: '123456',
      checklistByYear: {
        2025: Array(12).fill(true),
        2026: [true, true, true, true, false, false, false, false, false, false, false, false],
        2027: emptyYearChecklist(),
      },
      riwayatWajib: [],
      tagihanBulanIni: { dadakan: 0, jajan: 75000, admin: 5000 },
    },
  ];

  const mockLoans = [];
  const mockCashBook = [];

  const initialMembers = isApiMode() ? [] : mockMembers;
  const initialLoans = isApiMode() ? [] : mockLoans;
  const initialCashBook = isApiMode() ? [] : mockCashBook;

  // --- STATE UTAMA ---
  const state = {
    // Auth & Sesi
    isAuthenticated: false,
    isAuthLoading: false,
    isSyncing: false,
    currentUser: null,
    loggedInRole: null,
    loginRole: 'admin',
    loginUsername: '',
    loginPassword: '',
    loginMemberId: '',
    loginPin: '',
    loginError: '',

    viewMode: 'admin',
    adminTab: 'dashboard',
    memberTab: 'beranda',
    isMobileSidebarOpen: false,
    isSidebarCollapsed: false,

    // Database State
    members: JSON.parse(JSON.stringify(initialMembers)),
    loans: JSON.parse(JSON.stringify(initialLoans)),
    cashBook: JSON.parse(JSON.stringify(initialCashBook)),
    users: [],
    saldoAwalKas: SALDO_AWAL_BANK + SALDO_AWAL_CASH,

    // Filter State
    searchQuery: '',
    selectedMonth: new Date().getMonth(),
    selectedYear: new Date().getFullYear(),
    selectedUnit: 'Semua',
    selectedTrxType: 'Semua',
    selectedKasAccount: 'Semua',
    selectedKasMonth: 'Semua',
    selectedKasYear: 'Semua',
    selectedMemberId: '',

    // Drawer & Modal State
    drawerMemberId: null,
    memberModal: { open: false, mode: 'add', data: null },
    tagihanModal: { open: false, member: null },
    loanModal: false,
    kasModal: false,
    rekonModal: false,
    rekonForm: { reimburseDapur: 0, transferRiil: '', metodePenerimaan: 'Bank' },
    receiptModal: { open: false, trx: null },
    strukPortalOpen: false,
    portalLoanModal: false,

    // Alur Rekapan & Histori Pinjaman
    rekapSubTab: 'pinjaman',
    loanFilterMode: 'aktif',
    selectedForRecap: initialMembers.map(m => m.id),
    selectedLoanIdsForRecap: initialLoans.filter(l => l.status === 'Aktif').map(l => l.id),
    savedRecaps: [],
    activeRecapToPost: null,
    loanHistoryMember: null,
    expandedLoanId: null,

    // Form States
    memberForm: { nama: '', unit: 'Perawat', status: 'Aktif', nominalWajib: 50000, koreksiBulanAwal: 0 },
    tagihanForm: { dadakan: 0, jajan: 0, admin: 5000 },
    loanForm: {
      memberId: '',
      plafon: 3000000,
      tenor: 6,
      biayaAdmin: 50000,
      metodeAdmin: 'potong_awal',
      metodePencairan: 'Bank',
      keperluan: '',
    },
    portalLoanForm: { plafon: 2000000, tenor: 6, keperluan: '' },
    kasForm: {
      tanggal: todayISO(),
      keterangan: '',
      jenis: 'Beli ATK / Operasional',
      tipe: 'Keluar',
      metode: 'Bank',
      nominal: '',
    },

    // Toast & Sync
    toast: null,
    toastTimer: null,
    isLoading: false,
  };

  const listeners = new Set();
  const tagihanTimers = {};

  function subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  }

  function persistLocal() {
    if (isApiMode()) return; // Saat mode API aktif, sumber kebenaran adalah Google Sheets
    try {
      const payload = {
        members: state.members,
        loans: state.loans,
        cashBook: state.cashBook,
        savedRecaps: state.savedRecaps,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch (_) {}
  }

  function loadLocal() {
    if (isApiMode()) return;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed.members) && parsed.members.length > 0) {
        state.members = parsed.members;
        state.selectedForRecap = parsed.members.map(m => m.id);
      }
      if (Array.isArray(parsed.loans)) {
        state.loans = parsed.loans;
        state.selectedLoanIdsForRecap = parsed.loans
          .filter(l => l.status === 'Aktif')
          .map(l => l.id);
      }
      if (Array.isArray(parsed.cashBook)) state.cashBook = parsed.cashBook;
      if (Array.isArray(parsed.savedRecaps)) state.savedRecaps = parsed.savedRecaps;
    } catch (_) {}
  }

  function notify() {
    persistLocal();
    listeners.forEach(fn => fn());
  }

  function notifyToastOnly() {
    if (window.Components && typeof window.Components.renderToast === 'function') {
      window.Components.renderToast();
    } else {
      listeners.forEach(fn => fn());
    }
  }

  function showToast(msg, type = 'success') {
    if (state.toastTimer) clearTimeout(state.toastTimer);
    state.toast = { msg, type };
    notifyToastOnly();
    state.toastTimer = setTimeout(() => {
      state.toast = null;
      notifyToastOnly();
    }, 3500);
  }

  // --- HELPER NORMALISASI CHECKLIST (kompatibel checklistByYear & checklist dari GAS) ---
  function getChecklistMap(m) {
    if (!m) return {};
    if (m.checklistByYear && typeof m.checklistByYear === 'object') return m.checklistByYear;
    if (m.checklist && typeof m.checklist === 'object') return m.checklist;
    return {};
  }

  function getYearChecklist(m, year) {
    const map = getChecklistMap(m);
    const list = map[year] || map[String(year)];
    return Array.isArray(list) ? list : emptyYearChecklist();
  }

  function getPrevYearsMonths(m, year) {
    let total = Number(m.koreksiBulanAwal) || 0;
    const map = getChecklistMap(m);
    Object.keys(map).forEach(y => {
      if (Number(y) < year) {
        total += (map[y] || []).filter(Boolean).length;
      }
    });
    return total;
  }

  function getMemberTotalMonthsAllYears(m) {
    let total = Number(m.koreksiBulanAwal) || 0;
    const map = getChecklistMap(m);
    Object.values(map).forEach(arr => {
      total += (arr || []).filter(Boolean).length;
    });
    return total;
  }

  function getMemberTotalSaldo(m) {
    return getMemberTotalMonthsAllYears(m) * (m.nominalWajib ?? 50000);
  }

  function getMemberActiveLoans(memberId) {
    return state.loans.filter(l => l.memberId === memberId && l.status === 'Aktif');
  }

  function getMemberTotalAngsuran(memberId) {
    return getMemberActiveLoans(memberId).reduce((s, l) => s + (Number(l.angsuranPerBulan) || 0), 0);
  }

  function getMemberTotalSisaPiutang(memberId) {
    return getMemberActiveLoans(memberId).reduce((s, l) => s + (Number(l.sisaPiutang) || 0), 0);
  }

  function getLoanPaymentHistory(loan) {
    if (Array.isArray(loan.riwayatBayar) && loan.riwayatBayar.length > 0) {
      return loan.riwayatBayar;
    }
    if (Array.isArray(loan.riwayatCicilan) && loan.riwayatCicilan.length > 0) {
      return loan.riwayatCicilan;
    }
    const list = [];
    const startDate = new Date(loan.tglPengajuan || todayISO());
    for (let i = 1; i <= (Number(loan.cicilanKe) || 0); i++) {
      const payDate = new Date(startDate);
      payDate.setMonth(startDate.getMonth() + i);
      list.push({
        id: `${loan.id}-ANG-${String(i).padStart(2, '0')}`,
        angsuranKe: i,
        tanggal: payDate.toISOString().split('T')[0],
        nominal: loan.angsuranPerBulan,
        metode: i === loan.cicilanKe ? 'Kolektif Gaji' : 'Kolektif Gaji / TF',
        keterangan: `Angsuran ke-${i} dari ${loan.tenor}`,
      });
    }
    return list.reverse();
  }

  // --- COMPUTED / DERIVED DATA ---
  function getDrawerMember() {
    return state.members.find(m => m.id === state.drawerMemberId) || null;
  }

  function getActivePortalMember() {
    return (
      state.members.find(m => m.id === state.selectedMemberId) ||
      state.members[0] || {
        id: '-',
        nama: (state.currentUser && state.currentUser.namaLengkap) || 'Anggota',
        unit: '-',
        status: 'Aktif',
        nominalWajib: 0,
        koreksiBulanAwal: 0,
        checklistByYear: {},
        riwayatWajib: [],
        tagihanBulanIni: { dadakan: 0, jajan: 0, admin: 0 },
      }
    );
  }

  function getActivePortalLoans() {
    const active = getActivePortalMember();
    return active && active.id !== '-' ? state.loans.filter(l => l.memberId === active.id) : [];
  }

  function getFilteredMembers() {
    const q = state.searchQuery.toLowerCase();
    return state.members.filter(m => {
      const matchSearch =
        (m.nama || '').toLowerCase().includes(q) || (m.id || '').toLowerCase().includes(q);
      const matchUnit = state.selectedUnit === 'Semua' || m.unit === state.selectedUnit;
      return matchSearch && matchUnit;
    });
  }

  function getKpiStats() {
    const allMasuk = state.cashBook
      .filter(c => c.tipe === 'Masuk')
      .reduce((s, c) => s + (Number(c.nominal) || 0), 0);
    const allKeluar = state.cashBook
      .filter(c => c.tipe === 'Keluar')
      .reduce((s, c) => s + (Number(c.nominal) || 0), 0);
    const saldoAkhir = state.saldoAwalKas + allMasuk - allKeluar;

    const saldoTitipanKantin =
      state.cashBook
        .filter(c => c.tipe === 'Masuk' && c.jenis === 'Titipan Kantin')
        .reduce((s, c) => s + (Number(c.nominal) || 0), 0) -
      state.cashBook
        .filter(c => c.tipe === 'Keluar' && c.jenis === 'Setor Titipan Kantin')
        .reduce((s, c) => s + (Number(c.nominal) || 0), 0);

    const saldoKasMilikKoperasi = saldoAkhir - saldoTitipanKantin;
    const totalSimpanan = state.members.reduce((s, m) => s + getMemberTotalSaldo(m), 0);
    const totalPiutang = state.loans
      .filter(l => l.status === 'Aktif')
      .reduce((s, l) => s + (Number(l.sisaPiutang) || 0), 0);
    const totalPendapatanAdmin = state.cashBook
      .filter(c => c.tipe === 'Masuk' && c.jenis === 'Pendapatan Admin')
      .reduce((s, c) => s + (Number(c.nominal) || 0), 0);

    let totalHakKoperasi = 0;
    let totalTitipanKantin = 0;
    state.members.forEach(m => {
      if (!state.selectedForRecap.includes(m.id)) return;
      const alreadyPaidThisMonth = Boolean(getYearChecklist(m, state.selectedYear)[state.selectedMonth]);
      const wajib = m.status === 'Aktif' && !alreadyPaidThisMonth ? Number(m.nominalWajib) || 0 : 0;
      const cicilan = getMemberActiveLoans(m.id)
        .filter(l => state.selectedLoanIdsForRecap.includes(l.id))
        .reduce((s, l) => {
          const isLastInstallment = l.cicilanKe + 1 >= l.tenor;
          return s + (isLastInstallment ? l.sisaPiutang : Math.min(l.angsuranPerBulan, l.sisaPiutang));
        }, 0);
      const t = m.tagihanBulanIni || { dadakan: 0, jajan: 0, admin: 0 };
      totalHakKoperasi += wajib + cicilan + (Number(t.dadakan) || 0) + (Number(t.admin) || 0);
      totalTitipanKantin += Number(t.jajan) || 0;
    });

    return {
      allMasuk,
      allKeluar,
      saldoAkhir,
      saldoTitipanKantin,
      saldoKasMilikKoperasi,
      totalSimpanan,
      totalPiutang,
      totalPendapatanAdmin,
      totalHakKoperasi,
      totalTitipanKantin,
      totalPotongBulanIni: totalHakKoperasi + totalTitipanKantin,
    };
  }

  function getDynamicCashFlowChartData() {
    const selectedAbsMonth = state.selectedYear * 12 + state.selectedMonth;
    const latestTrxAbsMonth = state.cashBook.reduce((max, trx) => {
      const [yStr, mStr] = (trx.tanggal || '').split('-');
      const y = Number(yStr);
      const m = Number(mStr) - 1;
      if (Number.isNaN(y) || Number.isNaN(m)) return max;
      return Math.max(max, y * 12 + m);
    }, selectedAbsMonth);

    const endAbsMonth = Math.max(selectedAbsMonth, latestTrxAbsMonth);
    const points = [];

    for (let offset = 5; offset >= 0; offset--) {
      const abs = endAbsMonth - offset;
      const y = Math.floor(abs / 12);
      const m = ((abs % 12) + 12) % 12;
      let masuk = 0;
      let keluar = 0;

      state.cashBook.forEach(trx => {
        const [tyStr, tmStr] = (trx.tanggal || '').split('-');
        const ty = Number(tyStr);
        const tm = Number(tmStr) - 1;
        if (ty === y && tm === m) {
          if (trx.tipe === 'Masuk') masuk += Number(trx.nominal) || 0;
          else keluar += Number(trx.nominal) || 0;
        }
      });

      points.push({
        bulan: `${MONTHS[m]} '${String(y).slice(-2)}`,
        masuk,
        keluar,
      });
    }
    return points;
  }

  function getKasSummary() {
    const akunBank = state.cashBook
      .filter(c => c.metode === 'Bank')
      .reduce((s, c) => s + (c.tipe === 'Masuk' ? Number(c.nominal) || 0 : -(Number(c.nominal) || 0)), 0);
    const akunCash = state.cashBook
      .filter(c => c.metode === 'Cash')
      .reduce((s, c) => s + (c.tipe === 'Masuk' ? Number(c.nominal) || 0 : -(Number(c.nominal) || 0)), 0);

    const baseSaldoAwal =
      state.selectedKasAccount === 'Semua'
        ? state.saldoAwalKas
        : state.selectedKasAccount === 'Bank'
        ? SALDO_AWAL_BANK
        : SALDO_AWAL_CASH;

    const sortedAsc = [...state.cashBook]
      .filter(c => state.selectedKasAccount === 'Semua' || c.metode === state.selectedKasAccount)
      .sort(
        (a, b) =>
          new Date(a.tanggal).getTime() - new Date(b.tanggal).getTime() ||
          String(a.id).localeCompare(String(b.id))
      );

    let saldoAwalPeriode = baseSaldoAwal;
    const periodRows = [];

    sortedAsc.forEach(trx => {
      const [yStr, mStr] = (trx.tanggal || '').split('-');
      const trxYear = Number(yStr) || state.selectedYear;
      const mIdx = typeof trx.bulanIndex === 'number' ? trx.bulanIndex : Number(mStr) - 1;

      const hasYearFilter = state.selectedKasYear !== 'Semua';
      const hasMonthFilter = state.selectedKasMonth !== 'Semua';
      const targetYear = hasYearFilter ? Number(state.selectedKasYear) : null;
      const targetMonth = hasMonthFilter ? Number(state.selectedKasMonth) : null;

      let isBeforePeriod = false;
      let isInPeriod = true;

      if (targetYear !== null && targetMonth !== null) {
        isBeforePeriod = trxYear < targetYear || (trxYear === targetYear && mIdx < targetMonth);
        isInPeriod = trxYear === targetYear && mIdx === targetMonth;
      } else if (targetYear !== null) {
        isBeforePeriod = trxYear < targetYear;
        isInPeriod = trxYear === targetYear;
      } else if (targetMonth !== null) {
        isBeforePeriod = mIdx < targetMonth;
        isInPeriod = mIdx === targetMonth;
      }

      if (isBeforePeriod) {
        saldoAwalPeriode += trx.tipe === 'Masuk' ? Number(trx.nominal) || 0 : -(Number(trx.nominal) || 0);
      } else if (isInPeriod) {
        periodRows.push(trx);
      }
    });

    let running = saldoAwalPeriode;
    const periodRowsWithBalance = periodRows.map(trx => {
      running += trx.tipe === 'Masuk' ? Number(trx.nominal) || 0 : -(Number(trx.nominal) || 0);
      return { ...trx, saldoBerjalan: running };
    });

    const q = state.searchQuery.toLowerCase();
    const rowsWithBalance = periodRowsWithBalance.filter(c => {
      const matchType = state.selectedTrxType === 'Semua' || c.jenis === state.selectedTrxType;
      const matchSearch =
        (c.keterangan || '').toLowerCase().includes(q) || (c.id || '').toLowerCase().includes(q);
      return matchType && matchSearch;
    });

    const totalDebit = rowsWithBalance
      .filter(c => c.tipe === 'Masuk')
      .reduce((s, c) => s + (Number(c.nominal) || 0), 0);
    const totalKredit = rowsWithBalance
      .filter(c => c.tipe === 'Keluar')
      .reduce((s, c) => s + (Number(c.nominal) || 0), 0);

    return {
      saldoBank: SALDO_AWAL_BANK + akunBank,
      saldoCash: SALDO_AWAL_CASH + akunCash,
      saldoAwalPeriode,
      totalDebit,
      totalKredit,
      saldoAkhirPeriode: running,
      rowsWithBalance,
    };
  }

  function getPortalEstimasi() {
    const active = getActivePortalMember();
    const wajib = active.status === 'Aktif' ? Number(active.nominalWajib) || 0 : 0;
    const cicilan = getMemberTotalAngsuran(active.id);
    const t = active.tagihanBulanIni || { jajan: 0, dadakan: 0, admin: 0 };
    const jajan = (Number(t.jajan) || 0) + (Number(t.dadakan) || 0) + (Number(t.admin) || 0);
    return { wajib, cicilan, jajan, total: wajib + cicilan + jajan };
  }

  // --- ACTIONS / HANDLERS (SEMUA TERHUBUNG KE GOOGLE APPS SCRIPT) ---
  const actions = {
    handleLoginSubmit(e) {
      e.preventDefault();
      state.loginError = '';
      if (state.loginRole === 'admin') {
        if (
          state.loginUsername.trim().toLowerCase() !== DEFAULT_ADMIN_EMAIL ||
          state.loginPassword !== DEFAULT_ADMIN_PASS
        ) {
          state.loginError = 'Username atau kata sandi Bendahara tidak sesuai.';
          notify();
          return;
        }
        state.loggedInRole = 'admin';
        state.viewMode = 'admin';
        state.adminTab = 'dashboard';
        state.isAuthenticated = true;
        showToast('Berhasil masuk sebagai Bendahara.');
      } else {
        const found = state.members.find(m => m.id === state.loginMemberId);
        const expectedPin = (found && found.pin) || DEFAULT_MEMBER_PIN;
        if (!found || state.loginPin !== expectedPin) {
          state.loginError = 'PIN Anggota tidak sesuai.';
          notify();
          return;
        }
        state.loggedInRole = 'member';
        state.selectedMemberId = state.loginMemberId;
        state.viewMode = 'member';
        state.memberTab = 'beranda';
        state.isAuthenticated = true;
        showToast(`Selamat datang, ${found.nama}!`);
      }
      notify();
    },

    handleLogout() {
      state.isAuthenticated = false;
      state.loggedInRole = null;
      state.drawerMemberId = null;
      state.loanHistoryMember = null;
      state.expandedLoanId = null;
      showToast('Anda telah keluar dari aplikasi.');
      notify();
    },

    async handleToggleChecklist(memberId, monthIdx) {
      const target = state.members.find(m => m.id === memberId);
      if (!target) return;
      if (target.status !== 'Aktif') {
        showToast('Anggota berstatus bukan anggota.', 'error');
        return;
      }

      const currentYearList = [...getYearChecklist(target, state.selectedYear)];
      const willBeChecked = !currentYearList[monthIdx];
      currentYearList[monthIdx] = willBeChecked;

      const bulanLabel = `${MONTH_FULL[monthIdx]} ${state.selectedYear}`;
      const historyItem = {
        id: `SW-${Date.now().toString().slice(-4)}`,
        bulan: bulanLabel,
        tanggal: todayISO(),
        nominal: Number(target.nominalWajib) || 0,
        metode: 'Manual/Checklist',
      };

      // Optimistic update agar UI responsif tanpa kedip
      const prevMembers = state.members;
      state.members = state.members.map(m => {
        if (m.id !== memberId) return m;
        const nextMap = { ...getChecklistMap(m), [state.selectedYear]: currentYearList };
        const nextHistory = willBeChecked
          ? [historyItem, ...(m.riwayatWajib || [])]
          : (m.riwayatWajib || []).filter(h => h.bulan !== bulanLabel);
        return { ...m, checklistByYear: nextMap, checklist: nextMap, riwayatWajib: nextHistory };
      });
      notify();

      try {
        if (isApiMode()) {
          await window.API.toggleWajib(memberId, state.selectedYear, monthIdx, willBeChecked, historyItem);
        }
        if (willBeChecked) {
          showToast(`${target.nama} ditandai lunas untuk ${bulanLabel}`);
        } else {
          showToast(`Status ${bulanLabel} dibatalkan.`);
        }
      } catch (err) {
        // Rollback jika gagal simpan ke server
        state.members = prevMembers;
        notify();
        showToast(err.message || 'Gagal menyimpan checklist ke spreadsheet.', 'error');
      }
    },

    openAddMember() {
      state.memberForm = { nama: '', unit: 'Perawat', status: 'Aktif', nominalWajib: 50000, koreksiBulanAwal: 0 };
      state.memberModal = { open: true, mode: 'add', data: null };
      notify();
    },

    openEditMember(member) {
      state.memberForm = {
        nama: member.nama,
        unit: member.unit,
        status: member.status,
        nominalWajib: member.nominalWajib,
        koreksiBulanAwal: member.koreksiBulanAwal || 0,
      };
      state.memberModal = { open: true, mode: 'edit', data: member };
      notify();
    },

    async handleSaveMember(e) {
      e.preventDefault();
      const namaTrimmed = state.memberForm.nama.trim();
      const nominalWajib = Math.max(0, Number(state.memberForm.nominalWajib) || 0);
      const koreksiBulanAwal = Math.max(0, Math.floor(Number(state.memberForm.koreksiBulanAwal) || 0));
      if (!namaTrimmed) {
        showToast('Nama anggota wajib diisi.', 'error');
        return;
      }

      if (state.memberModal.mode === 'add') {
        const newId = getNextPrefixedId(state.members, 'AGT', 1, 3);
        const checklistMap = {
          2025: emptyYearChecklist(),
          2026: emptyYearChecklist(),
          2027: emptyYearChecklist(),
        };
        const newMember = {
          id: newId,
          nama: namaTrimmed,
          unit: state.memberForm.unit,
          status: state.memberForm.status,
          nominalWajib: state.memberForm.status === 'Aktif' ? nominalWajib : 0,
          koreksiBulanAwal,
          pin: DEFAULT_MEMBER_PIN,
          checklistByYear: checklistMap,
          checklist: checklistMap,
          riwayatWajib: [],
          tagihanBulanIni: { dadakan: 0, jajan: 0, admin: state.memberForm.status === 'Aktif' ? 5000 : 0 },
        };

        try {
          if (isApiMode()) {
            await window.API.saveMember(newMember, 'add');
          }
          state.members = [...state.members, newMember];
          state.selectedForRecap = [...state.selectedForRecap, newId];
          showToast(`Anggota ${newMember.nama} berhasil disimpan ke spreadsheet!`);
        } catch (err) {
          showToast(err.message || 'Gagal menambah anggota ke spreadsheet.', 'error');
          return;
        }
      } else if (state.memberModal.data) {
        const targetId = state.memberModal.data.id;
        const checklistMap = getChecklistMap(state.memberModal.data);
        const updatedMember = {
          ...state.memberModal.data,
          nama: namaTrimmed,
          unit: state.memberForm.unit,
          status: state.memberForm.status,
          nominalWajib: state.memberForm.status === 'Aktif' ? nominalWajib : 0,
          koreksiBulanAwal,
          checklistByYear: checklistMap,
          checklist: checklistMap,
        };

        try {
          if (isApiMode()) {
            await window.API.saveMember(updatedMember, 'edit');
          }
          state.members = state.members.map(m => (m.id === targetId ? updatedMember : m));
          showToast(`Data ${namaTrimmed} berhasil diperbarui di spreadsheet!`);
        } catch (err) {
          showToast(err.message || 'Gagal memperbarui anggota di spreadsheet.', 'error');
          return;
        }
      }

      state.memberModal = { open: false, mode: 'add', data: null };
      notify();
    },

    openTagihanModal(member) {
      state.tagihanForm = {
        dadakan: (member.tagihanBulanIni && member.tagihanBulanIni.dadakan) || 0,
        jajan: (member.tagihanBulanIni && member.tagihanBulanIni.jajan) || 0,
        admin: (member.tagihanBulanIni && member.tagihanBulanIni.admin) || 0,
      };
      state.tagihanModal = { open: true, member };
      notify();
    },

    async handleSaveTagihan(e) {
      e.preventDefault();
      if (!state.tagihanModal.member) return;
      const target = state.tagihanModal.member;
      const tagihanBulanIni = {
        dadakan: Math.max(0, Number(state.tagihanForm.dadakan) || 0),
        jajan: Math.max(0, Number(state.tagihanForm.jajan) || 0),
        admin: Math.max(0, Number(state.tagihanForm.admin) || 0),
      };

      try {
        if (isApiMode()) {
          await window.API.saveTagihan(target.id, tagihanBulanIni);
        }
        state.members = state.members.map(m =>
          m.id === target.id ? { ...m, tagihanBulanIni } : m
        );
        showToast(`Tagihan tambahan ${target.nama} disimpan ke spreadsheet!`);
        state.tagihanModal = { open: false, member: null };
        notify();
      } catch (err) {
        showToast(err.message || 'Gagal menyimpan tagihan tambahan.', 'error');
      }
    },

    toggleSelectForRecap(memberId) {
      const exists = state.selectedForRecap.includes(memberId);
      if (exists) {
        const memberLoanIds = state.loans.filter(l => l.memberId === memberId).map(l => l.id);
        state.selectedLoanIdsForRecap = state.selectedLoanIdsForRecap.filter(id => !memberLoanIds.includes(id));
        state.selectedForRecap = state.selectedForRecap.filter(id => id !== memberId);
      } else {
        const activeMemberLoanIds = getMemberActiveLoans(memberId).map(l => l.id);
        state.selectedLoanIdsForRecap = Array.from(new Set([...state.selectedLoanIdsForRecap, ...activeMemberLoanIds]));
        state.selectedForRecap = [...state.selectedForRecap, memberId];
      }
      notify();
    },

    toggleSelectLoanForRecap(memberId, loanId) {
      const exists = state.selectedLoanIdsForRecap.includes(loanId);
      if (exists) {
        state.selectedLoanIdsForRecap = state.selectedLoanIdsForRecap.filter(id => id !== loanId);
      } else {
        if (!state.selectedForRecap.includes(memberId)) {
          state.selectedForRecap = [...state.selectedForRecap, memberId];
        }
        state.selectedLoanIdsForRecap = [...state.selectedLoanIdsForRecap, loanId];
      }
      notify();
    },

    toggleSelectAllForRecap() {
      const visibleIds = getFilteredMembers().map(m => m.id);
      const allSelected = visibleIds.length > 0 && visibleIds.every(id => state.selectedForRecap.includes(id));
      if (allSelected) {
        state.selectedForRecap = state.selectedForRecap.filter(id => !visibleIds.includes(id));
        const visibleLoanIds = state.loans.filter(l => visibleIds.includes(l.memberId)).map(l => l.id);
        state.selectedLoanIdsForRecap = state.selectedLoanIdsForRecap.filter(id => !visibleLoanIds.includes(id));
      } else {
        state.selectedForRecap = Array.from(new Set([...state.selectedForRecap, ...visibleIds]));
        const visibleActiveLoanIds = state.loans
          .filter(l => visibleIds.includes(l.memberId) && l.status === 'Aktif')
          .map(l => l.id);
        state.selectedLoanIdsForRecap = Array.from(new Set([...state.selectedLoanIdsForRecap, ...visibleActiveLoanIds]));
      }
      notify();
    },

    updateInlineTagihan(memberId, field, value) {
      const cleanVal = Math.max(0, Number(value) || 0);
      let nextTagihan = null;
      state.members = state.members.map(m => {
        if (m.id !== memberId) return m;
        nextTagihan = { ...(m.tagihanBulanIni || { jajan: 0, dadakan: 0, admin: 0 }), [field]: cleanVal };
        return { ...m, tagihanBulanIni: nextTagihan };
      });
      persistLocal();

      // Debounce auto-save ke Google Sheets saat selesai mengetik
      if (isApiMode() && nextTagihan) {
        clearTimeout(tagihanTimers[memberId]);
        tagihanTimers[memberId] = setTimeout(() => {
          window.API.saveTagihan(memberId, nextTagihan).catch(err => {
            showToast(err.message || 'Gagal auto-simpan tagihan.', 'error');
          });
        }, 700);
      }
    },

    buildCurrentRecapPayload() {
      const items = state.members
        .filter(m => state.selectedForRecap.includes(m.id))
        .map(m => {
          const alreadyPaidThisMonth = Boolean(getYearChecklist(m, state.selectedYear)[state.selectedMonth]);
          const wajib = m.status === 'Aktif' && !alreadyPaidThisMonth ? Number(m.nominalWajib) || 0 : 0;
          const memberSelectedLoans = getMemberActiveLoans(m.id).filter(l =>
            state.selectedLoanIdsForRecap.includes(l.id)
          );
          const cicilan = memberSelectedLoans.reduce((s, l) => {
            const isLastInstallment = l.cicilanKe + 1 >= l.tenor;
            return s + (isLastInstallment ? l.sisaPiutang : Math.min(l.angsuranPerBulan, l.sisaPiutang));
          }, 0);
          const t = m.tagihanBulanIni || { dadakan: 0, jajan: 0, admin: 0 };
          const dadakan = Number(t.dadakan) || 0;
          const jajan = Number(t.jajan) || 0;
          const admin = Number(t.admin) || 0;
          return {
            memberId: m.id,
            nama: m.nama,
            unit: m.unit,
            wajib,
            cicilan,
            dadakan,
            jajan,
            admin,
            total: wajib + cicilan + dadakan + jajan + admin,
          };
        });
      const totalHak = items.reduce((s, i) => s + i.wajib + i.cicilan + i.dadakan + i.admin, 0);
      const totalKantin = items.reduce((s, i) => s + i.jajan, 0);
      return {
        label: `${MONTH_FULL[state.selectedMonth]} ${state.selectedYear}`,
        items,
        totalHak,
        totalKantin,
        grandTotal: totalHak + totalKantin,
      };
    },

    downloadRecapCsv(recapData) {
      downloadRecapCsv(recapData);
      showToast('File Excel (.csv) berhasil diunduh!');
    },

    async handleCreateRecap() {
      if (state.selectedForRecap.length === 0) {
        showToast('Pilih minimal 1 anggota untuk dibuat rekapan.', 'error');
        return;
      }
      const payload = this.buildCurrentRecapPayload();
      const newRecap = {
        id: getNextPrefixedId(state.savedRecaps, 'RKP', 1, 4),
        monthIndex: state.selectedMonth,
        month: state.selectedMonth,
        year: state.selectedYear,
        label: payload.label,
        createdAt: todayISO(),
        status: 'Menunggu Uang Diterima',
        memberIds: [...state.selectedForRecap],
        loanIds: [...state.selectedLoanIdsForRecap],
        items: payload.items,
        totalHak: payload.totalHak,
        totalKantin: payload.totalKantin,
        grandTotal: payload.grandTotal,
      };

      try {
        if (isApiMode()) {
          await window.API.saveRecap(newRecap);
        }
        state.savedRecaps = [newRecap, ...state.savedRecaps];
        state.rekapSubTab = 'daftar_rekapan';
        showToast(`Rekapan ${newRecap.label} disimpan ke spreadsheet!`);
        notify();
      } catch (err) {
        showToast(err.message || 'Gagal menyimpan rekapan ke spreadsheet.', 'error');
      }
    },

    handleOpenPostRecap(recapId) {
      const recap = state.savedRecaps.find(r => r.id === recapId);
      if (!recap) return;
      state.activeRecapToPost = recap;
      state.rekonForm = {
        reimburseDapur: 0,
        transferRiil: recap.grandTotal,
        metodePenerimaan: 'Bank',
      };
      state.rekonModal = true;
      notify();
    },

    async handleConfirmRekonsiliasi(e) {
      e.preventDefault();
      if (!state.activeRecapToPost) return;
      const recap = state.activeRecapToPost;
      const targetIds = recap.memberIds || [];
      const targetLoanIds = recap.loanIds || null;
      const targetMonth = typeof recap.monthIndex === 'number' ? recap.monthIndex : Number(recap.month) || 0;
      const targetYear = Number(recap.year) || state.selectedYear;
      const reimburse = Math.max(0, Number(state.rekonForm.reimburseDapur) || 0);
      const hasTransferInput =
        state.rekonForm.transferRiil !== '' &&
        state.rekonForm.transferRiil !== null &&
        state.rekonForm.transferRiil !== undefined;
      const nominalTransfer = hasTransferInput
        ? Math.max(0, Number(state.rekonForm.transferRiil) || 0)
        : Math.max(0, recap.grandTotal - reimburse);
      const metodePenerimaan = state.rekonForm.metodePenerimaan || 'Bank';
      const postingDate = todayISO();

      const updatedMembers = [];
      const nextMembers = state.members.map(m => {
        if (!targetIds.includes(m.id)) return m;
        const yearList = [...getYearChecklist(m, targetYear)];
        const nextHistory = [...(m.riwayatWajib || [])];
        const recapItem = (recap.items || []).find(i => i.memberId === m.id);
        const billedWajib = recapItem ? recapItem.wajib : m.nominalWajib;
        if (m.status === 'Aktif' && !yearList[targetMonth] && billedWajib > 0) {
          yearList[targetMonth] = true;
          nextHistory.unshift({
            id: `SW-${Date.now().toString().slice(-4)}-${m.id.slice(-3)}`,
            bulan: `${MONTH_FULL[targetMonth]} ${targetYear}`,
            tanggal: postingDate,
            nominal: billedWajib,
            metode: 'Kolektif Gaji',
          });
        }
        const nextMap = { ...getChecklistMap(m), [targetYear]: yearList };
        const updated = {
          ...m,
          checklistByYear: nextMap,
          checklist: nextMap,
          riwayatWajib: nextHistory,
          tagihanBulanIni: { ...(m.tagihanBulanIni || {}), dadakan: 0, jajan: 0, admin: 0 },
        };
        updatedMembers.push(updated);
        return updated;
      });

      const updatedLoans = [];
      const nextLoans = state.loans.map(l => {
        const isLoanTargeted = targetLoanIds
          ? targetLoanIds.includes(l.id)
          : targetIds.includes(l.memberId);
        if (l.status === 'Aktif' && targetIds.includes(l.memberId) && isLoanTargeted) {
          const nextCicilanKe = Math.min(l.tenor, l.cicilanKe + 1);
          const isLastInstallment = nextCicilanKe >= l.tenor;
          const paidAmount = isLastInstallment ? l.sisaPiutang : Math.min(l.angsuranPerBulan, l.sisaPiutang);
          const nextSisa = Math.max(0, l.sisaPiutang - paidAmount);
          const existingHist = getLoanPaymentHistory(l);
          const newHistEntry = {
            id: `${l.id}-ANG-${String(nextCicilanKe).padStart(2, '0')}`,
            angsuranKe: nextCicilanKe,
            tanggal: postingDate,
            nominal: paidAmount,
            metode: 'Kolektif Gaji',
            keterangan: `Posting ${recap.label} (${recap.id})`,
          };
          const updated = {
            ...l,
            cicilanKe: nextCicilanKe,
            terbayar: (Number(l.terbayar) || 0) + paidAmount,
            sisaPiutang: nextSisa,
            status: isLastInstallment || nextSisa === 0 ? 'LUNAS' : 'Aktif',
            riwayatBayar: [newHistEntry, ...existingHist],
            riwayatCicilan: [newHistEntry, ...existingHist],
          };
          updatedLoans.push(updated);
          return updated;
        }
        return l;
      });

      const totalAdminRecap = (recap.items || []).reduce((s, i) => s + (i.admin || 0), 0);
      const titipanKantinDiterima = Math.min(nominalTransfer, Math.max(0, recap.totalKantin - reimburse));
      const sisaUntukHak = Math.max(0, nominalTransfer - titipanKantinDiterima);
      const adminDiterima = Math.min(sisaUntukHak, totalAdminRecap);
      const kolektifGajiDiterima = Math.max(0, sisaUntukHak - adminDiterima);

      const newTrxEntries = [];
      let tempCashList = [...state.cashBook];
      const pushTrx = entry => {
        const nextId = getNextPrefixedId(tempCashList, 'TRX', 1, 3);
        const created = { id: nextId, ...entry };
        tempCashList = [created, ...tempCashList];
        newTrxEntries.push(created);
      };

      if (kolektifGajiDiterima > 0 || (adminDiterima === 0 && titipanKantinDiterima === 0)) {
        pushTrx({
          tanggal: postingDate,
          bulanIndex: targetMonth,
          keterangan: `Posting Rekapan ${recap.id} (${recap.label} - ${targetIds.length} Anggota)`,
          jenis: 'Kolektif Gaji',
          sumber: 'Otomatis dari Posting Gaji',
          tipe: 'Masuk',
          metode: metodePenerimaan,
          nominal: kolektifGajiDiterima,
          memberNama: 'Kolektif Karyawan',
        });
      }
      if (adminDiterima > 0) {
        pushTrx({
          tanggal: postingDate,
          bulanIndex: targetMonth,
          keterangan: `Pendapatan Admin Bulanan ${recap.id} (${recap.label})`,
          jenis: 'Pendapatan Admin',
          sumber: 'Otomatis dari Posting Gaji',
          tipe: 'Masuk',
          metode: metodePenerimaan,
          nominal: adminDiterima,
          memberNama: 'Kolektif Karyawan',
        });
      }
      if (titipanKantinDiterima > 0) {
        pushTrx({
          tanggal: postingDate,
          bulanIndex: targetMonth,
          keterangan: `Titipan Kantin (Jajan) ${recap.id} (${recap.label})`,
          jenis: 'Titipan Kantin',
          sumber: 'Otomatis dari Posting Gaji',
          tipe: 'Masuk',
          metode: metodePenerimaan,
          nominal: titipanKantinDiterima,
          memberNama: 'Titipan Kantin / Dapur',
        });
      }

      try {
        if (isApiMode()) {
          await window.API.postRecap(recap.id, postingDate, updatedMembers, updatedLoans, newTrxEntries);
        }
        state.members = nextMembers;
        state.loans = nextLoans;
        state.cashBook = [...newTrxEntries.reverse(), ...state.cashBook];
        state.savedRecaps = state.savedRecaps.map(r =>
          r.id === recap.id ? { ...r, status: 'Terposting', postedAt: postingDate } : r
        );
        state.activeRecapToPost = null;
        state.rekonModal = false;
        showToast(`Rekapan ${recap.label} berhasil diposting ke spreadsheet!`);
        if (newTrxEntries[0]) {
          state.receiptModal = { open: true, trx: newTrxEntries[newTrxEntries.length - 1] };
        }
        notify();
      } catch (err) {
        showToast(err.message || 'Gagal memposting rekapan ke spreadsheet.', 'error');
      }
    },

    async handleSaveLoan(e) {
      e.preventDefault();
      const plafon = Number(state.loanForm.plafon);
      const tenor = Number(state.loanForm.tenor);
      const biayaAdmin = Math.max(0, Number(state.loanForm.biayaAdmin) || 0);
      const targetMember = state.members.find(m => m.id === state.loanForm.memberId);
      if (!targetMember || !plafon || plafon <= 0 || !tenor || tenor <= 0) {
        showToast('Pastikan anggota, plafon (> 0), dan tenor valid.', 'error');
        return;
      }

      const loanNumber = getMemberActiveLoans(targetMember.id).length + 1;
      const today = todayISO();
      const isPotongAwal = state.loanForm.metodeAdmin === 'potong_awal';
      const totalTagihan = isPotongAwal ? plafon : plafon + biayaAdmin;
      const uangBersih = isPotongAwal ? Math.max(0, plafon - biayaAdmin) : plafon;
      const angsuranPerBulan = Math.round(totalTagihan / tenor);

      const newLoan = {
        id: getNextPrefixedId(state.loans, 'PJM', 101, 3),
        memberId: targetMember.id,
        nama: targetMember.nama,
        plafon,
        tenor,
        biayaAdmin,
        metodeAdmin: state.loanForm.metodeAdmin,
        uangBersih,
        angsuranPerBulan,
        cicilanKe: 0,
        terbayar: 0,
        sisaPiutang: totalTagihan,
        status: 'Aktif',
        tglPengajuan: today,
        metodePencairan: state.loanForm.metodePencairan,
        keperluan: `${state.loanForm.keperluan.trim() || 'Kebutuhan Pribadi'} (#${loanNumber})`,
        riwayatCicilan: [],
      };

      const trxOut = {
        id: getNextPrefixedId(state.cashBook, 'TRX', 1, 3),
        tanggal: today,
        bulanIndex: new Date().getMonth(),
        keterangan: `Pencairan Pinjaman #${loanNumber} - ${targetMember.nama}`,
        jenis: 'Pencairan Pinjaman Baru',
        sumber: 'Otomatis dari Pinjaman',
        tipe: 'Keluar',
        metode: state.loanForm.metodePencairan,
        nominal: plafon,
        memberNama: targetMember.nama,
      };

      const newEntries = [trxOut];
      if (isPotongAwal && biayaAdmin > 0) {
        newEntries.unshift({
          id: getNextPrefixedId([trxOut, ...state.cashBook], 'TRX', 1, 3),
          tanggal: today,
          bulanIndex: new Date().getMonth(),
          keterangan: `Biaya Admin Pinjaman #${loanNumber} - ${targetMember.nama}`,
          jenis: 'Pendapatan Admin',
          sumber: 'Otomatis dari Pinjaman',
          tipe: 'Masuk',
          metode: state.loanForm.metodePencairan,
          nominal: biayaAdmin,
          memberNama: targetMember.nama,
        });
      }

      try {
        if (isApiMode()) {
          await window.API.saveLoan(newLoan, newEntries);
        }
        state.loans = [newLoan, ...state.loans];
        state.selectedLoanIdsForRecap = [...state.selectedLoanIdsForRecap, newLoan.id];
        state.cashBook = [...newEntries, ...state.cashBook];
        state.loanModal = false;
        state.loanForm = {
          memberId: (state.members[0] && state.members[0].id) || '',
          plafon: 3000000,
          tenor: 6,
          biayaAdmin: 50000,
          metodeAdmin: 'potong_awal',
          metodePencairan: 'Bank',
          keperluan: '',
        };
        showToast(`Pinjaman #${loanNumber} untuk ${targetMember.nama} berhasil disimpan!`);
        state.receiptModal = { open: true, trx: trxOut };
        notify();
      } catch (err) {
        showToast(err.message || 'Gagal menyimpan pinjaman ke spreadsheet.', 'error');
      }
    },

    async handleApprovePortalLoan(loanId, metodePencairan = 'Bank', biayaAdmin = 50000) {
      const targetLoan = state.loans.find(l => l.id === loanId && l.status === 'Menunggu Persetujuan');
      if (!targetLoan) return;
      const cleanAdmin = Math.max(0, biayaAdmin);
      const today = todayISO();

      const trxOut = {
        id: getNextPrefixedId(state.cashBook, 'TRX', 1, 3),
        tanggal: today,
        bulanIndex: new Date().getMonth(),
        keterangan: `Pencairan Pengajuan Mandiri (${targetLoan.id}) - ${targetLoan.nama}`,
        jenis: 'Pencairan Pinjaman Baru',
        sumber: 'Otomatis dari Pinjaman',
        tipe: 'Keluar',
        metode: metodePencairan,
        nominal: targetLoan.plafon,
        memberNama: targetLoan.nama,
      };

      const newEntries = [trxOut];
      if (cleanAdmin > 0) {
        newEntries.unshift({
          id: getNextPrefixedId([trxOut, ...state.cashBook], 'TRX', 1, 3),
          tanggal: today,
          bulanIndex: new Date().getMonth(),
          keterangan: `Biaya Admin Pinjaman (${targetLoan.id}) - ${targetLoan.nama}`,
          jenis: 'Pendapatan Admin',
          sumber: 'Otomatis dari Pinjaman',
          tipe: 'Masuk',
          metode: metodePencairan,
          nominal: cleanAdmin,
          memberNama: targetLoan.nama,
        });
      }

      try {
        if (isApiMode()) {
          await window.API.updateLoanStatus(loanId, 'Aktif', newEntries);
        }
        state.loans = state.loans.map(l => (l.id === loanId ? { ...l, status: 'Aktif' } : l));
        state.selectedLoanIdsForRecap = Array.from(new Set([...state.selectedLoanIdsForRecap, loanId]));
        state.cashBook = [...newEntries, ...state.cashBook];
        showToast(`Pengajuan ${targetLoan.id} disetujui & dicairkan via ${metodePencairan}!`);
        state.receiptModal = { open: true, trx: trxOut };
        notify();
      } catch (err) {
        showToast(err.message || 'Gagal menyetujui pinjaman.', 'error');
      }
    },

    async handleRejectPortalLoan(loanId) {
      try {
        if (isApiMode()) {
          await window.API.updateLoanStatus(loanId, 'Ditolak', []);
        }
        state.loans = state.loans.map(l =>
          l.id === loanId && l.status === 'Menunggu Persetujuan' ? { ...l, status: 'Ditolak' } : l
        );
        showToast('Pengajuan pinjaman ditolak.', 'error');
        notify();
      } catch (err) {
        showToast(err.message || 'Gagal menolak pinjaman.', 'error');
      }
    },

    async handlePortalLoanSubmit(e) {
      e.preventDefault();
      const plafon = Number(state.portalLoanForm.plafon);
      const tenor = Number(state.portalLoanForm.tenor);
      const keperluan = state.portalLoanForm.keperluan.trim();
      if (!plafon || plafon <= 0 || !tenor || tenor <= 0 || !keperluan) {
        showToast('Lengkapi nominal (> 0), tenor, dan keperluan pengajuan.', 'error');
        return;
      }
      const active = getActivePortalMember();
      const loanNumber = getMemberActiveLoans(active.id).length + 1;
      const newLoan = {
        id: getNextPrefixedId(state.loans, 'PJM', 101, 3),
        memberId: active.id,
        nama: active.nama,
        plafon,
        tenor,
        biayaAdmin: 0,
        metodeAdmin: 'potong_awal',
        uangBersih: plafon,
        angsuranPerBulan: Math.round(plafon / tenor),
        cicilanKe: 0,
        terbayar: 0,
        sisaPiutang: plafon,
        status: 'Menunggu Persetujuan',
        tglPengajuan: todayISO(),
        metodePencairan: 'Bank',
        keperluan: `${keperluan} (#${loanNumber})`,
        riwayatCicilan: [],
      };

      try {
        if (isApiMode()) {
          await window.API.saveLoan(newLoan, []);
        }
        state.loans = [newLoan, ...state.loans];
        state.portalLoanModal = false;
        state.portalLoanForm = { plafon: 2000000, tenor: 6, keperluan: '' };
        showToast('Pengajuan pinjaman dikirim & menunggu persetujuan Bendahara.');
        notify();
      } catch (err) {
        showToast(err.message || 'Gagal mengirim pengajuan pinjaman.', 'error');
      }
    },

    async handleSaveKas(e) {
      e.preventDefault();
      const nominal = Number(state.kasForm.nominal);
      const keterangan = state.kasForm.keterangan.trim();
      if (!keterangan || !nominal || nominal <= 0) {
        showToast('Lengkapi keterangan dan nominal transaksi yang valid.', 'error');
        return;
      }
      const tanggal = state.kasForm.tanggal || todayISO();
      const parsedMonth = Number(tanggal.split('-')[1]) - 1;
      const bulanIndex = Number.isNaN(parsedMonth)
        ? state.selectedMonth
        : Math.max(0, Math.min(11, parsedMonth));

      const maxTrxNum = state.cashBook.reduce((max, item) => {
        const match = /^TRX-(\d+)$/.exec(item.id);
        return match ? Math.max(max, Number(match[1])) : max;
      }, state.cashBook.length);

      const newTrx = {
        id: `TRX-${String(maxTrxNum + 1).padStart(3, '0')}`,
        tanggal,
        bulanIndex,
        keterangan,
        jenis: state.kasForm.jenis,
        sumber: 'Input Manual',
        tipe: state.kasForm.tipe,
        metode: state.kasForm.metode,
        nominal,
        memberNama: '-',
      };

      try {
        if (isApiMode()) {
          await window.API.saveKas(newTrx);
        }
        state.cashBook = [newTrx, ...state.cashBook];
        if (state.selectedKasAccount !== 'Semua' && state.selectedKasAccount !== newTrx.metode) {
          state.selectedKasAccount = 'Semua';
        }
        if (state.selectedKasMonth !== 'Semua' && Number(state.selectedKasMonth) !== bulanIndex) {
          state.selectedKasMonth = 'Semua';
        }
        if (state.selectedKasYear !== 'Semua' && state.selectedKasYear !== tanggal.split('-')[0]) {
          state.selectedKasYear = 'Semua';
        }
        if (state.selectedTrxType !== 'Semua' && state.selectedTrxType !== newTrx.jenis) {
          state.selectedTrxType = 'Semua';
        }
        if (state.searchQuery) state.searchQuery = '';
        state.kasModal = false;
        state.kasForm = {
          tanggal: todayISO(),
          keterangan: '',
          jenis: 'Beli ATK / Operasional',
          tipe: 'Keluar',
          metode: 'Bank',
          nominal: '',
        };
        showToast('Transaksi kas manual berhasil disimpan ke spreadsheet!');
        state.receiptModal = { open: true, trx: newTrx };
        notify();
      } catch (err) {
        showToast(err.message || 'Gagal menyimpan transaksi kas ke spreadsheet.', 'error');
      }
    },

    async handleDeleteManualKas(trxId) {
      const target = state.cashBook.find(c => c.id === trxId);
      if (!target || target.sumber !== 'Input Manual') return;
      try {
        if (isApiMode()) {
          await window.API.deleteKas(trxId);
        }
        state.cashBook = state.cashBook.filter(c => c.id !== trxId);
        showToast(`Transaksi manual ${trxId} telah dihapus dari spreadsheet.`);
        notify();
      } catch (err) {
        showToast(err.message || 'Gagal menghapus transaksi dari spreadsheet.', 'error');
      }
    },
  };

  loadLocal();

  window.Store = {
    state,
    subscribe,
    notify,
    showToast,
    persistLocal,
    helpers: {
      getYearChecklist,
      getPrevYearsMonths,
      getMemberTotalMonthsAllYears,
      getMemberTotalSaldo,
      getMemberActiveLoans,
      getMemberTotalAngsuran,
      getMemberTotalSisaPiutang,
      getLoanPaymentHistory,
      getDrawerMember,
      getActivePortalMember,
      getActivePortalLoans,
      getFilteredMembers,
      getKpiStats,
      getDynamicCashFlowChartData,
      getKasSummary,
      getPortalEstimasi,
    },
    actions,
  };
})();