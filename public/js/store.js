/**
 * Pusat State & Seluruh Logika Bisnis Aplikasi Baiturrahman Pay
 * (Pengganti KoperasiContext.tsx tanpa React)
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

  // --- DUMMY DATA AWAL ---
  const initialMembers = [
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
      riwayatWajib: [
        { id: 'SW-104', bulan: 'April 2026', tanggal: '2026-04-25', nominal: 50000, metode: 'Kolektif Gaji' },
        { id: 'SW-103', bulan: 'Maret 2026', tanggal: '2026-03-25', nominal: 50000, metode: 'Kolektif Gaji' },
        { id: 'SW-102', bulan: 'Februari 2026', tanggal: '2026-02-25', nominal: 50000, metode: 'Kolektif Gaji' },
        { id: 'SW-101', bulan: 'Januari 2026', tanggal: '2026-01-25', nominal: 50000, metode: 'Kolektif Gaji' },
      ],
      tagihanBulanIni: { dadakan: 0, jajan: 75000, admin: 5000 },
    },
    {
      id: 'AGT-002',
      nama: 'Siti Aminah, S.Farm',
      unit: 'Apotek',
      status: 'Aktif',
      nominalWajib: 50000,
      koreksiBulanAwal: 6,
      pin: '123456',
      checklistByYear: {
        2025: Array(12).fill(true),
        2026: [true, true, true, true, false, false, false, false, false, false, false, false],
        2027: emptyYearChecklist(),
      },
      riwayatWajib: [
        { id: 'SW-204', bulan: 'April 2026', tanggal: '2026-04-25', nominal: 50000, metode: 'Kolektif Gaji' },
        { id: 'SW-203', bulan: 'Maret 2026', tanggal: '2026-03-25', nominal: 50000, metode: 'Kolektif Gaji' },
        { id: 'SW-202', bulan: 'Februari 2026', tanggal: '2026-02-25', nominal: 50000, metode: 'Kolektif Gaji' },
        { id: 'SW-201', bulan: 'Januari 2026', tanggal: '2026-01-25', nominal: 50000, metode: 'Kolektif Gaji' },
      ],
      tagihanBulanIni: { dadakan: 0, jajan: 120000, admin: 5000 },
    },
    {
      id: 'AGT-003',
      nama: 'Bidan Rina Kartika',
      unit: 'Bidan',
      status: 'Aktif',
      nominalWajib: 50000,
      koreksiBulanAwal: 3,
      pin: '123456',
      checklistByYear: {
        2025: Array(12).fill(true),
        2026: [true, true, true, true, false, false, false, false, false, false, false, false],
        2027: emptyYearChecklist(),
      },
      riwayatWajib: [
        { id: 'SW-304', bulan: 'April 2026', tanggal: '2026-04-25', nominal: 50000, metode: 'Kolektif Gaji' },
        { id: 'SW-303', bulan: 'Maret 2026', tanggal: '2026-03-25', nominal: 50000, metode: 'Kolektif Gaji' },
        { id: 'SW-302', bulan: 'Februari 2026', tanggal: '2026-02-25', nominal: 50000, metode: 'Kolektif Gaji' },
        { id: 'SW-301', bulan: 'Januari 2026', tanggal: '2026-01-25', nominal: 50000, metode: 'Kolektif Gaji' },
      ],
      tagihanBulanIni: { dadakan: 100000, jajan: 55000, admin: 5000 },
    },
    {
      id: 'AGT-004',
      nama: 'Ns. Ahmad Hidayat',
      unit: 'Perawat',
      status: 'Aktif',
      nominalWajib: 50000,
      koreksiBulanAwal: 0,
      pin: '123456',
      checklistByYear: {
        2025: Array(12).fill(true),
        2026: [true, true, true, false, false, false, false, false, false, false, false, false],
        2027: emptyYearChecklist(),
      },
      riwayatWajib: [
        { id: 'SW-403', bulan: 'Maret 2026', tanggal: '2026-03-25', nominal: 50000, metode: 'Kolektif Gaji' },
        { id: 'SW-402', bulan: 'Februari 2026', tanggal: '2026-02-25', nominal: 50000, metode: 'Kolektif Gaji' },
        { id: 'SW-401', bulan: 'Januari 2026', tanggal: '2026-01-25', nominal: 50000, metode: 'Kolektif Gaji' },
      ],
      tagihanBulanIni: { dadakan: 0, jajan: 40000, admin: 5000 },
    },
    {
      id: 'AGT-005',
      nama: 'Dedi Kurniawan',
      unit: 'Satpam',
      status: 'Aktif',
      nominalWajib: 50000,
      koreksiBulanAwal: 4,
      pin: '123456',
      checklistByYear: {
        2025: [true, true, true, true, true, true, false, false, false, false, false, false],
        2026: [true, true, true, true, false, false, false, false, false, false, false, false],
        2027: emptyYearChecklist(),
      },
      riwayatWajib: [
        { id: 'SW-504', bulan: 'April 2026', tanggal: '2026-04-25', nominal: 50000, metode: 'Kolektif Gaji' },
        { id: 'SW-503', bulan: 'Maret 2026', tanggal: '2026-03-25', nominal: 50000, metode: 'Kolektif Gaji' },
        { id: 'SW-502', bulan: 'Februari 2026', tanggal: '2026-02-25', nominal: 50000, metode: 'Kolektif Gaji' },
        { id: 'SW-501', bulan: 'Januari 2026', tanggal: '2026-01-25', nominal: 50000, metode: 'Kolektif Gaji' },
      ],
      tagihanBulanIni: { dadakan: 0, jajan: 85000, admin: 5000 },
    },
    {
      id: 'AGT-006',
      nama: 'Rizky Pratama',
      unit: 'CS',
      status: 'Bukan Anggota',
      nominalWajib: 0,
      koreksiBulanAwal: 0,
      pin: '123456',
      checklistByYear: {
        2025: emptyYearChecklist(),
        2026: emptyYearChecklist(),
        2027: emptyYearChecklist(),
      },
      riwayatWajib: [],
      tagihanBulanIni: { dadakan: 0, jajan: 45000, admin: 0 },
    },
  ];

  const initialLoans = [
    {
      id: 'PJM-101',
      memberId: 'AGT-002',
      nama: 'Siti Aminah, S.Farm',
      plafon: 6000000,
      tenor: 6,
      angsuranPerBulan: 1000000,
      cicilanKe: 4,
      terbayar: 4000000,
      sisaPiutang: 2000000,
      status: 'Aktif',
      tglPengajuan: '2026-01-10',
      keperluan: 'Renovasi Dapur (#1)',
    },
    {
      id: 'PJM-104',
      memberId: 'AGT-002',
      nama: 'Siti Aminah, S.Farm',
      plafon: 1500000,
      tenor: 3,
      angsuranPerBulan: 500000,
      cicilanKe: 1,
      terbayar: 500000,
      sisaPiutang: 1000000,
      status: 'Aktif',
      tglPengajuan: '2026-04-05',
      keperluan: 'Biaya Sekolah Anak (#2)',
    },
    {
      id: 'PJM-102',
      memberId: 'AGT-003',
      nama: 'Bidan Rina Kartika',
      plafon: 5000000,
      tenor: 10,
      angsuranPerBulan: 500000,
      cicilanKe: 3,
      terbayar: 1500000,
      sisaPiutang: 3500000,
      status: 'Aktif',
      tglPengajuan: '2026-02-05',
      keperluan: 'Biaya Pendidikan Anak',
    },
    {
      id: 'PJM-103',
      memberId: 'AGT-005',
      nama: 'Dedi Kurniawan',
      plafon: 3000000,
      tenor: 6,
      angsuranPerBulan: 500000,
      cicilanKe: 2,
      terbayar: 1000000,
      sisaPiutang: 2000000,
      status: 'Aktif',
      tglPengajuan: '2026-03-02',
      keperluan: 'Perbaikan Motor',
    },
  ];

  const initialCashBook = [
    {
      id: 'TRX-001',
      tanggal: '2026-04-25',
      bulanIndex: 3,
      keterangan: 'Kolektif Gaji Koperasi Bulan April 2026',
      jenis: 'Kolektif Gaji',
      sumber: 'Otomatis dari Posting Gaji',
      tipe: 'Masuk',
      metode: 'Bank',
      nominal: 2850000,
      memberNama: 'Kolektif Karyawan',
    },
    {
      id: 'TRX-002',
      tanggal: '2026-04-28',
      bulanIndex: 3,
      keterangan: 'Belanja Stok Kantin / Jajan Koperasi',
      jenis: 'Beli ATK / Operasional',
      sumber: 'Input Manual',
      tipe: 'Keluar',
      metode: 'Cash',
      nominal: 950000,
      memberNama: '-',
    },
    {
      id: 'TRX-003',
      tanggal: '2026-05-02',
      bulanIndex: 4,
      keterangan: 'Angsuran Transfer - Siti Aminah, S.Farm',
      jenis: 'Angsuran/TF',
      sumber: 'Input Manual',
      tipe: 'Masuk',
      metode: 'Bank',
      nominal: 1000000,
      memberNama: 'Siti Aminah, S.Farm',
    },
    {
      id: 'TRX-004',
      tanggal: '2026-05-05',
      bulanIndex: 4,
      keterangan: 'Biaya ATK & Buku Administrasi',
      jenis: 'Beli ATK / Operasional',
      sumber: 'Input Manual',
      tipe: 'Keluar',
      metode: 'Cash',
      nominal: 250000,
      memberNama: '-',
    },
    {
      id: 'TRX-005',
      tanggal: '2026-05-06',
      bulanIndex: 4,
      keterangan: 'Biaya Admin Pencairan Pinjaman - Dedi Kurniawan',
      jenis: 'Pendapatan Admin',
      sumber: 'Otomatis dari Pinjaman',
      tipe: 'Masuk',
      metode: 'Bank',
      nominal: 50000,
      memberNama: 'Dedi Kurniawan',
    },
  ];

  // --- STATE UTAMA ---
  const state = {
    // Auth & Navigasi
    isAuthenticated: false,
    loggedInRole: null,
    loginRole: 'admin',
    loginUsername: DEFAULT_ADMIN_EMAIL,
    loginPassword: DEFAULT_ADMIN_PASS,
    loginMemberId: 'AGT-002',
    loginPin: DEFAULT_MEMBER_PIN,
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
    saldoAwalKas: SALDO_AWAL_BANK + SALDO_AWAL_CASH,

    // Filter State
    searchQuery: '',
    selectedMonth: 4, // Mei
    selectedYear: 2026,
    selectedUnit: 'Semua',
    selectedTrxType: 'Semua',
    selectedKasAccount: 'Semua',
    selectedKasMonth: 'Semua',
    selectedKasYear: 'Semua',
    selectedMemberId: 'AGT-002',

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
      memberId: 'AGT-001',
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

  function subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  }

  function persistLocal() {
    try {
      const payload = {
        members: state.members,
        loans: state.loans,
        cashBook: state.cashBook,
        savedRecaps: state.savedRecaps,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch (e) {
      // Abaikan jika storage penuh / mode privat
    }
  }

  function loadLocal() {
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
      if (Array.isArray(parsed.cashBook)) {
        state.cashBook = parsed.cashBook;
      }
      if (Array.isArray(parsed.savedRecaps)) {
        state.savedRecaps = parsed.savedRecaps;
      }
    } catch (e) {
      // Abaikan jika korup
    }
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

  // --- HELPER MULTI-TAHUN & MULTI-PINJAMAN ---
  function getYearChecklist(m, year) {
    return (m && m.checklistByYear && m.checklistByYear[year]) || emptyYearChecklist();
  }

  function getPrevYearsMonths(m, year) {
    let total = Number(m.koreksiBulanAwal) || 0;
    Object.keys(m.checklistByYear || {}).forEach(y => {
      if (Number(y) < year) {
        total += (m.checklistByYear[Number(y)] || []).filter(Boolean).length;
      }
    });
    return total;
  }

  function getMemberTotalMonthsAllYears(m) {
    let total = Number(m.koreksiBulanAwal) || 0;
    Object.values(m.checklistByYear || {}).forEach(arr => {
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
    return getMemberActiveLoans(memberId).reduce((s, l) => s + l.angsuranPerBulan, 0);
  }

  function getMemberTotalSisaPiutang(memberId) {
    return getMemberActiveLoans(memberId).reduce((s, l) => s + l.sisaPiutang, 0);
  }

  function getLoanPaymentHistory(loan) {
    if (Array.isArray(loan.riwayatBayar) && loan.riwayatBayar.length > 0) {
      return loan.riwayatBayar;
    }
    const list = [];
    const startDate = new Date(loan.tglPengajuan || '2026-01-10');
    for (let i = 1; i <= loan.cicilanKe; i++) {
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
    return state.members.find(m => m.id === state.selectedMemberId) || state.members[0];
  }

  function getActivePortalLoans() {
    const active = getActivePortalMember();
    return active ? state.loans.filter(l => l.memberId === active.id) : [];
  }

  function getFilteredMembers() {
    const q = state.searchQuery.toLowerCase();
    return state.members.filter(m => {
      const matchSearch =
        m.nama.toLowerCase().includes(q) || m.id.toLowerCase().includes(q);
      const matchUnit = state.selectedUnit === 'Semua' || m.unit === state.selectedUnit;
      return matchSearch && matchUnit;
    });
  }

  function getKpiStats() {
    const allMasuk = state.cashBook
      .filter(c => c.tipe === 'Masuk')
      .reduce((s, c) => s + c.nominal, 0);
    const allKeluar = state.cashBook
      .filter(c => c.tipe === 'Keluar')
      .reduce((s, c) => s + c.nominal, 0);
    const saldoAkhir = state.saldoAwalKas + allMasuk - allKeluar;

    const saldoTitipanKantin =
      state.cashBook
        .filter(c => c.tipe === 'Masuk' && c.jenis === 'Titipan Kantin')
        .reduce((s, c) => s + c.nominal, 0) -
      state.cashBook
        .filter(c => c.tipe === 'Keluar' && c.jenis === 'Setor Titipan Kantin')
        .reduce((s, c) => s + c.nominal, 0);

    const saldoKasMilikKoperasi = saldoAkhir - saldoTitipanKantin;
    const totalSimpanan = state.members.reduce((s, m) => s + getMemberTotalSaldo(m), 0);
    const totalPiutang = state.loans
      .filter(l => l.status === 'Aktif')
      .reduce((s, l) => s + l.sisaPiutang, 0);
    const totalPendapatanAdmin = state.cashBook
      .filter(c => c.tipe === 'Masuk' && c.jenis === 'Pendapatan Admin')
      .reduce((s, c) => s + c.nominal, 0);

    let totalHakKoperasi = 0;
    let totalTitipanKantin = 0;
    state.members.forEach(m => {
      if (!state.selectedForRecap.includes(m.id)) return;
      const alreadyPaidThisMonth = Boolean(getYearChecklist(m, state.selectedYear)[state.selectedMonth]);
      const wajib = m.status === 'Aktif' && !alreadyPaidThisMonth ? m.nominalWajib : 0;
      const cicilan = getMemberActiveLoans(m.id)
        .filter(l => state.selectedLoanIdsForRecap.includes(l.id))
        .reduce((s, l) => {
          const isLastInstallment = l.cicilanKe + 1 >= l.tenor;
          return s + (isLastInstallment ? l.sisaPiutang : Math.min(l.angsuranPerBulan, l.sisaPiutang));
        }, 0);
      totalHakKoperasi += wajib + cicilan + m.tagihanBulanIni.dadakan + m.tagihanBulanIni.admin;
      totalTitipanKantin += m.tagihanBulanIni.jajan;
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
          if (trx.tipe === 'Masuk') masuk += trx.nominal;
          else keluar += trx.nominal;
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
      .reduce((s, c) => s + (c.tipe === 'Masuk' ? c.nominal : -c.nominal), 0);
    const akunCash = state.cashBook
      .filter(c => c.metode === 'Cash')
      .reduce((s, c) => s + (c.tipe === 'Masuk' ? c.nominal : -c.nominal), 0);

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
          a.id.localeCompare(b.id)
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
        saldoAwalPeriode += trx.tipe === 'Masuk' ? trx.nominal : -trx.nominal;
      } else if (isInPeriod) {
        periodRows.push(trx);
      }
    });

    let running = saldoAwalPeriode;
    const periodRowsWithBalance = periodRows.map(trx => {
      running += trx.tipe === 'Masuk' ? trx.nominal : -trx.nominal;
      return { ...trx, saldoBerjalan: running };
    });

    const q = state.searchQuery.toLowerCase();
    const rowsWithBalance = periodRowsWithBalance.filter(c => {
      const matchType = state.selectedTrxType === 'Semua' || c.jenis === state.selectedTrxType;
      const matchSearch =
        c.keterangan.toLowerCase().includes(q) || c.id.toLowerCase().includes(q);
      return matchType && matchSearch;
    });

    const totalDebit = rowsWithBalance
      .filter(c => c.tipe === 'Masuk')
      .reduce((s, c) => s + c.nominal, 0);
    const totalKredit = rowsWithBalance
      .filter(c => c.tipe === 'Keluar')
      .reduce((s, c) => s + c.nominal, 0);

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
    const wajib = active.status === 'Aktif' ? active.nominalWajib : 0;
    const cicilan = getMemberTotalAngsuran(active.id);
    const jajan =
      active.tagihanBulanIni.jajan +
      active.tagihanBulanIni.dadakan +
      active.tagihanBulanIni.admin;
    return {
      wajib,
      cicilan,
      jajan,
      total: wajib + cicilan + jajan,
    };
  }

  // --- ACTIONS / HANDLERS ---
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

    handleToggleChecklist(memberId, monthIdx) {
      state.members = state.members.map(m => {
        if (m.id !== memberId) return m;
        if (m.status !== 'Aktif') {
          showToast('Anggota berstatus bukan anggota.', 'error');
          return m;
        }
        const currentYearList = [...getYearChecklist(m, state.selectedYear)];
        const willBeChecked = !currentYearList[monthIdx];
        currentYearList[monthIdx] = willBeChecked;

        let nextHistory = [...m.riwayatWajib];
        const bulanLabel = `${MONTH_FULL[monthIdx]} ${state.selectedYear}`;
        if (willBeChecked) {
          nextHistory.unshift({
            id: `SW-${Date.now().toString().slice(-4)}`,
            bulan: bulanLabel,
            tanggal: todayISO(),
            nominal: m.nominalWajib,
            metode: 'Manual/Checklist',
          });
          showToast(`${m.nama} ditandai lunas untuk ${bulanLabel}`);
        } else {
          nextHistory = nextHistory.filter(h => h.bulan !== bulanLabel);
        }
        return {
          ...m,
          checklistByYear: {
            ...m.checklistByYear,
            [state.selectedYear]: currentYearList,
          },
          riwayatWajib: nextHistory,
        };
      });
      notify();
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

    handleSaveMember(e) {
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
        const newMember = {
          id: newId,
          nama: namaTrimmed,
          unit: state.memberForm.unit,
          status: state.memberForm.status,
          nominalWajib: state.memberForm.status === 'Aktif' ? nominalWajib : 0,
          koreksiBulanAwal,
          pin: DEFAULT_MEMBER_PIN,
          checklistByYear: {
            2025: emptyYearChecklist(),
            2026: emptyYearChecklist(),
            2027: emptyYearChecklist(),
          },
          riwayatWajib: [],
          tagihanBulanIni: { dadakan: 0, jajan: 0, admin: state.memberForm.status === 'Aktif' ? 5000 : 0 },
        };
        state.members = [...state.members, newMember];
        state.selectedForRecap = [...state.selectedForRecap, newId];
        showToast(`Anggota ${newMember.nama} berhasil ditambahkan!`);
      } else if (state.memberModal.data) {
        const targetId = state.memberModal.data.id;
        state.members = state.members.map(m =>
          m.id === targetId
            ? {
                ...m,
                nama: namaTrimmed,
                unit: state.memberForm.unit,
                status: state.memberForm.status,
                nominalWajib: state.memberForm.status === 'Aktif' ? nominalWajib : 0,
                koreksiBulanAwal,
              }
            : m
        );
        showToast(`Data ${namaTrimmed} berhasil diperbarui!`);
      }
      state.memberModal = { open: false, mode: 'add', data: null };
      notify();
    },

    openTagihanModal(member) {
      state.tagihanForm = {
        dadakan: member.tagihanBulanIni.dadakan || 0,
        jajan: member.tagihanBulanIni.jajan || 0,
        admin: member.tagihanBulanIni.admin || 0,
      };
      state.tagihanModal = { open: true, member };
      notify();
    },

    handleSaveTagihan(e) {
      e.preventDefault();
      if (!state.tagihanModal.member) return;
      const target = state.tagihanModal.member;
      const dadakan = Math.max(0, Number(state.tagihanForm.dadakan) || 0);
      const jajan = Math.max(0, Number(state.tagihanForm.jajan) || 0);
      const admin = Math.max(0, Number(state.tagihanForm.admin) || 0);
      state.members = state.members.map(m =>
        m.id === target.id
          ? { ...m, tagihanBulanIni: { dadakan, jajan, admin } }
          : m
      );
      showToast(`Tagihan tambahan ${target.nama} diperbarui!`);
      state.tagihanModal = { open: false, member: null };
      notify();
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
      state.members = state.members.map(m =>
        m.id === memberId
          ? { ...m, tagihanBulanIni: { ...m.tagihanBulanIni, [field]: cleanVal } }
          : m
      );
      persistLocal();
    },

    buildCurrentRecapPayload() {
      const items = state.members
        .filter(m => state.selectedForRecap.includes(m.id))
        .map(m => {
          const alreadyPaidThisMonth = Boolean(getYearChecklist(m, state.selectedYear)[state.selectedMonth]);
          const wajib = m.status === 'Aktif' && !alreadyPaidThisMonth ? m.nominalWajib : 0;
          const memberSelectedLoans = getMemberActiveLoans(m.id).filter(l =>
            state.selectedLoanIdsForRecap.includes(l.id)
          );
          const cicilan = memberSelectedLoans.reduce((s, l) => {
            const isLastInstallment = l.cicilanKe + 1 >= l.tenor;
            return s + (isLastInstallment ? l.sisaPiutang : Math.min(l.angsuranPerBulan, l.sisaPiutang));
          }, 0);
          const { dadakan, jajan, admin } = m.tagihanBulanIni;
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

    handleCreateRecap() {
      if (state.selectedForRecap.length === 0) {
        showToast('Pilih minimal 1 anggota untuk dibuat rekapan.', 'error');
        return;
      }
      const payload = this.buildCurrentRecapPayload();
      const newRecap = {
        id: getNextPrefixedId(state.savedRecaps, 'RKP', 1, 4),
        monthIndex: state.selectedMonth,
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
      state.savedRecaps = [newRecap, ...state.savedRecaps];
      state.rekapSubTab = 'daftar_rekapan';
      showToast(`Rekapan ${newRecap.label} (${payload.items.length} anggota) disimpan ke Daftar Rekapan!`);
      notify();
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

    handleConfirmRekonsiliasi(e) {
      e.preventDefault();
      if (!state.activeRecapToPost) return;
      const recap = state.activeRecapToPost;
      const targetIds = recap.memberIds;
      const targetLoanIds = recap.loanIds || null;
      const targetMonth = recap.monthIndex;
      const targetYear = recap.year;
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

      // 1. Update Simpanan Wajib (+1 bulan) & reset tagihan bulanan
      state.members = state.members.map(m => {
        if (!targetIds.includes(m.id)) return m;
        const yearList = [...getYearChecklist(m, targetYear)];
        const nextHistory = [...m.riwayatWajib];
        const recapItem = recap.items.find(i => i.memberId === m.id);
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
        return {
          ...m,
          checklistByYear: {
            ...m.checklistByYear,
            [targetYear]: yearList,
          },
          riwayatWajib: nextHistory,
          tagihanBulanIni: { ...m.tagihanBulanIni, dadakan: 0, jajan: 0, admin: 0 },
        };
      });

      // 2. Kurangi sisa pinjaman aktif yang terpilih di rekapan
      state.loans = state.loans.map(l => {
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
          return {
            ...l,
            cicilanKe: nextCicilanKe,
            terbayar: l.terbayar + paidAmount,
            sisaPiutang: nextSisa,
            status: isLastInstallment || nextSisa === 0 ? 'LUNAS' : 'Aktif',
            riwayatBayar: [newHistEntry, ...existingHist],
          };
        }
        return l;
      });

      // 3. Pemisahan Hak Koperasi, Pendapatan Admin, & Titipan Kantin ke Buku Kas
      const totalAdminRecap = recap.items.reduce((s, i) => s + (i.admin || 0), 0);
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

      state.cashBook = [...newTrxEntries.reverse(), ...state.cashBook];

      // 4. Tandai rekapan sebagai Terposting
      state.savedRecaps = state.savedRecaps.map(r =>
        r.id === recap.id ? { ...r, status: 'Terposting', postedAt: postingDate } : r
      );
      state.activeRecapToPost = null;
      state.rekonModal = false;
      showToast(`Rekapan ${recap.label} berhasil diposting ke Buku Kas!`);
      if (newTrxEntries[0]) {
        state.receiptModal = { open: true, trx: newTrxEntries[newTrxEntries.length - 1] };
      }
      notify();
    },

    handleSaveLoan(e) {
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
      const angsuranPerBulan = Math.round(totalTagihan / tenor);

      const newLoan = {
        id: getNextPrefixedId(state.loans, 'PJM', 101, 3),
        memberId: targetMember.id,
        nama: targetMember.nama,
        plafon,
        tenor,
        angsuranPerBulan,
        cicilanKe: 0,
        terbayar: 0,
        sisaPiutang: totalTagihan,
        status: 'Aktif',
        tglPengajuan: today,
        keperluan: `${state.loanForm.keperluan.trim() || 'Kebutuhan Pribadi'} (#${loanNumber})`,
      };
      state.loans = [newLoan, ...state.loans];
      state.selectedLoanIdsForRecap = [...state.selectedLoanIdsForRecap, newLoan.id];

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

      state.cashBook = [...newEntries, ...state.cashBook];
      state.loanModal = false;
      state.loanForm = {
        memberId: 'AGT-001',
        plafon: 3000000,
        tenor: 6,
        biayaAdmin: 50000,
        metodeAdmin: 'potong_awal',
        metodePencairan: 'Bank',
        keperluan: '',
      };
      showToast(`Pinjaman #${loanNumber} untuk ${targetMember.nama} berhasil dicairkan!`);
      state.receiptModal = { open: true, trx: trxOut };
      notify();
    },

    handleApprovePortalLoan(loanId, metodePencairan = 'Bank', biayaAdmin = 50000) {
      const targetLoan = state.loans.find(l => l.id === loanId && l.status === 'Menunggu Persetujuan');
      if (!targetLoan) return;
      const cleanAdmin = Math.max(0, biayaAdmin);
      const today = todayISO();

      state.loans = state.loans.map(l => (l.id === loanId ? { ...l, status: 'Aktif' } : l));
      state.selectedLoanIdsForRecap = Array.from(new Set([...state.selectedLoanIdsForRecap, loanId]));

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

      state.cashBook = [...newEntries, ...state.cashBook];
      showToast(`Pengajuan ${targetLoan.id} disetujui & dicairkan via ${metodePencairan}!`);
      state.receiptModal = { open: true, trx: trxOut };
      notify();
    },

    handleRejectPortalLoan(loanId) {
      state.loans = state.loans.map(l =>
        l.id === loanId && l.status === 'Menunggu Persetujuan' ? { ...l, status: 'Ditolak' } : l
      );
      showToast('Pengajuan pinjaman ditolak.', 'error');
      notify();
    },

    handlePortalLoanSubmit(e) {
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
        angsuranPerBulan: Math.round(plafon / tenor),
        cicilanKe: 0,
        terbayar: 0,
        sisaPiutang: plafon,
        status: 'Menunggu Persetujuan',
        tglPengajuan: todayISO(),
        keperluan: `${keperluan} (#${loanNumber})`,
      };
      state.loans = [newLoan, ...state.loans];
      state.portalLoanModal = false;
      state.portalLoanForm = { plafon: 2000000, tenor: 6, keperluan: '' };
      showToast('Pengajuan pinjaman dikirim & menunggu persetujuan Bendahara.');
      notify();
    },

    handleSaveKas(e) {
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
      if (state.searchQuery) {
        state.searchQuery = '';
      }
      state.kasModal = false;
      state.kasForm = {
        tanggal: todayISO(),
        keterangan: '',
        jenis: 'Beli ATK / Operasional',
        tipe: 'Keluar',
        metode: 'Bank',
        nominal: '',
      };
      showToast('Transaksi kas manual berhasil dicatat!');
      state.receiptModal = { open: true, trx: newTrx };
      notify();
    },

    handleDeleteManualKas(trxId) {
      const target = state.cashBook.find(c => c.id === trxId);
      if (!target || target.sumber !== 'Input Manual') return;
      state.cashBook = state.cashBook.filter(c => c.id !== trxId);
      showToast(`Transaksi manual ${trxId} telah dihapus.`);
      notify();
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
