/**
 * Renderer Halaman Utama: Login, Dashboard, Simpanan Wajib, Pinjaman & Tagihan (3 Tab), Buku Kas, dan Portal Anggota
 */
window.Views = {
  login() {
    const {
      loginRole,
      loginUsername,
      loginPassword,
      loginMemberId,
      loginPin,
      loginError,
      members,
    } = window.Store.state;
    const { escapeHtml } = window.Utils;

    return `
      <div class="flex min-h-screen items-center justify-center bg-[#F1F5F9] p-4 font-sans text-slate-800">
        <div class="grid w-full max-w-4xl overflow-hidden rounded-3xl bg-white shadow-2xl ring-1 ring-slate-200/80 md:grid-cols-2">
          <div class="flex flex-col justify-between bg-gradient-to-br from-emerald-600 via-emerald-700 to-teal-800 p-8 text-white sm:p-10">
            <div>
              <div class="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15 backdrop-blur-sm">
                <i data-lucide="building-2" class="h-6 w-6 text-white"></i>
              </div>
              <h1 class="mt-6 text-2xl font-extrabold tracking-tight sm:text-3xl">Baiturrahman Pay</h1>
              <p class="mt-2 text-sm leading-relaxed text-emerald-100">
                Sistem Manajemen Keuangan, Simpanan Wajib, Pinjaman & Cicilan, serta Buku Kas terpadu Koperasi Karyawan Baiturrahman.
              </p>
            </div>
            <div class="mt-8 space-y-3 rounded-2xl bg-white/10 p-4 text-xs backdrop-blur-sm">
              <div class="flex items-center gap-2.5">
                <i data-lucide="shield-check" class="h-4 w-4 text-emerald-200"></i>
                <span><strong>Role Bendahara:</strong> Akses penuh ke seluruh modul keuangan</span>
              </div>
              <div class="flex items-center gap-2.5">
                <i data-lucide="user-check" class="h-4 w-4 text-emerald-200"></i>
                <span><strong>Role Anggota:</strong> Portal mandiri saldo, cicilan & pengajuan</span>
              </div>
            </div>
          </div>

          <div class="p-8 sm:p-10">
            <h2 class="text-xl font-bold text-slate-900">Masuk ke Aplikasi</h2>
            <p class="mt-1 text-xs text-slate-500">Pilih peran akun Anda untuk melanjutkan</p>

            <div class="mt-6 grid grid-cols-2 gap-2 rounded-2xl bg-slate-100 p-1.5">
              <button
                type="button"
                data-action="set-login-role"
                data-role="admin"
                class="flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-bold transition-all ${
                  loginRole === 'admin'
                    ? 'bg-white text-emerald-700 shadow-sm'
                    : 'text-slate-500 hover:text-slate-800'
                }"
              >
                <i data-lucide="shield-check" class="h-4 w-4"></i>
                Bendahara
              </button>
              <button
                type="button"
                data-action="set-login-role"
                data-role="member"
                class="flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-bold transition-all ${
                  loginRole === 'member'
                    ? 'bg-white text-teal-700 shadow-sm'
                    : 'text-slate-500 hover:text-slate-800'
                }"
              >
                <i data-lucide="user-check" class="h-4 w-4"></i>
                Anggota
              </button>
            </div>

            <form id="form-login" class="mt-6 space-y-4">
              ${
                loginRole === 'admin'
                  ? `
                <div>
                  <label class="mb-1.5 block text-xs font-semibold text-slate-700">Email / Username Bendahara</label>
                  <input type="text" name="username" required value="${escapeHtml(loginUsername)}" placeholder="bendahara@baiturrahman.id" class="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-2.5 text-sm text-slate-800 focus:border-emerald-500 focus:bg-white focus:outline-none" />
                </div>
                <div>
                  <label class="mb-1.5 block text-xs font-semibold text-slate-700">Kata Sandi</label>
                  <div class="relative">
                    <i data-lucide="lock" class="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"></i>
                    <input type="password" name="password" required value="${escapeHtml(loginPassword)}" placeholder="••••••" class="w-full rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-10 pr-4 text-sm text-slate-800 focus:border-emerald-500 focus:bg-white focus:outline-none" />
                  </div>
                </div>
                <p class="rounded-xl bg-emerald-50 px-3.5 py-2 text-[11px] text-emerald-700">
                  Mode demo: kredensial sudah terisi otomatis, langsung klik tombol masuk.
                </p>
              `
                  : `
                <div>
                  <label class="mb-1.5 block text-xs font-semibold text-slate-700">Pilih Akun Anggota</label>
                  <select name="memberId" class="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-sm font-medium text-slate-800 focus:border-emerald-500 focus:bg-white focus:outline-none">
                    ${members
                      .map(
                        m =>
                          `<option value="${escapeHtml(m.id)}" ${loginMemberId === m.id ? 'selected' : ''}>${escapeHtml(m.id)} — ${escapeHtml(m.nama)} (${escapeHtml(m.unit)})</option>`
                      )
                      .join('')}
                  </select>
                </div>
                <div>
                  <label class="mb-1.5 block text-xs font-semibold text-slate-700">PIN Anggota</label>
                  <div class="relative">
                    <i data-lucide="lock" class="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"></i>
                    <input type="password" name="pin" required value="${escapeHtml(loginPin)}" placeholder="••••••" class="w-full rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-10 pr-4 text-sm text-slate-800 focus:border-emerald-500 focus:bg-white focus:outline-none" />
                  </div>
                </div>
                <p class="rounded-xl bg-teal-50 px-3.5 py-2 text-[11px] text-teal-700">
                  Mode demo (PIN default: <strong>123456</strong>). Anggota hanya dapat melihat saldo, rincian cicilan, estimasi potong gaji, dan mengajukan pinjaman mandiri.
                </p>
              `
              }
              ${loginError ? `<p class="text-xs font-semibold text-rose-600">${escapeHtml(loginError)}</p>` : ''}
              <button type="submit" class="w-full rounded-xl bg-emerald-600 py-3 text-sm font-bold text-white shadow-md shadow-emerald-600/20 transition-all hover:bg-emerald-700">
                ${loginRole === 'admin' ? 'Masuk sebagai Bendahara' : 'Masuk ke Portal Anggota'}
              </button>
            </form>
          </div>
        </div>
      </div>
    `;
  },

  dashboard() {
    const { helpers, state } = window.Store;
    const { formatRupiah, formatDate, escapeHtml } = window.Utils;
    const kpi = helpers.getKpiStats();

    const kpis = [
      {
        label: 'Total Saldo Kas Riil',
        desc:
          kpi.saldoTitipanKantin > 0
            ? `Kas bersih koperasi: ${formatRupiah(kpi.saldoKasMilikKoperasi)} (Titipan kantin ${formatRupiah(kpi.saldoTitipanKantin)})`
            : 'Uang tunai/bank saat ini',
        value: kpi.saldoAkhir,
        icon: 'banknote',
        bg: 'bg-emerald-50',
        text: 'text-emerald-600',
      },
      {
        label: 'Total Piutang Berjalan',
        desc: 'Sisa cicilan belum lunas',
        value: kpi.totalPiutang,
        icon: 'trending-up',
        bg: 'bg-amber-50',
        text: 'text-amber-600',
      },
      {
        label: 'Total Simpanan Wajib',
        desc: 'Kewajiban / ekuitas anggota',
        value: kpi.totalSimpanan,
        icon: 'wallet',
        bg: 'bg-teal-50',
        text: 'text-teal-600',
      },
      {
        label: 'Pendapatan Admin / Jasa',
        desc: 'Keuntungan operasional',
        value: kpi.totalPendapatanAdmin,
        icon: 'receipt',
        bg: 'bg-sky-50',
        text: 'text-sky-600',
      },
    ];

    return `
      <div class="space-y-6">
        <div>
          <h2 class="text-2xl font-bold tracking-tight text-slate-900">Ringkasan Keuangan</h2>
          <p class="text-sm text-slate-500">Pantau performa kas, simpanan anggota, dan tagihan berjalan secara real-time.</p>
        </div>

        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          ${kpis
            .map(
              item => `
            <div class="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200/70">
              <div class="flex items-center justify-between">
                <span class="text-xs font-semibold text-slate-600">${item.label}</span>
                <div class="flex h-9 w-9 items-center justify-center rounded-xl ${item.bg} ${item.text}">
                  <i data-lucide="${item.icon}" class="h-4 w-4"></i>
                </div>
              </div>
              <p class="mt-3 text-xl font-extrabold tracking-tight text-slate-900">${formatRupiah(item.value)}</p>
              <p class="mt-1 text-[11px] text-slate-400">${escapeHtml(item.desc)}</p>
            </div>
          `
            )
            .join('')}
        </div>

        <div class="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div class="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200/70 lg:col-span-2">
            <div class="mb-4 flex items-center justify-between">
              <div>
                <h3 class="text-base font-bold text-slate-900">Arus Kas 6 Bulan Terakhir</h3>
                <p class="text-xs text-slate-500">Perbandingan Pemasukan vs Pengeluaran</p>
              </div>
              <div class="flex items-center gap-3 text-xs font-medium text-slate-500">
                <span class="flex items-center gap-1.5"><span class="h-2.5 w-2.5 rounded-full bg-emerald-500"></span>Masuk</span>
                <span class="flex items-center gap-1.5"><span class="h-2.5 w-2.5 rounded-full bg-rose-400"></span>Keluar</span>
              </div>
            </div>
            <div class="relative h-64 w-full">
              <canvas id="cashflow-chart"></canvas>
            </div>
          </div>

          <div class="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200/70">
            <div class="mb-4 flex items-center justify-between">
              <h3 class="text-base font-bold text-slate-900">Aktivitas Terbaru</h3>
              <button type="button" data-action="nav-admin" data-tab="kas" class="text-xs font-semibold text-emerald-600 hover:text-emerald-700">
                Lihat Semua
              </button>
            </div>
            <div class="space-y-3">
              ${state.cashBook
                .slice(0, 5)
                .map(trx => {
                  const isMasuk = trx.tipe === 'Masuk';
                  return `
                  <div class="flex items-center justify-between gap-3 rounded-xl bg-slate-50/70 p-3">
                    <div class="flex items-center gap-3 overflow-hidden">
                      <div class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                        isMasuk ? 'bg-emerald-100 text-emerald-600' : 'bg-rose-100 text-rose-600'
                      }">
                        <i data-lucide="${isMasuk ? 'arrow-down-right' : 'arrow-up-right'}" class="h-4 w-4"></i>
                      </div>
                      <div class="min-w-0">
                        <p class="truncate text-xs font-bold text-slate-800">${escapeHtml(trx.keterangan)}</p>
                        <p class="text-[11px] text-slate-400">${formatDate(trx.tanggal)} • ${escapeHtml(trx.metode)}</p>
                      </div>
                    </div>
                    <span class="shrink-0 text-xs font-bold ${isMasuk ? 'text-emerald-600' : 'text-rose-600'}">
                      ${isMasuk ? '+' : '-'}${formatRupiah(trx.nominal)}
                    </span>
                  </div>
                `;
                })
                .join('')}
            </div>
          </div>
        </div>
      </div>
    `;
  },

  simpananWajib() {
    const { state, helpers } = window.Store;
    const { YEARS } = window.APP_CONFIG;
    const { formatRupiah, escapeHtml } = window.Utils;
    const list = helpers.getFilteredMembers();

    return `
      <div class="space-y-5">
        <div class="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 class="text-2xl font-bold tracking-tight text-slate-900">Simpanan Wajib</h2>
            <p class="text-sm text-slate-500">Klik baris anggota untuk membuka checklist 12 bulan & riwayat pembayaran.</p>
          </div>
          <div class="flex flex-wrap items-center gap-2.5">
            <select id="select-year-simpanan" class="rounded-xl bg-white px-3.5 py-2.5 text-sm font-bold text-slate-800 ring-1 ring-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500">
              ${YEARS.map(y => `<option value="${y}" ${state.selectedYear === y ? 'selected' : ''}>Tahun ${y}</option>`).join('')}
            </select>
            <button type="button" data-action="open-add-member" class="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700">
              <i data-lucide="plus" class="h-4 w-4"></i>
              Tambah Anggota
            </button>
          </div>
        </div>

        <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          ${window.Components.unitFilterPills()}
          <div class="relative w-full sm:w-64">
            <i data-lucide="search" class="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"></i>
            <input type="text" id="search-input" placeholder="Cari nama atau ID..." value="${escapeHtml(state.searchQuery)}" class="w-full rounded-full bg-white py-2 pl-9 pr-4 text-xs font-medium text-slate-700 ring-1 ring-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500" />
          </div>
        </div>

        <div class="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200/70">
          <div class="overflow-x-auto">
            <table class="w-full text-left text-sm">
              <thead class="border-b border-slate-100 bg-slate-50/70 text-xs font-semibold text-slate-500">
                <tr>
                  <th class="px-5 py-4">Anggota</th>
                  <th class="px-5 py-4">Unit</th>
                  <th class="px-5 py-4 text-center">Progres ${state.selectedYear}</th>
                  <th class="px-5 py-4 text-right">Total Saldo (Semua Tahun)</th>
                  <th class="w-12 px-5 py-4"></th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                ${list
                  .map((m, idx) => {
                    const yearList = helpers.getYearChecklist(m, state.selectedYear);
                    const paidThisYear = yearList.filter(Boolean).length;
                    const prevMonths = helpers.getPrevYearsMonths(m, state.selectedYear);
                    const totalSaldo = helpers.getMemberTotalSaldo(m);
                    const pct = Math.round((paidThisYear / 12) * 100);
                    return `
                    <tr data-action="open-drawer" data-member-id="${escapeHtml(m.id)}" class="cursor-pointer transition-colors hover:bg-emerald-50/30">
                      <td class="px-5 py-4">
                        <div class="flex items-center gap-3">
                          ${window.Components.avatar(m.nama, idx)}
                          <div>
                            <p class="font-semibold text-slate-900">${escapeHtml(m.nama)}</p>
                            <p class="text-xs text-slate-400">${escapeHtml(m.id)} • ${m.status === 'Aktif' ? `Saldo Awal: ${prevMonths} bln` : 'Bukan Anggota'}</p>
                          </div>
                        </div>
                      </td>
                      <td class="px-5 py-4">${window.Components.unitBadge(m.unit)}</td>
                      <td class="px-5 py-4">
                        <div class="mx-auto flex w-36 flex-col items-center gap-1">
                          <span class="text-xs font-bold text-slate-700">${paidThisYear}/12 Bulan</span>
                          ${window.Components.progressBar(pct, 'h-1.5')}
                        </div>
                      </td>
                      <td class="px-5 py-4 text-right font-extrabold text-emerald-700">${formatRupiah(totalSaldo)}</td>
                      <td class="px-5 py-4 text-right">
                        <i data-lucide="chevron-right" class="ml-auto h-5 w-5 text-slate-300"></i>
                      </td>
                    </tr>
                  `;
                  })
                  .join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
  },

  pinjaman() {
    const { state, helpers } = window.Store;
    const { MONTH_FULL, YEARS } = window.APP_CONFIG;
    const { formatRupiah, formatDate, escapeHtml } = window.Utils;
    const filteredMembers = helpers.getFilteredMembers();
    const kpi = helpers.getKpiStats();

    const tabs = [
      { id: 'pinjaman', label: '1. Pinjaman Aktif & Histori', count: state.loans.filter(l => l.status === 'Aktif').length },
      { id: 'buat_rekapan', label: '2. Buat Rekapan Bulanan', count: state.selectedForRecap.length },
      { id: 'daftar_rekapan', label: '3. Daftar Rekapan & Posting', count: state.savedRecaps.length },
    ];

    let subContent = '';

    if (state.rekapSubTab === 'pinjaman') {
      const pendingLoans = state.loans.filter(l => l.status === 'Menunggu Persetujuan');
      const listToShow =
        state.loanFilterMode === 'aktif'
          ? filteredMembers.filter(m => helpers.getMemberActiveLoans(m.id).length > 0)
          : filteredMembers;

      subContent = `
        <div class="space-y-4">
          ${
            pendingLoans.length > 0
              ? `
            <div class="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 shadow-sm">
              <div class="mb-3 flex items-center justify-between">
                <div>
                  <h3 class="text-sm font-bold text-amber-900">Pengajuan Pinjaman Mandiri (Menunggu Persetujuan)</h3>
                  <p class="text-xs text-amber-700">Setujui pengajuan sebelum dicairkan ke Buku Kas dan masuk ke daftar piutang aktif.</p>
                </div>
                <span class="rounded-full bg-amber-200/80 px-2.5 py-0.5 text-xs font-bold text-amber-900">${pendingLoans.length} Pengajuan</span>
              </div>
              <div class="grid grid-cols-1 gap-3 md:grid-cols-2">
                ${pendingLoans
                  .map(
                    pending => `
                  <div class="flex flex-col justify-between rounded-xl bg-white p-4 ring-1 ring-amber-200/80">
                    <div>
                      <div class="flex items-start justify-between gap-2">
                        <div>
                          <p class="font-mono text-[11px] font-bold text-slate-400">${escapeHtml(pending.id)} • ${formatDate(pending.tglPengajuan)}</p>
                          <p class="text-sm font-bold text-slate-900">${escapeHtml(pending.nama)}</p>
                          <p class="text-xs text-slate-500">${escapeHtml(pending.keperluan)}</p>
                        </div>
                        <span class="rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-bold text-amber-800">Menunggu</span>
                      </div>
                      <div class="mt-3 flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-xs">
                        <span class="text-slate-500">Plafon ${formatRupiah(pending.plafon)} (${pending.tenor} bln)</span>
                        <span class="font-bold text-slate-900">${formatRupiah(pending.angsuranPerBulan)}/bln</span>
                      </div>
                    </div>
                    <div class="mt-3 flex flex-wrap gap-2">
                      <button type="button" data-action="approve-loan" data-loan-id="${escapeHtml(pending.id)}" data-metode="Bank" class="flex-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700">Setujui & Cairkan (Bank)</button>
                      <button type="button" data-action="approve-loan" data-loan-id="${escapeHtml(pending.id)}" data-metode="Cash" class="rounded-lg bg-teal-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal-700">Tunai</button>
                      <button type="button" data-action="reject-loan" data-loan-id="${escapeHtml(pending.id)}" class="rounded-lg bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-600 ring-1 ring-rose-200 hover:bg-rose-100">Tolak</button>
                    </div>
                  </div>
                `
                  )
                  .join('')}
              </div>
            </div>
          `
              : ''
          }

          <div class="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div class="inline-flex rounded-full bg-white p-1 ring-1 ring-slate-200 self-start">
              <button type="button" data-action="set-loan-filter" data-mode="aktif" class="rounded-full px-3.5 py-1 text-xs font-semibold transition-all ${
                state.loanFilterMode === 'aktif' ? 'bg-emerald-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }">Peminjam Aktif</button>
              <button type="button" data-action="set-loan-filter" data-mode="semua" class="rounded-full px-3.5 py-1 text-xs font-semibold transition-all ${
                state.loanFilterMode === 'semua' ? 'bg-emerald-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }">Semua Anggota</button>
            </div>
            <div class="relative w-full sm:w-72">
              <i data-lucide="search" class="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"></i>
              <input type="text" id="search-input" placeholder="Cari nama atau ID anggota..." value="${escapeHtml(state.searchQuery)}" class="w-full rounded-full bg-white py-2 pl-9 pr-4 text-xs font-medium text-slate-700 ring-1 ring-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500" />
            </div>
          </div>

          ${window.Components.unitFilterPills()}

          <div class="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200/70">
            <div class="overflow-x-auto">
              <table class="w-full text-left text-sm">
                <thead class="border-b border-slate-100 bg-slate-50/70 text-xs font-semibold text-slate-500">
                  <tr>
                    <th class="px-5 py-4">Anggota</th>
                    <th class="px-5 py-4">Pinjaman Aktif & Progres Cicilan</th>
                    <th class="px-5 py-4 text-right">Cicilan / Bln</th>
                    <th class="px-5 py-4 text-right">Total Sisa Piutang</th>
                    <th class="w-12 px-5 py-4"></th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100">
                  ${
                    listToShow.length === 0
                      ? '<tr><td colspan="5" class="px-5 py-10 text-center text-xs text-slate-400">Tidak ada data anggota yang cocok dengan pencarian/filter.</td></tr>'
                      : listToShow
                          .map((m, idx) => {
                            const activeLoans = helpers.getMemberActiveLoans(m.id);
                            const lunasCount = state.loans.filter(l => l.memberId === m.id && l.status === 'LUNAS').length;
                            const totalCicilan = activeLoans.reduce((s, l) => s + l.angsuranPerBulan, 0);
                            const totalSisa = helpers.getMemberTotalSisaPiutang(m.id);
                            return `
                          <tr data-action="open-loan-history" data-member-id="${escapeHtml(m.id)}" class="cursor-pointer transition-colors hover:bg-emerald-50/30">
                            <td class="px-5 py-4 align-top">
                              <div class="flex items-center gap-3">
                                ${window.Components.avatar(m.nama, idx)}
                                <div>
                                  <p class="font-semibold text-slate-900">${escapeHtml(m.nama)}</p>
                                  <div class="mt-0.5 flex flex-wrap items-center gap-1.5">
                                    ${window.Components.unitBadge(m.unit)}
                                    <span class="text-[11px] text-slate-400">${activeLoans.length} Aktif • ${lunasCount} Lunas</span>
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td class="min-w-[260px] px-5 py-4 align-top">
                              ${
                                activeLoans.length === 0
                                  ? '<span class="text-xs text-slate-400">Tidak ada pinjaman aktif</span>'
                                  : `<div class="space-y-2.5">${activeLoans
                                      .map(l => {
                                        const pct = Math.round((l.cicilanKe / l.tenor) * 100);
                                        return `
                                        <div class="rounded-xl bg-slate-50 px-3 py-2 ring-1 ring-slate-200/60">
                                          <div class="flex items-center justify-between gap-2 text-xs">
                                            <span class="truncate font-semibold text-slate-800">${escapeHtml(l.keperluan)}</span>
                                            <span class="shrink-0 font-bold text-slate-600">${l.cicilanKe}/${l.tenor} bln</span>
                                          </div>
                                          <div class="mt-1.5 flex items-center gap-2">
                                            <div class="flex-1">${window.Components.progressBar(pct, 'h-1.5')}</div>
                                            <span class="text-[10px] font-bold text-emerald-600">${pct}%</span>
                                          </div>
                                        </div>
                                      `;
                                      })
                                      .join('')}</div>`
                              }
                            </td>
                            <td class="whitespace-nowrap px-5 py-4 text-right align-top font-semibold text-slate-800">${totalCicilan > 0 ? formatRupiah(totalCicilan) : '-'}</td>
                            <td class="whitespace-nowrap px-5 py-4 text-right align-top font-extrabold text-rose-600">${totalSisa > 0 ? formatRupiah(totalSisa) : '-'}</td>
                            <td class="px-5 py-4 text-right align-middle"><i data-lucide="chevron-right" class="ml-auto h-5 w-5 text-slate-300"></i></td>
                          </tr>
                        `;
                          })
                          .join('')
                  }
                </tbody>
              </table>
            </div>
          </div>
        </div>
      `;
    } else if (state.rekapSubTab === 'buat_rekapan') {
      const allSelected =
        filteredMembers.length > 0 &&
        filteredMembers.every(m => state.selectedForRecap.includes(m.id));

      subContent = `
        <div class="space-y-5">
          <div class="flex flex-col justify-between gap-4 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200/70 lg:flex-row lg:items-center">
            <div class="flex flex-wrap items-center gap-3">
              <select id="select-month-recap" class="rounded-xl bg-slate-50 px-3.5 py-2.5 text-sm font-bold text-slate-800 ring-1 ring-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500">
                ${MONTH_FULL.map((m, i) => `<option value="${i}" ${state.selectedMonth === i ? 'selected' : ''}>${m}</option>`).join('')}
              </select>
              <select id="select-year-recap" class="rounded-xl bg-slate-50 px-3.5 py-2.5 text-sm font-bold text-slate-800 ring-1 ring-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500">
                ${YEARS.map(y => `<option value="${y}" ${state.selectedYear === y ? 'selected' : ''}>${y}</option>`).join('')}
              </select>
              <button type="button" data-action="toggle-select-all-recap" class="rounded-xl bg-slate-100 px-3.5 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-200">
                ${allSelected ? 'Batal Pilih Semua' : 'Pilih Semua'}
              </button>
            </div>
            <div class="flex flex-wrap items-center gap-2.5">
              <button type="button" data-action="download-current-csv" class="inline-flex items-center justify-center gap-1.5 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50">
                <i data-lucide="download" class="h-4 w-4 text-emerald-600"></i>
                Download Excel (.csv)
              </button>
              <button type="button" data-action="create-recap" class="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700">
                <i data-lucide="send" class="h-4 w-4"></i>
                Simpan Rekapan (${state.selectedForRecap.length})
              </button>
            </div>
          </div>

          <div class="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div class="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200/70">
              <p class="text-xs font-medium text-slate-500">Hak Koperasi (Tercentang)</p>
              <p id="recap-kpi-hak" class="mt-1 text-xl font-extrabold text-emerald-700">${formatRupiah(kpi.totalHakKoperasi)}</p>
            </div>
            <div class="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200/70">
              <p class="text-xs font-medium text-slate-500">Titipan Kantin (Jajan)</p>
              <p id="recap-kpi-kantin" class="mt-1 text-xl font-extrabold text-amber-600">${formatRupiah(kpi.totalTitipanKantin)}</p>
            </div>
            <div class="rounded-2xl bg-slate-900 p-4 text-white shadow-sm">
              <p class="text-xs font-medium text-slate-300">Grand Total Rekapan</p>
              <p id="recap-kpi-total" class="mt-1 text-xl font-extrabold text-emerald-400">${formatRupiah(kpi.totalPotongBulanIni)}</p>
            </div>
          </div>

          <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            ${window.Components.unitFilterPills()}
            <div class="relative w-full sm:w-64">
              <i data-lucide="search" class="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"></i>
              <input type="text" id="search-input" placeholder="Cari nama anggota..." value="${escapeHtml(state.searchQuery)}" class="w-full rounded-full bg-white py-2 pl-9 pr-4 text-xs font-medium text-slate-700 ring-1 ring-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500" />
            </div>
          </div>

          <div class="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200/70">
            <div class="overflow-x-auto">
              <table class="w-full text-left text-sm">
                <thead class="border-b border-slate-100 bg-slate-50/70 text-xs font-semibold text-slate-500">
                  <tr>
                    <th class="w-10 px-4 py-4"></th>
                    <th class="px-4 py-4">Anggota & Pilihan Cicilan Aktif</th>
                    <th class="px-4 py-4 text-right">Wajib</th>
                    <th class="px-4 py-4 text-right">Cicilan Dipilih</th>
                    <th class="px-4 py-4 text-right">Tagihan Jajan</th>
                    <th class="px-4 py-4 text-right">Cicilan Dadakan</th>
                    <th class="px-4 py-4 text-right">Total Tagihan</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100">
                  ${filteredMembers
                    .map((m, idx) => {
                      const activeLoans = helpers.getMemberActiveLoans(m.id);
                      const isChecked = state.selectedForRecap.includes(m.id);
                      const alreadyPaid = Boolean(helpers.getYearChecklist(m, state.selectedYear)[state.selectedMonth]);
                      const wajib = m.status === 'Aktif' && !alreadyPaid ? m.nominalWajib : 0;
                      const selectedLoansSum = activeLoans
                        .filter(l => state.selectedLoanIdsForRecap.includes(l.id))
                        .reduce((s, l) => {
                          const isLast = l.cicilanKe + 1 >= l.tenor;
                          return s + (isLast ? l.sisaPiutang : Math.min(l.angsuranPerBulan, l.sisaPiutang));
                        }, 0);
                      const { dadakan, jajan, admin } = m.tagihanBulanIni;
                      const totalTagihan = wajib + selectedLoansSum + dadakan + jajan + admin;

                      return `
                      <tr class="${isChecked ? 'bg-emerald-50/20' : 'opacity-60 hover:opacity-100'}">
                        <td class="px-4 py-4 align-top">
                          <input type="checkbox" data-action="toggle-recap-member" data-member-id="${escapeHtml(m.id)}" ${isChecked ? 'checked' : ''} class="mt-1 h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500" />
                        </td>
                        <td class="px-4 py-4">
                          <div class="flex items-start gap-3">
                            ${window.Components.avatar(m.nama, idx, 'h-9 w-9 text-xs')}
                            <div class="min-w-[210px]">
                              <p class="font-semibold text-slate-900">${escapeHtml(m.nama)}</p>
                              <div class="flex items-center gap-1.5 text-xs text-slate-400">
                                <span>${escapeHtml(m.unit)} • Admin: ${formatRupiah(admin)}</span>
                                <button type="button" data-action="open-tagihan-modal" data-member-id="${escapeHtml(m.id)}" class="inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700 hover:bg-emerald-50">
                                  <i data-lucide="edit-3" class="h-3 w-3"></i> Ubah
                                </button>
                              </div>
                              ${
                                activeLoans.length > 0
                                  ? `<div class="mt-2 space-y-1.5">${activeLoans
                                      .map(l => {
                                        const loanChecked = state.selectedLoanIdsForRecap.includes(l.id);
                                        return `
                                        <label class="flex cursor-pointer items-center gap-2 rounded-lg bg-slate-50 px-2.5 py-1.5 text-[11px] ring-1 ring-slate-200/70 hover:bg-emerald-50">
                                          <input type="checkbox" data-action="toggle-recap-loan" data-member-id="${escapeHtml(m.id)}" data-loan-id="${escapeHtml(l.id)}" ${loanChecked ? 'checked' : ''} class="h-3.5 w-3.5 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500" />
                                          <span class="flex-1 truncate font-medium text-slate-700">${escapeHtml(l.keperluan)} (${l.cicilanKe}/${l.tenor})</span>
                                          <span class="shrink-0 font-bold text-slate-900">${formatRupiah(l.angsuranPerBulan)}</span>
                                        </label>
                                      `;
                                      })
                                      .join('')}</div>`
                                  : ''
                              }
                            </div>
                          </div>
                        </td>
                        <td class="px-4 py-4 text-right align-top font-medium text-slate-700">
                          ${
                            alreadyPaid && m.status === 'Aktif'
                              ? '<span class="inline-flex rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">Lunas</span>'
                              : formatRupiah(wajib)
                          }
                        </td>
                        <td class="px-4 py-4 text-right align-top font-semibold text-slate-900">${formatRupiah(selectedLoansSum)}</td>
                        <td class="px-4 py-4 text-right align-top">
                          <input type="number" value="${jajan}" data-inline-tagihan data-member-id="${escapeHtml(m.id)}" data-field="jajan" data-wajib="${wajib}" data-cicilan="${selectedLoansSum}" data-admin="${admin}" class="w-28 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-right text-xs font-semibold text-slate-800 focus:border-emerald-500 focus:outline-none" />
                        </td>
                        <td class="px-4 py-4 text-right align-top">
                          <input type="number" value="${dadakan}" data-inline-tagihan data-member-id="${escapeHtml(m.id)}" data-field="dadakan" data-wajib="${wajib}" data-cicilan="${selectedLoansSum}" data-admin="${admin}" class="w-28 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-right text-xs font-semibold text-slate-800 focus:border-emerald-500 focus:outline-none" />
                        </td>
                        <td id="recap-row-total-${escapeHtml(m.id)}" class="px-4 py-4 text-right align-top font-bold text-emerald-700">${formatRupiah(totalTagihan)}</td>
                      </tr>
                    `;
                    })
                    .join('')}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      `;
    } else {
      subContent = `
        <div class="space-y-4">
          ${
            state.savedRecaps.length === 0
              ? `
            <div class="flex flex-col items-center justify-center rounded-2xl bg-white p-12 text-center shadow-sm ring-1 ring-slate-200/70">
              <i data-lucide="file-text" class="h-10 w-10 text-slate-300"></i>
              <p class="mt-3 text-sm font-bold text-slate-700">Belum ada batch rekapan</p>
              <p class="mt-1 text-xs text-slate-400">Buat rekapan terlebih dahulu pada Tab 2 — Buat Rekapan Bulanan.</p>
              <button type="button" data-action="set-rekap-tab" data-tab="buat_rekapan" class="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700">
                Buat Rekapan Sekarang
              </button>
            </div>
          `
              : `
            <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
              ${state.savedRecaps
                .map(recap => {
                  const isPosted = recap.status === 'Terposting';
                  return `
                  <div class="flex flex-col justify-between rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200/70">
                    <div>
                      <div class="flex items-start justify-between gap-3">
                        <div>
                          <p class="font-mono text-xs font-bold text-slate-400">${escapeHtml(recap.id)} • Dibuat ${formatDate(recap.createdAt)}</p>
                          <h3 class="mt-0.5 text-base font-bold text-slate-900">${escapeHtml(recap.label)}</h3>
                        </div>
                        <span class="shrink-0 rounded-full px-3 py-1 text-[11px] font-bold ${
                          isPosted ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-800'
                        }">${isPosted ? 'Terposting' : 'Menunggu Transfer'}</span>
                      </div>
                      <div class="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-slate-50 p-3 text-xs">
                        <div><p class="text-slate-400">Anggota</p><p class="font-bold text-slate-900">${recap.memberIds.length} Orang</p></div>
                        <div><p class="text-slate-400">Hak Koperasi</p><p class="font-bold text-emerald-700">${formatRupiah(recap.totalHak)}</p></div>
                        <div><p class="text-slate-400">Titipan Kantin</p><p class="font-bold text-amber-600">${formatRupiah(recap.totalKantin)}</p></div>
                      </div>
                      <div class="mt-3 flex items-center justify-between text-sm">
                        <span class="font-medium text-slate-500">Grand Total Batch</span>
                        <span class="font-extrabold text-slate-900">${formatRupiah(recap.grandTotal)}</span>
                      </div>
                    </div>
                    <div class="mt-5 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4">
                      <button type="button" data-action="download-saved-csv" data-recap-id="${escapeHtml(recap.id)}" class="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-white px-3 py-2 text-xs font-semibold text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50">
                        <i data-lucide="download" class="h-3.5 w-3.5 text-emerald-600"></i>
                        Download Excel
                      </button>
                      ${
                        isPosted
                          ? `<div class="flex-1 rounded-xl bg-emerald-50 px-3 py-2 text-center text-xs font-semibold text-emerald-700">Diposting ${formatDate(recap.postedAt)}</div>`
                          : `<button type="button" data-action="open-post-recap" data-recap-id="${escapeHtml(recap.id)}" class="inline-flex flex-[1.5] items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-700"><i data-lucide="check-circle-2" class="h-3.5 w-3.5"></i>Konfirmasi & Posting</button>`
                      }
                    </div>
                  </div>
                `;
                })
                .join('')}
            </div>
          `
          }
        </div>
      `;
    }

    return `
      <div class="space-y-6">
        <div class="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 class="text-2xl font-bold tracking-tight text-slate-900">Pinjaman & Tagihan</h2>
            <p class="text-sm text-slate-500">Kelola pinjaman aktif, buat rekapan bulanan, dan posting penerimaan ke Buku Kas.</p>
          </div>
          <button type="button" data-action="open-loan-modal" class="inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-slate-800">
            <i data-lucide="plus" class="h-4 w-4"></i>
            Tambah Pinjaman Baru
          </button>
        </div>

        <div class="flex flex-wrap gap-2 rounded-2xl bg-white p-1.5 shadow-sm ring-1 ring-slate-200/70">
          ${tabs
            .map(tab => {
              const active = state.rekapSubTab === tab.id;
              return `
              <button type="button" data-action="set-rekap-tab" data-tab="${tab.id}" class="flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition-all sm:text-sm ${
                active
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }">
                <span>${tab.label}</span>
                <span class="rounded-full px-2 py-0.5 text-[11px] font-bold ${
                  active ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
                }">${tab.count}</span>
              </button>
            `;
            })
            .join('')}
        </div>

        ${subContent}
      </div>
    `;
  },

  bukuKas() {
    const { state, helpers } = window.Store;
    const { MONTH_FULL, TRX_TYPES, YEARS } = window.APP_CONFIG;
    const { formatDate, formatRupiah, escapeHtml } = window.Utils;
    const kasSummary = helpers.getKasSummary();
    const kpi = helpers.getKpiStats();

    return `
      <div class="space-y-5">
        <div class="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 class="text-2xl font-bold tracking-tight text-slate-900">Buku Kas Umum</h2>
            <p class="text-sm text-slate-500">Standar pembukuan arus kas masuk (Debit), keluar (Kredit), dan saldo berjalan per akun.</p>
          </div>
          <button type="button" data-action="open-kas-modal" class="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700">
            <i data-lucide="plus" class="h-4 w-4"></i>
            Catat Kas Manual
          </button>
        </div>

        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div class="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200/70">
            <p class="text-xs font-medium text-slate-500">Saldo Awal Periode</p>
            <p class="mt-1.5 text-xl font-extrabold text-slate-900">${formatRupiah(kasSummary.saldoAwalPeriode)}</p>
            <p class="mt-1 text-[11px] text-slate-400">${state.selectedKasAccount === 'Semua' ? 'Gabungan Bank & Tunai' : `Akun ${state.selectedKasAccount}`}</p>
          </div>
          <div class="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200/70">
            <p class="text-xs font-medium text-slate-500">Total Masuk (Debit)</p>
            <p class="mt-1.5 text-xl font-extrabold text-emerald-600">${formatRupiah(kasSummary.totalDebit)}</p>
            <p class="mt-1 text-[11px] text-slate-400">Arus kas masuk periode ini</p>
          </div>
          <div class="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200/70">
            <p class="text-xs font-medium text-slate-500">Total Keluar (Kredit)</p>
            <p class="mt-1.5 text-xl font-extrabold text-rose-600">${formatRupiah(kasSummary.totalKredit)}</p>
            <p class="mt-1 text-[11px] text-slate-400">Arus kas keluar periode ini</p>
          </div>
          <div class="rounded-2xl bg-slate-900 p-5 text-white shadow-sm">
            <p class="text-xs font-medium text-slate-300">Saldo Akhir Periode</p>
            <p class="mt-1.5 text-xl font-extrabold text-emerald-400">${formatRupiah(kasSummary.saldoAkhirPeriode)}</p>
            <div class="mt-2 flex items-center justify-between border-t border-slate-800 pt-2 text-[10px] text-slate-300">
              <span class="inline-flex items-center gap-1"><i data-lucide="landmark" class="h-3 w-3 text-sky-400"></i> Bank: ${formatRupiah(kasSummary.saldoBank)}</span>
              <span class="inline-flex items-center gap-1"><i data-lucide="banknote" class="h-3 w-3 text-emerald-400"></i> Tunai: ${formatRupiah(kasSummary.saldoCash)}</span>
            </div>
            ${kpi.saldoTitipanKantin > 0 ? `<p class="mt-1.5 text-[10px] text-amber-300">Titipan kantin belum disetor: ${formatRupiah(kpi.saldoTitipanKantin)}</p>` : ''}
          </div>
        </div>

        <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div class="flex flex-wrap items-center gap-2.5">
            <div class="inline-flex rounded-full bg-white p-1 ring-1 ring-slate-200">
              ${['Semua', 'Bank', 'Cash']
                .map(
                  acc => `
                <button type="button" data-action="set-kas-account" data-account="${acc}" class="rounded-full px-3.5 py-1 text-xs font-semibold transition-all ${
                  state.selectedKasAccount === acc ? 'bg-slate-900 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }">${acc === 'Semua' ? 'Semua Akun' : acc === 'Cash' ? 'Kas Tunai' : 'Bank'}</button>
              `
                )
                .join('')}
            </div>
            <select id="select-kas-month" class="rounded-xl bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 ring-1 ring-slate-200 focus:outline-none">
              <option value="Semua" ${state.selectedKasMonth === 'Semua' ? 'selected' : ''}>Semua Bulan</option>
              ${MONTH_FULL.map((m, i) => `<option value="${i}" ${String(state.selectedKasMonth) === String(i) ? 'selected' : ''}>${m}</option>`).join('')}
            </select>
            <select id="select-kas-year" class="rounded-xl bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 ring-1 ring-slate-200 focus:outline-none">
              <option value="Semua" ${state.selectedKasYear === 'Semua' ? 'selected' : ''}>Semua Tahun</option>
              ${YEARS.map(y => `<option value="${y}" ${String(state.selectedKasYear) === String(y) ? 'selected' : ''}>${y}</option>`).join('')}
            </select>
            <select id="select-trx-type" class="rounded-xl bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 ring-1 ring-slate-200 focus:outline-none">
              <option value="Semua" ${state.selectedTrxType === 'Semua' ? 'selected' : ''}>Semua Kategori</option>
              ${TRX_TYPES.map(t => `<option value="${escapeHtml(t)}" ${state.selectedTrxType === t ? 'selected' : ''}>${escapeHtml(t)}</option>`).join('')}
            </select>
          </div>
          <div class="relative w-full sm:w-64">
            <i data-lucide="search" class="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"></i>
            <input type="text" id="search-input" placeholder="Cari no. bukti / keterangan..." value="${escapeHtml(state.searchQuery)}" class="w-full rounded-full bg-white py-2 pl-9 pr-4 text-xs font-medium text-slate-700 ring-1 ring-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500" />
          </div>
        </div>

        <div class="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200/70">
          <div class="overflow-x-auto">
            <table class="w-full text-left text-sm">
              <thead class="border-b border-slate-100 bg-slate-50/70 text-xs font-semibold text-slate-500">
                <tr>
                  <th class="px-4 py-4">Tanggal</th>
                  <th class="px-4 py-4">No. Bukti</th>
                  <th class="px-4 py-4">Uraian / Keterangan</th>
                  <th class="px-4 py-4">Akun</th>
                  <th class="px-4 py-4 text-right">Masuk (Debit)</th>
                  <th class="px-4 py-4 text-right">Keluar (Kredit)</th>
                  <th class="px-4 py-4 text-right">Saldo</th>
                  <th class="px-4 py-4 text-right">Bukti</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                <tr class="bg-slate-50/50 text-xs font-semibold text-slate-600">
                  <td class="px-4 py-3" colspan="4">Saldo Awal Periode</td>
                  <td class="px-4 py-3 text-right">-</td>
                  <td class="px-4 py-3 text-right">-</td>
                  <td class="whitespace-nowrap px-4 py-3 text-right font-bold text-slate-900">${formatRupiah(kasSummary.saldoAwalPeriode)}</td>
                  <td class="px-4 py-3"></td>
                </tr>
                ${
                  kasSummary.rowsWithBalance.length === 0
                    ? '<tr><td colspan="8" class="px-4 py-10 text-center text-xs text-slate-400">Tidak ada transaksi kas pada filter periode/akun ini.</td></tr>'
                    : kasSummary.rowsWithBalance
                        .map(
                          trx => `
                      <tr class="hover:bg-slate-50/60">
                        <td class="whitespace-nowrap px-4 py-4 text-xs text-slate-500">${formatDate(trx.tanggal)}</td>
                        <td class="whitespace-nowrap px-4 py-4 font-mono text-xs font-bold text-slate-500">${escapeHtml(trx.id)}</td>
                        <td class="px-4 py-4">
                          <p class="font-semibold text-slate-900">${escapeHtml(trx.keterangan)}</p>
                          <div class="mt-1 flex flex-wrap items-center gap-1.5">
                            <span class="text-[11px] text-slate-400">${escapeHtml(trx.jenis)}</span>
                            <span class="inline-flex rounded-md px-2 py-0.5 text-[10px] font-semibold ${
                              trx.sumber === 'Otomatis dari Pinjaman'
                                ? 'bg-amber-50 text-amber-700'
                                : trx.sumber === 'Otomatis dari Posting Gaji'
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'bg-sky-50 text-sky-700'
                            }">${escapeHtml(trx.sumber || 'Input Manual')}</span>
                          </div>
                        </td>
                        <td class="whitespace-nowrap px-4 py-4">
                          <span class="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                            trx.metode === 'Bank' ? 'bg-sky-50 text-sky-700' : 'bg-emerald-50 text-emerald-700'
                          }">${trx.metode === 'Bank' ? 'Bank' : 'Tunai'}</span>
                        </td>
                        <td class="whitespace-nowrap px-4 py-4 text-right font-semibold text-emerald-600">${trx.tipe === 'Masuk' ? formatRupiah(trx.nominal) : '-'}</td>
                        <td class="whitespace-nowrap px-4 py-4 text-right font-semibold text-rose-600">${trx.tipe === 'Keluar' ? formatRupiah(trx.nominal) : '-'}</td>
                        <td class="whitespace-nowrap px-4 py-4 text-right font-bold text-slate-900">${formatRupiah(trx.saldoBerjalan)}</td>
                        <td class="px-4 py-4 text-right">
                          <div class="inline-flex items-center justify-end gap-1.5">
                            <button type="button" data-action="open-receipt" data-trx-id="${escapeHtml(trx.id)}" title="Lihat / Cetak Bukti" class="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-200">
                              <i data-lucide="printer" class="h-3.5 w-3.5"></i>
                            </button>
                            ${
                              trx.sumber === 'Input Manual'
                                ? `<button type="button" data-action="delete-manual-kas" data-trx-id="${escapeHtml(trx.id)}" title="Hapus Transaksi Manual" class="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-100"><i data-lucide="trash-2" class="h-3.5 w-3.5"></i></button>`
                                : ''
                            }
                          </div>
                        </td>
                      </tr>
                    `
                        )
                        .join('')
                }
              </tbody>
              <tfoot class="border-t-2 border-slate-200 bg-slate-50 text-xs font-extrabold text-slate-900">
                <tr>
                  <td class="px-4 py-4" colspan="4">TOTAL MUTASI & SALDO AKHIR PERIODE</td>
                  <td class="whitespace-nowrap px-4 py-4 text-right text-emerald-700">${formatRupiah(kasSummary.totalDebit)}</td>
                  <td class="whitespace-nowrap px-4 py-4 text-right text-rose-700">${formatRupiah(kasSummary.totalKredit)}</td>
                  <td class="whitespace-nowrap px-4 py-4 text-right text-slate-900">${formatRupiah(kasSummary.saldoAkhirPeriode)}</td>
                  <td class="px-4 py-4"></td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      </div>
    `;
  },

  portalAnggota() {
    const { state, helpers } = window.Store;
    const { MONTH_FULL } = window.APP_CONFIG;
    const { formatDate, formatRupiah, getInitials, escapeHtml } = window.Utils;

    const activeMember = helpers.getActivePortalMember();
    const activeLoans = helpers.getActivePortalLoans();
    const est = helpers.getPortalEstimasi();

    let tabContent = '';
    if (state.memberTab === 'beranda') {
      tabContent = `
        <div class="rounded-3xl bg-gradient-to-br from-emerald-500 via-emerald-600 to-teal-700 p-6 text-white shadow-xl shadow-emerald-600/20">
          <div class="flex items-center justify-between">
            <span class="text-xs font-medium text-emerald-100">Total Simpanan Wajib</span>
            <span class="rounded-full bg-white/20 px-3 py-1 text-[11px] font-semibold backdrop-blur-sm">
              ${helpers.getMemberTotalMonthsAllYears(activeMember)} Bulan Terbayar
            </span>
          </div>
          <p class="mt-4 text-3xl font-extrabold tracking-tight">${formatRupiah(helpers.getMemberTotalSaldo(activeMember))}</p>
          <p class="mt-2 text-xs text-emerald-100/90">${escapeHtml(activeMember.unit)} • ID ${escapeHtml(activeMember.id)}</p>
        </div>

        <button type="button" data-action="open-struk-portal" class="w-full rounded-3xl bg-white p-5 text-left shadow-sm ring-1 ring-slate-200/70 transition-all hover:ring-emerald-300">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-xs font-medium text-slate-500">Estimasi Potong Gaji • ${MONTH_FULL[state.selectedMonth]}</p>
              <p class="mt-1 text-2xl font-extrabold text-slate-900">${formatRupiah(est.total)}</p>
            </div>
            <div class="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
              <i data-lucide="file-text" class="h-5 w-5"></i>
            </div>
          </div>
          <div class="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs font-semibold text-emerald-600">
            <span>Lihat rincian struk digital</span>
            <i data-lucide="chevron-right" class="h-4 w-4"></i>
          </div>
        </button>

        <button type="button" data-action="open-portal-loan" class="flex w-full items-center justify-center gap-2 rounded-2xl bg-slate-900 py-3.5 text-sm font-semibold text-white shadow-md hover:bg-slate-800">
          <i data-lucide="plus" class="h-4 w-4"></i>
          Ajukan Pinjaman Mandiri
        </button>
      `;
    } else if (state.memberTab === 'simpanan') {
      tabContent = `
        <div class="space-y-3">
          <h3 class="text-sm font-bold text-slate-900">Riwayat Simpanan Wajib</h3>
          ${
            activeMember.riwayatWajib.length === 0
              ? '<div class="rounded-2xl bg-white p-8 text-center text-xs text-slate-400 ring-1 ring-slate-200/60">Belum ada riwayat setoran.</div>'
              : activeMember.riwayatWajib
                  .map(
                    h => `
                <div class="flex items-center justify-between rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200/60">
                  <div>
                    <p class="text-sm font-bold text-slate-900">${escapeHtml(h.bulan)}</p>
                    <p class="text-xs text-slate-400">${formatDate(h.tanggal)}</p>
                  </div>
                  <span class="text-sm font-bold text-emerald-600">+${formatRupiah(h.nominal)}</span>
                </div>
              `
                  )
                  .join('')
          }
        </div>
      `;
    } else if (state.memberTab === 'cicilan') {
      tabContent = `
        <div class="space-y-3">
          <div class="flex items-center justify-between">
            <h3 class="text-sm font-bold text-slate-900">Semua Pinjaman Aktif (${activeLoans.filter(l => l.status === 'Aktif').length})</h3>
            <button type="button" data-action="open-portal-loan" class="rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-semibold text-white">+ Ajukan</button>
          </div>
          ${
            activeLoans.length === 0
              ? '<div class="rounded-2xl bg-white p-8 text-center text-xs text-slate-400 ring-1 ring-slate-200/60">Tidak ada pinjaman aktif.</div>'
              : activeLoans
                  .map(loan => {
                    const pct = Math.round((loan.cicilanKe / loan.tenor) * 100);
                    return `
                  <div class="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200/60">
                    <div class="flex items-center justify-between gap-2">
                      <h4 class="text-sm font-bold text-slate-900">${escapeHtml(loan.keperluan)}</h4>
                      <span class="shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        loan.status === 'Menunggu Persetujuan'
                          ? 'bg-amber-50 text-amber-700'
                          : loan.status === 'Ditolak'
                          ? 'bg-rose-50 text-rose-700'
                          : loan.status === 'LUNAS'
                          ? 'bg-sky-50 text-sky-700'
                          : 'bg-emerald-50 text-emerald-700'
                      }">${escapeHtml(loan.status)}</span>
                    </div>
                    <p class="mt-2 text-lg font-extrabold text-rose-600">${formatRupiah(loan.sisaPiutang)}</p>
                    <p class="text-xs text-slate-400">Sisa piutang • Angsuran ${formatRupiah(loan.angsuranPerBulan)}/bln</p>
                    <div class="mt-4">
                      <div class="mb-1 flex justify-between text-xs font-medium text-slate-600">
                        <span>${loan.cicilanKe}/${loan.tenor} bulan</span>
                        <span class="font-bold text-emerald-600">${pct}%</span>
                      </div>
                      ${window.Components.progressBar(pct, 'h-2')}
                    </div>
                  </div>
                `;
                  })
                  .join('')
          }
        </div>
      `;
    } else {
      tabContent = `
        <div class="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200/60">
          <div class="flex items-center gap-4">
            <div class="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-lg font-bold text-emerald-700">
              ${escapeHtml(getInitials(activeMember.nama))}
            </div>
            <div>
              <h3 class="text-base font-bold text-slate-900">${escapeHtml(activeMember.nama)}</h3>
              <p class="text-xs text-slate-500">${escapeHtml(activeMember.unit)} • ${escapeHtml(activeMember.id)}</p>
            </div>
          </div>
          <div class="mt-5 space-y-3 border-t border-slate-100 pt-4 text-xs text-slate-600">
            <div class="flex justify-between"><span>Status Keanggotaan</span><span class="font-bold text-emerald-600">${escapeHtml(activeMember.status)}</span></div>
            <div class="flex justify-between"><span>Simpanan Wajib / Bulan</span><span class="font-bold text-slate-900">${formatRupiah(activeMember.nominalWajib)}</span></div>
            <div class="flex justify-between"><span>Koreksi Bulan Awal</span><span class="font-bold text-slate-900">${activeMember.koreksiBulanAwal || 0} Bulan</span></div>
          </div>
        </div>
      `;
    }

    const memberTabs = [
      { id: 'beranda', label: 'Beranda', icon: 'home' },
      { id: 'simpanan', label: 'Simpanan', icon: 'wallet' },
      { id: 'cicilan', label: 'Cicilan', icon: 'credit-card' },
      { id: 'akun', label: 'Akun', icon: 'user' },
    ];

    return `
      <div class="flex min-h-[calc(100vh-65px)] items-start justify-center bg-[#EEF2F6] p-0 sm:p-8 no-print">
        <div class="relative flex w-full max-w-md flex-col overflow-hidden bg-[#F8FAFC] shadow-2xl sm:min-h-[760px] sm:rounded-[2.5rem] sm:border-[10px] sm:border-slate-900">
          <div class="px-5 pt-6 pb-4">
            <div class="flex items-center justify-between">
              <div>
                <p class="text-xs font-medium text-slate-500">Selamat datang kembali,</p>
                <h2 class="text-lg font-extrabold tracking-tight text-slate-900">${escapeHtml(activeMember.nama)}</h2>
              </div>
              ${
                state.loggedInRole === 'admin'
                  ? `<select id="select-portal-member" class="rounded-full bg-white px-3 py-1.5 text-[11px] font-semibold text-slate-700 shadow-sm ring-1 ring-slate-200 focus:outline-none">
                      ${state.members.map(m => `<option value="${escapeHtml(m.id)}" ${state.selectedMemberId === m.id ? 'selected' : ''}>${escapeHtml(m.nama.split(' ')[0])}</option>`).join('')}
                    </select>`
                  : `<span class="rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-bold text-emerald-700 ring-1 ring-emerald-200/80">${escapeHtml(activeMember.id)}</span>`
              }
            </div>
          </div>

          <div class="flex-1 space-y-4 overflow-y-auto px-5 pb-24">
            ${tabContent}
          </div>

          <nav class="absolute inset-x-0 bottom-0 flex items-center justify-around border-t border-slate-200/80 bg-white/95 py-2.5 backdrop-blur-md">
            ${memberTabs
              .map(tab => {
                const active = state.memberTab === tab.id;
                return `
                <button type="button" data-action="set-member-tab" data-tab="${tab.id}" class="flex flex-col items-center gap-1 px-3 py-1 text-[11px] font-semibold transition-colors ${
                  active ? 'text-emerald-600' : 'text-slate-400 hover:text-slate-600'
                }">
                  <i data-lucide="${tab.icon}" class="h-5 w-5"></i>
                  <span>${tab.label}</span>
                </button>
              `;
              })
              .join('')}
          </nav>
        </div>
      </div>
    `;
  },
};
