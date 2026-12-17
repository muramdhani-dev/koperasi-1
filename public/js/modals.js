/**
 * Renderer untuk seluruh Pop-up Modal & Slide-Over Drawer
 */
window.Modals = {
  render() {
    const root = document.getElementById('modal-root');
    if (!root) return;

    const { state } = window.Store;
    const parts = [];

    if (state.drawerMemberId) parts.push(this.memberDrawer());
    if (state.memberModal.open) parts.push(this.memberModal());
    if (state.tagihanModal.open && state.tagihanModal.member) parts.push(this.tagihanModal());
    if (state.loanModal) parts.push(this.loanModal());
    if (state.rekonModal && state.activeRecapToPost) parts.push(this.rekonModal());
    if (state.loanHistoryMember) parts.push(this.loanHistoryDrawer());
    if (state.kasModal) parts.push(this.kasModal());
    if (state.strukPortalOpen) parts.push(this.strukPortalModal());
    if (state.portalLoanModal) parts.push(this.portalLoanModal());
    if (state.receiptModal.open && state.receiptModal.trx) parts.push(this.receiptModal());

    root.innerHTML = parts.join('');
  },

  memberDrawer() {
    const { state, helpers } = window.Store;
    const { MONTHS } = window.APP_CONFIG;
    const { formatRupiah, formatDate, escapeHtml } = window.Utils;
    const m = helpers.getDrawerMember();
    if (!m) return '';

    const checklist = helpers.getYearChecklist(m, state.selectedYear);
    const totalSaldo = helpers.getMemberTotalSaldo(m);
    const totalMonths = helpers.getMemberTotalMonthsAllYears(m);
    const prevMonths = helpers.getPrevYearsMonths(m, state.selectedYear);

    return `
      <div class="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-[2px] animate-fade-in no-print" data-backdrop="close-drawer">
        <div class="flex h-full w-full max-w-md flex-col bg-white shadow-2xl animate-slide-in-right">
          <div class="flex items-center justify-between border-b border-slate-100 px-6 py-5">
            <div>
              <h3 class="text-lg font-bold text-slate-900">${escapeHtml(m.nama)}</h3>
              <p class="text-xs text-slate-500">${escapeHtml(m.unit)} • ${escapeHtml(m.id)}</p>
            </div>
            <button type="button" data-action="close-drawer" class="rounded-full p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700">
              <i data-lucide="x" class="h-5 w-5"></i>
            </button>
          </div>

          <div class="flex-1 space-y-6 overflow-y-auto p-6">
            <div class="rounded-2xl bg-gradient-to-br from-emerald-600 to-teal-700 p-5 text-white">
              <p class="text-xs font-medium text-emerald-100">Total Saldo Simpanan (Semua Tahun)</p>
              <p class="mt-1 text-2xl font-extrabold">${formatRupiah(totalSaldo)}</p>
              <div class="mt-3 flex items-center justify-between text-xs text-emerald-100">
                <span>${totalMonths} Bulan Terakumulasi</span>
                <button
                  type="button"
                  data-action="open-edit-member"
                  data-member-id="${escapeHtml(m.id)}"
                  class="inline-flex items-center gap-1 rounded-lg bg-white/20 px-2.5 py-1 font-semibold text-white hover:bg-white/30"
                >
                  <i data-lucide="edit-3" class="h-3.5 w-3.5"></i>
                  Edit / Koreksi
                </button>
              </div>
            </div>

            <div>
              <div class="mb-3 flex items-center justify-between">
                <h4 class="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Checklist Simpanan ${state.selectedYear}
                </h4>
                <span class="text-xs font-semibold text-slate-400">Saldo Awal: ${prevMonths} Bln</span>
              </div>
              <div class="grid grid-cols-3 gap-2.5">
                ${MONTHS.map((label, idx) => {
                  const checked = Boolean(checklist[idx]);
                  return `
                    <button
                      type="button"
                      data-action="toggle-checklist"
                      data-member-id="${escapeHtml(m.id)}"
                      data-month-idx="${idx}"
                      class="flex items-center justify-between rounded-xl px-3 py-2.5 text-xs font-bold transition-all ${
                        checked
                          ? 'bg-emerald-600 text-white shadow-sm'
                          : 'bg-slate-50 text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100'
                      }"
                    >
                      <span>${label}</span>
                      ${checked ? '<i data-lucide="check" class="h-3.5 w-3.5 stroke-[3]"></i>' : ''}
                    </button>
                  `;
                }).join('')}
              </div>
            </div>

            <div>
              <h4 class="mb-3 text-xs font-bold uppercase tracking-wider text-slate-500">Log Riwayat Pembayaran</h4>
              <div class="space-y-2.5">
                ${
                  m.riwayatWajib.length === 0
                    ? '<p class="rounded-xl bg-slate-50 p-4 text-center text-xs text-slate-400">Belum ada riwayat setoran.</p>'
                    : m.riwayatWajib
                        .map(
                          log => `
                      <div class="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3 text-xs">
                        <div>
                          <p class="font-bold text-slate-800">${escapeHtml(log.bulan)}</p>
                          <p class="text-slate-400">${formatDate(log.tanggal)} • ${escapeHtml(log.metode)}</p>
                        </div>
                        <span class="font-bold text-emerald-600">${formatRupiah(log.nominal)}</span>
                      </div>
                    `
                        )
                        .join('')
                }
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  },

  memberModal() {
    const { memberModal, memberForm } = window.Store.state;
    const { UNITS } = window.APP_CONFIG;
    const { escapeHtml } = window.Utils;

    return `
      <div class="fixed inset-0 z-[55] flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm animate-fade-in no-print" data-backdrop="close-member-modal">
        <div class="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl animate-scale-in">
          <div class="mb-4 flex items-center justify-between">
            <h3 class="text-lg font-bold text-slate-900">
              ${memberModal.mode === 'add' ? 'Tambah Anggota Baru' : 'Edit / Koreksi Anggota'}
            </h3>
            <button type="button" data-action="close-member-modal" class="text-slate-400 hover:text-slate-600">
              <i data-lucide="x" class="h-5 w-5"></i>
            </button>
          </div>
          <form id="form-member" class="space-y-4">
            <div>
              <label class="mb-1 block text-xs font-semibold text-slate-700">Nama Lengkap</label>
              <input
                type="text"
                name="nama"
                required
                value="${escapeHtml(memberForm.nama)}"
                class="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
              />
            </div>
            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="mb-1 block text-xs font-semibold text-slate-700">Unit Kerja</label>
                <select name="unit" class="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm focus:border-emerald-500 focus:outline-none">
                  ${UNITS.map(u => `<option value="${u}" ${memberForm.unit === u ? 'selected' : ''}>${u}</option>`).join('')}
                </select>
              </div>
              <div>
                <label class="mb-1 block text-xs font-semibold text-slate-700">Status</label>
                <select name="status" id="member-status-select" class="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm focus:border-emerald-500 focus:outline-none">
                  <option value="Aktif" ${memberForm.status === 'Aktif' ? 'selected' : ''}>Aktif</option>
                  <option value="Bukan Anggota" ${memberForm.status === 'Bukan Anggota' ? 'selected' : ''}>Bukan Anggota</option>
                </select>
              </div>
            </div>
            <div class="grid grid-cols-2 gap-3">
              ${
                memberForm.status === 'Aktif'
                  ? `
                <div>
                  <label class="mb-1 block text-xs font-semibold text-slate-700">Tarif Wajib / Bln (Rp)</label>
                  <input
                    type="number"
                    name="nominalWajib"
                    value="${escapeHtml(memberForm.nominalWajib)}"
                    class="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
                  />
                </div>
              `
                  : ''
              }
              <div>
                <label class="mb-1 block text-xs font-semibold text-slate-700">Koreksi Bulan Sebelumnya</label>
                <input
                  type="number"
                  name="koreksiBulanAwal"
                  min="0"
                  value="${escapeHtml(memberForm.koreksiBulanAwal)}"
                  class="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
                />
              </div>
            </div>
            <div class="flex justify-end gap-2 pt-2">
              <button type="button" data-action="close-member-modal" class="rounded-xl px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100">
                Batal
              </button>
              <button type="submit" class="rounded-xl bg-emerald-600 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-700">
                Simpan
              </button>
            </div>
          </form>
        </div>
      </div>
    `;
  },

  tagihanModal() {
    const { tagihanModal, tagihanForm } = window.Store.state;
    const { escapeHtml } = window.Utils;

    return `
      <div class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm animate-fade-in no-print" data-backdrop="close-tagihan-modal">
        <div class="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl animate-scale-in">
          <div class="mb-4 flex items-center justify-between">
            <div>
              <h3 class="text-base font-bold text-slate-900">Tagihan Tambahan</h3>
              <p class="text-xs text-slate-500">${escapeHtml(tagihanModal.member.nama)}</p>
            </div>
            <button type="button" data-action="close-tagihan-modal" class="text-slate-400 hover:text-slate-600">
              <i data-lucide="x" class="h-5 w-5"></i>
            </button>
          </div>
          <form id="form-tagihan" class="space-y-4">
            <div>
              <label class="mb-1 block text-xs font-semibold text-slate-700">Tagihan Jajan Kantin (Rp)</label>
              <input type="number" name="jajan" value="${escapeHtml(tagihanForm.jajan)}" class="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none" />
            </div>
            <div>
              <label class="mb-1 block text-xs font-semibold text-slate-700">Cicilan Dadakan (Rp)</label>
              <input type="number" name="dadakan" value="${escapeHtml(tagihanForm.dadakan)}" class="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none" />
            </div>
            <div>
              <label class="mb-1 block text-xs font-semibold text-slate-700">Biaya Admin (Rp)</label>
              <input type="number" name="admin" value="${escapeHtml(tagihanForm.admin)}" class="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none" />
            </div>
            <div class="flex justify-end gap-2 pt-2">
              <button type="button" data-action="close-tagihan-modal" class="rounded-xl px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100">Batal</button>
              <button type="submit" class="rounded-xl bg-emerald-600 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-700">Simpan</button>
            </div>
          </form>
        </div>
      </div>
    `;
  },

  loanModal() {
    const { members, loanForm } = window.Store.state;
    const { helpers } = window.Store;
    const { formatRupiah, escapeHtml } = window.Utils;

    const plafonNum = Number(loanForm.plafon) || 0;
    const adminNum = Number(loanForm.biayaAdmin) || 0;
    const tenorNum = Number(loanForm.tenor) || 6;
    const isPotongAwal = loanForm.metodeAdmin === 'potong_awal';
    const uangBersih = isPotongAwal ? Math.max(0, plafonNum - adminNum) : plafonNum;
    const angsuranBln = Math.round((isPotongAwal ? plafonNum : plafonNum + adminNum) / tenorNum);

    return `
      <div class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm animate-fade-in no-print" data-backdrop="close-loan-modal">
        <div class="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl animate-scale-in">
          <div class="mb-4 flex items-center justify-between">
            <div>
              <h3 class="text-lg font-bold text-slate-900">Tambah Pinjaman Baru</h3>
              <p class="text-xs text-slate-500">Bisa menambah pinjaman #2 atau #3 untuk anggota yang sama</p>
            </div>
            <button type="button" data-action="close-loan-modal" class="text-slate-400 hover:text-slate-600">
              <i data-lucide="x" class="h-5 w-5"></i>
            </button>
          </div>
          <form id="form-loan" class="space-y-4">
            <div>
              <label class="mb-1 block text-xs font-semibold text-slate-700">Pilih Anggota</label>
              <select name="memberId" class="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm focus:border-emerald-500 focus:outline-none">
                ${members
                  .map(m => {
                    const cnt = helpers.getMemberActiveLoans(m.id).length;
                    return `<option value="${escapeHtml(m.id)}" ${loanForm.memberId === m.id ? 'selected' : ''}>${escapeHtml(m.nama)} (${escapeHtml(m.unit)}) ${cnt > 0 ? `- ${cnt} Aktif` : ''}</option>`;
                  })
                  .join('')}
              </select>
            </div>
            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="mb-1 block text-xs font-semibold text-slate-700">Plafon Pinjaman (Rp)</label>
                <input type="number" name="plafon" required value="${escapeHtml(loanForm.plafon)}" data-loan-calc class="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm focus:border-emerald-500 focus:outline-none" />
              </div>
              <div>
                <label class="mb-1 block text-xs font-semibold text-slate-700">Tenor (Bulan)</label>
                <select name="tenor" data-loan-calc class="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm focus:border-emerald-500 focus:outline-none">
                  ${[3, 6, 10, 12].map(t => `<option value="${t}" ${Number(loanForm.tenor) === t ? 'selected' : ''}>${t} Bulan</option>`).join('')}
                </select>
              </div>
            </div>
            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="mb-1 block text-xs font-semibold text-slate-700">Biaya Admin (Rp)</label>
                <input type="number" name="biayaAdmin" value="${escapeHtml(loanForm.biayaAdmin)}" data-loan-calc class="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm focus:border-emerald-500 focus:outline-none" />
              </div>
              <div>
                <label class="mb-1 block text-xs font-semibold text-slate-700">Opsi Biaya Admin</label>
                <select name="metodeAdmin" data-loan-calc class="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm focus:border-emerald-500 focus:outline-none">
                  <option value="potong_awal" ${loanForm.metodeAdmin === 'potong_awal' ? 'selected' : ''}>Potong saat pencairan</option>
                  <option value="ditagih_cicilan" ${loanForm.metodeAdmin === 'ditagih_cicilan' ? 'selected' : ''}>Ditagih di cicilan</option>
                </select>
              </div>
            </div>
            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="mb-1 block text-xs font-semibold text-slate-700">Metode Pencairan</label>
                <select name="metodePencairan" class="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm focus:border-emerald-500 focus:outline-none">
                  <option value="Bank" ${loanForm.metodePencairan === 'Bank' ? 'selected' : ''}>Bank</option>
                  <option value="Cash" ${loanForm.metodePencairan === 'Cash' ? 'selected' : ''}>Cash</option>
                </select>
              </div>
              <div>
                <label class="mb-1 block text-xs font-semibold text-slate-700">Keperluan</label>
                <input type="text" name="keperluan" placeholder="Contoh: Renovasi" value="${escapeHtml(loanForm.keperluan)}" class="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm focus:border-emerald-500 focus:outline-none" />
              </div>
            </div>

            <div class="space-y-2 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 text-xs">
              <p class="font-bold uppercase tracking-wider text-emerald-800">Ringkasan Pencairan Otomatis</p>
              <div class="flex justify-between">
                <span class="text-emerald-900/80">Uang Bersih Diterima Anggota</span>
                <span id="loan-preview-bersih" class="font-extrabold text-emerald-900">${formatRupiah(uangBersih)}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-emerald-900/80">Angsuran per Bulan (<span id="loan-preview-tenor">${tenorNum}</span>x)</span>
                <span id="loan-preview-angsuran" class="font-extrabold text-emerald-900">${formatRupiah(angsuranBln)}</span>
              </div>
            </div>

            <div class="flex justify-end gap-2 pt-2">
              <button type="button" data-action="close-loan-modal" class="rounded-xl px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100">Batal</button>
              <button type="submit" class="rounded-xl bg-emerald-600 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-700">Cairkan Pinjaman</button>
            </div>
          </form>
        </div>
      </div>
    `;
  },

  rekonModal() {
    const { activeRecapToPost: recap, rekonForm } = window.Store.state;
    const { formatRupiah, escapeHtml } = window.Utils;

    return `
      <div class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm animate-fade-in no-print" data-backdrop="close-rekon-modal">
        <div class="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl animate-scale-in">
          <div class="mb-4 flex items-center justify-between">
            <div>
              <h3 class="text-lg font-bold text-slate-900">Posting ${escapeHtml(recap.id)} (${escapeHtml(recap.label)})</h3>
              <p class="text-xs text-slate-500">Konfirmasi saat uang sudah diterima dari bendahara klinik</p>
            </div>
            <button type="button" data-action="close-rekon-modal" class="text-slate-400 hover:text-slate-600">
              <i data-lucide="x" class="h-5 w-5"></i>
            </button>
          </div>
          <form id="form-rekon" class="space-y-4">
            <div class="space-y-2 rounded-xl bg-slate-50 p-4 text-xs">
              <div class="flex justify-between">
                <span class="text-slate-600">Jumlah Anggota</span>
                <span class="font-bold text-slate-900">${recap.memberIds.length} Orang</span>
              </div>
              <div class="flex justify-between">
                <span class="text-slate-600">Total Hak Koperasi</span>
                <span class="font-bold text-emerald-700">${formatRupiah(recap.totalHak)}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-slate-600">Total Titipan Kantin</span>
                <span class="font-bold text-amber-600">${formatRupiah(recap.totalKantin)}</span>
              </div>
              <div class="flex justify-between border-t border-slate-200 pt-2 text-sm">
                <span class="font-semibold text-slate-800">Grand Total Rekapan</span>
                <span class="font-extrabold text-slate-900">${formatRupiah(recap.grandTotal)}</span>
              </div>
            </div>
            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="mb-1 block text-xs font-semibold text-slate-700">Potongan / Reimburse Dapur (Rp)</label>
                <input type="number" name="reimburseDapur" min="0" value="${escapeHtml(rekonForm.reimburseDapur)}" id="rekon-reimburse-input" class="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none" />
              </div>
              <div>
                <label class="mb-1 block text-xs font-semibold text-slate-700">Akun Penerimaan</label>
                <select name="metodePenerimaan" class="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm focus:border-emerald-500 focus:outline-none">
                  <option value="Bank" ${rekonForm.metodePenerimaan === 'Bank' ? 'selected' : ''}>Bank</option>
                  <option value="Cash" ${rekonForm.metodePenerimaan === 'Cash' ? 'selected' : ''}>Kas Tunai</option>
                </select>
              </div>
            </div>
            <div>
              <label class="mb-1 block text-xs font-semibold text-slate-700">Nominal Transfer Riil Diterima (Rp)</label>
              <input type="number" name="transferRiil" required min="0" value="${escapeHtml(rekonForm.transferRiil)}" id="rekon-transfer-input" class="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-semibold focus:border-emerald-500 focus:outline-none" />
            </div>
            <div class="flex justify-end gap-2 pt-2">
              <button type="button" data-action="close-rekon-modal" class="rounded-xl px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100">Batal</button>
              <button type="submit" class="rounded-xl bg-emerald-600 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-700">Konfirmasi & Posting</button>
            </div>
          </form>
        </div>
      </div>
    `;
  },

  loanHistoryDrawer() {
    const { loanHistoryMember: member, loans, expandedLoanId } = window.Store.state;
    const { helpers } = window.Store;
    const { formatDate, formatRupiah, escapeHtml } = window.Utils;
    const memberLoans = loans.filter(l => l.memberId === member.id);

    return `
      <div class="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-[2px] animate-fade-in no-print" data-backdrop="close-loan-history">
        <div class="flex h-full w-full max-w-md flex-col bg-white shadow-2xl animate-slide-in-right">
          <div class="flex items-center justify-between border-b border-slate-100 px-6 py-5">
            <div>
              <h3 class="text-lg font-bold text-slate-900">Histori Pinjaman</h3>
              <p class="text-xs text-slate-500">${escapeHtml(member.nama)} • ${escapeHtml(member.unit)}</p>
            </div>
            <button type="button" data-action="close-loan-history" class="rounded-full p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700">
              <i data-lucide="x" class="h-5 w-5"></i>
            </button>
          </div>
          <div class="flex-1 space-y-3 overflow-y-auto p-6">
            <p class="text-[11px] font-medium text-slate-400">
              Klik salah satu kartu pinjaman untuk melihat rincian riwayat pembayaran angsuran.
            </p>
            ${
              memberLoans.length === 0
                ? '<p class="rounded-xl bg-slate-50 p-6 text-center text-xs text-slate-400">Belum ada histori pinjaman untuk anggota ini.</p>'
                : memberLoans
                    .map(l => {
                      const pct = Math.round((l.cicilanKe / l.tenor) * 100);
                      const isExpanded = expandedLoanId === l.id;
                      const payHistory = helpers.getLoanPaymentHistory(l);
                      return `
                    <div class="overflow-hidden rounded-2xl border border-slate-200/80 transition-all">
                      <button
                        type="button"
                        data-action="toggle-expand-loan"
                        data-loan-id="${escapeHtml(l.id)}"
                        class="w-full p-4 text-left transition-colors hover:bg-slate-50/70"
                      >
                        <div class="flex items-start justify-between gap-2">
                          <div>
                            <p class="font-mono text-xs font-bold text-slate-400">${escapeHtml(l.id)} • ${formatDate(l.tglPengajuan)}</p>
                            <p class="text-sm font-bold text-slate-900">${escapeHtml(l.keperluan)}</p>
                          </div>
                          <div class="flex items-center gap-1.5">
                            <span class="rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                              l.status === 'LUNAS' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-800'
                            }">${escapeHtml(l.status)}</span>
                            <i data-lucide="${isExpanded ? 'chevron-up' : 'chevron-down'}" class="h-4 w-4 text-slate-400"></i>
                          </div>
                        </div>
                        <div class="mt-3 grid grid-cols-3 gap-2 text-xs">
                          <div><p class="text-slate-400">Plafon</p><p class="font-bold text-slate-800">${formatRupiah(l.plafon)}</p></div>
                          <div><p class="text-slate-400">Angsuran/Bln</p><p class="font-bold text-slate-800">${formatRupiah(l.angsuranPerBulan)}</p></div>
                          <div><p class="text-slate-400">Sisa Piutang</p><p class="font-bold text-rose-600">${formatRupiah(l.sisaPiutang)}</p></div>
                        </div>
                        <div class="mt-3">
                          <div class="mb-1 flex justify-between text-[11px] font-medium text-slate-600">
                            <span>Cicilan ${l.cicilanKe}/${l.tenor} bulan</span>
                            <span class="font-bold text-emerald-600">${pct}%</span>
                          </div>
                          ${window.Components.progressBar(pct, 'h-1.5')}
                        </div>
                      </button>
                      ${
                        isExpanded
                          ? `
                        <div class="border-t border-slate-100 bg-slate-50/80 px-4 py-3">
                          <p class="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                            Riwayat Pembayaran (${payHistory.length}x)
                          </p>
                          ${
                            payHistory.length === 0
                              ? '<p class="text-xs text-slate-400">Belum ada pembayaran angsuran tercatat.</p>'
                              : `<div class="space-y-2">${payHistory
                                  .map(
                                    p => `
                                <div class="flex items-center justify-between rounded-xl bg-white px-3 py-2 text-xs ring-1 ring-slate-200/60">
                                  <div>
                                    <p class="font-bold text-slate-800">Angsuran ke-${p.angsuranKe}</p>
                                    <p class="text-[11px] text-slate-400">${formatDate(p.tanggal)} • ${escapeHtml(p.metode)}</p>
                                  </div>
                                  <span class="font-bold text-emerald-600">${formatRupiah(p.nominal)}</span>
                                </div>
                              `
                                  )
                                  .join('')}</div>`
                          }
                        </div>
                      `
                          : ''
                      }
                    </div>
                  `;
                    })
                    .join('')
            }
          </div>
          <div class="border-t border-slate-100 p-4">
            <button type="button" data-action="close-loan-history" class="w-full rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800">
              Tutup Panel
            </button>
          </div>
        </div>
      </div>
    `;
  },

  kasModal() {
    const { kasForm } = window.Store.state;
    const { MANUAL_TRX_TYPES } = window.APP_CONFIG;
    const { escapeHtml } = window.Utils;
    const manualCategories = Array.from(new Set([...MANUAL_TRX_TYPES, 'Angsuran/TF']));

    return `
      <div class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm animate-fade-in no-print" data-backdrop="close-kas-modal">
        <div class="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl animate-scale-in">
          <div class="mb-4 flex items-center justify-between">
            <div>
              <h3 class="text-lg font-bold text-slate-900">Catat Kas Manual</h3>
              <p class="text-xs text-slate-500">Tambahkan transaksi pemasukan (Debit) atau pengeluaran (Kredit)</p>
            </div>
            <button type="button" data-action="close-kas-modal" class="text-slate-400 hover:text-slate-600">
              <i data-lucide="x" class="h-5 w-5"></i>
            </button>
          </div>
          <form id="form-kas" class="space-y-4">
            <div>
              <label class="mb-1.5 block text-xs font-semibold text-slate-700">Jenis Arus Kas</label>
              <div class="grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1">
                <button type="button" data-action="set-kas-tipe" data-tipe="Masuk" class="rounded-lg py-2 text-xs font-bold transition-all ${
                  kasForm.tipe === 'Masuk' ? 'bg-emerald-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }">Kas Masuk (Debit)</button>
                <button type="button" data-action="set-kas-tipe" data-tipe="Keluar" class="rounded-lg py-2 text-xs font-bold transition-all ${
                  kasForm.tipe === 'Keluar' ? 'bg-rose-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }">Kas Keluar (Kredit)</button>
              </div>
            </div>

            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="mb-1 block text-xs font-semibold text-slate-700">Tanggal</label>
                <input type="date" name="tanggal" required value="${escapeHtml(kasForm.tanggal)}" class="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm focus:border-emerald-500 focus:outline-none" />
              </div>
              <div>
                <label class="mb-1 block text-xs font-semibold text-slate-700">Akun / Metode</label>
                <select name="metode" class="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm focus:border-emerald-500 focus:outline-none">
                  <option value="Bank" ${kasForm.metode === 'Bank' ? 'selected' : ''}>Bank</option>
                  <option value="Cash" ${kasForm.metode === 'Cash' ? 'selected' : ''}>Kas Tunai</option>
                </select>
              </div>
            </div>

            <div>
              <label class="mb-1 block text-xs font-semibold text-slate-700">Kategori</label>
              <select name="jenis" class="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm focus:border-emerald-500 focus:outline-none">
                ${manualCategories.map(cat => `<option value="${escapeHtml(cat)}" ${kasForm.jenis === cat ? 'selected' : ''}>${escapeHtml(cat)}</option>`).join('')}
              </select>
            </div>

            <div>
              <label class="mb-1 block text-xs font-semibold text-slate-700">Uraian / Keterangan</label>
              <input type="text" name="keterangan" required placeholder="Contoh: Pembelian kertas & tinta printer" value="${escapeHtml(kasForm.keterangan)}" class="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none" />
            </div>

            <div>
              <label class="mb-1 block text-xs font-semibold text-slate-700">Nominal (Rp)</label>
              <input type="number" name="nominal" required min="1" placeholder="0" value="${escapeHtml(kasForm.nominal)}" class="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-semibold focus:border-emerald-500 focus:outline-none" />
            </div>

            <div class="flex justify-end gap-2 pt-2">
              <button type="button" data-action="close-kas-modal" class="rounded-xl px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100">Batal</button>
              <button type="submit" class="rounded-xl bg-emerald-600 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-700">Simpan Transaksi</button>
            </div>
          </form>
        </div>
      </div>
    `;
  },

  strukPortalModal() {
    const { MONTH_FULL } = window.APP_CONFIG;
    const { selectedMonth } = window.Store.state;
    const est = window.Store.helpers.getPortalEstimasi();
    const { formatRupiah } = window.Utils;

    return `
      <div class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm animate-fade-in no-print" data-backdrop="close-struk-portal">
        <div class="w-full max-w-sm rounded-3xl bg-white p-6 shadow-2xl animate-scale-in">
          <div class="mb-4 flex items-center justify-between">
            <h3 class="text-base font-bold text-slate-900">Struk Potongan ${MONTH_FULL[selectedMonth]}</h3>
            <button type="button" data-action="close-struk-portal" class="text-slate-400 hover:text-slate-600">
              <i data-lucide="x" class="h-5 w-5"></i>
            </button>
          </div>
          <div class="space-y-3 border-y border-dashed border-slate-200 py-4 text-sm">
            <div class="flex justify-between text-slate-600">
              <span>Simpanan Wajib</span>
              <span class="font-semibold text-slate-900">${formatRupiah(est.wajib)}</span>
            </div>
            <div class="flex justify-between text-slate-600">
              <span>Total Cicilan Pinjaman</span>
              <span class="font-semibold text-slate-900">${formatRupiah(est.cicilan)}</span>
            </div>
            <div class="flex justify-between text-slate-600">
              <span>Jajan / Dadakan / Admin</span>
              <span class="font-semibold text-slate-900">${formatRupiah(est.jajan)}</span>
            </div>
          </div>
          <div class="mt-4 flex justify-between text-base font-extrabold text-emerald-700">
            <span>Total Potongan</span>
            <span>${formatRupiah(est.total)}</span>
          </div>
          <button type="button" data-action="close-struk-portal" class="mt-5 w-full rounded-xl bg-slate-900 py-2.5 text-sm font-semibold text-white">
            Selesai
          </button>
        </div>
      </div>
    `;
  },

  portalLoanModal() {
    const { portalLoanForm } = window.Store.state;
    const { escapeHtml } = window.Utils;

    return `
      <div class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm animate-fade-in no-print" data-backdrop="close-portal-loan">
        <div class="w-full max-w-sm rounded-3xl bg-white p-6 shadow-2xl animate-scale-in">
          <div class="mb-4 flex items-center justify-between">
            <h3 class="text-base font-bold text-slate-900">Pengajuan Pinjaman Mandiri</h3>
            <button type="button" data-action="close-portal-loan" class="text-slate-400 hover:text-slate-600">
              <i data-lucide="x" class="h-5 w-5"></i>
            </button>
          </div>
          <form id="form-portal-loan" class="space-y-4">
            <div>
              <label class="mb-1 block text-xs font-semibold text-slate-700">Nominal Pinjaman (Rp)</label>
              <input type="number" name="plafon" required value="${escapeHtml(portalLoanForm.plafon)}" class="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none" />
            </div>
            <div>
              <label class="mb-1 block text-xs font-semibold text-slate-700">Tenor (Bulan)</label>
              <select name="tenor" class="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm focus:border-emerald-500 focus:outline-none">
                ${[3, 6, 10, 12].map(t => `<option value="${t}" ${Number(portalLoanForm.tenor) === t ? 'selected' : ''}>${t} Bulan</option>`).join('')}
              </select>
            </div>
            <div>
              <label class="mb-1 block text-xs font-semibold text-slate-700">Keperluan</label>
              <input type="text" name="keperluan" required placeholder="Contoh: Biaya Pendidikan" value="${escapeHtml(portalLoanForm.keperluan)}" class="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none" />
            </div>
            <button type="submit" class="w-full rounded-xl bg-emerald-600 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700">
              Kirim Pengajuan
            </button>
          </form>
        </div>
      </div>
    `;
  },

  receiptModal() {
    const { trx } = window.Store.state.receiptModal;
    const { formatDate, formatRupiah, escapeHtml } = window.Utils;
    const isMasuk = trx.tipe === 'Masuk';

    return `
      <div class="fixed inset-0 z-[55] flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm animate-fade-in" data-backdrop="close-receipt">
        <div class="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl animate-scale-in">
          <div class="mb-4 flex items-center justify-between no-print">
            <h3 class="text-base font-bold text-slate-900">Bukti Transaksi Kas</h3>
            <button type="button" data-action="close-receipt" class="text-slate-400 hover:text-slate-600">
              <i data-lucide="x" class="h-5 w-5"></i>
            </button>
          </div>

          <div id="printable-receipt" class="rounded-2xl border border-slate-200 bg-slate-50/50 p-5">
            <div class="flex items-center justify-between border-b border-dashed border-slate-200 pb-4">
              <div class="flex items-center gap-2.5">
                <div class="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-white">
                  <i data-lucide="building-2" class="h-4 w-4"></i>
                </div>
                <div>
                  <p class="text-sm font-extrabold text-slate-900">Koperasi Baiturrahman</p>
                  <p class="text-[11px] text-slate-500">Bukti Kas ${isMasuk ? 'Masuk (Debit)' : 'Keluar (Kredit)'}</p>
                </div>
              </div>
              <span class="font-mono text-xs font-bold text-slate-600">${escapeHtml(trx.id)}</span>
            </div>

            <div class="mt-4 space-y-2.5 text-xs">
              <div class="flex justify-between">
                <span class="text-slate-500">Tanggal</span>
                <span class="font-semibold text-slate-800">${formatDate(trx.tanggal)}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-slate-500">Akun / Metode</span>
                <span class="font-semibold text-slate-800">${trx.metode === 'Bank' ? 'Bank' : 'Kas Tunai'}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-slate-500">Kategori</span>
                <span class="font-semibold text-slate-800">${escapeHtml(trx.jenis)}</span>
              </div>
              <div class="flex justify-between gap-4">
                <span class="shrink-0 text-slate-500">Keterangan</span>
                <span class="text-right font-semibold text-slate-800">${escapeHtml(trx.keterangan)}</span>
              </div>
            </div>

            <div class="mt-4 flex items-center justify-between border-t border-dashed border-slate-200 pt-4">
              <span class="text-xs font-bold uppercase tracking-wider text-slate-500">Total Nominal</span>
              <span class="text-lg font-extrabold ${isMasuk ? 'text-emerald-700' : 'text-rose-600'}">${formatRupiah(trx.nominal)}</span>
            </div>
          </div>

          <div class="mt-5 flex justify-end gap-2 no-print">
            <button type="button" data-action="close-receipt" class="rounded-xl px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100">Tutup</button>
            <button type="button" data-action="print-receipt" class="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800">
              <i data-lucide="printer" class="h-4 w-4"></i>
              Cetak Bukti
            </button>
          </div>
        </div>
      </div>
    `;
  },
};
