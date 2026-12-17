/**
 * Bootstrap Utama Aplikasi Baiturrahman Pay
 * Mengatur render layout utama, Chart.js, Event Delegation, PWA Service Worker & Lucide Icons.
 */
(function () {
  let cashflowChartInstance = null;

  function renderChart() {
    const canvas = document.getElementById('cashflow-chart');
    if (!canvas || !window.Chart) return;

    if (cashflowChartInstance) {
      cashflowChartInstance.destroy();
      cashflowChartInstance = null;
    }

    const chartData = window.Store.helpers.getDynamicCashFlowChartData();
    cashflowChartInstance = new window.Chart(canvas, {
      type: 'bar',
      data: {
        labels: chartData.map(d => d.bulan),
        datasets: [
          {
            label: 'Kas Masuk',
            data: chartData.map(d => d.masuk),
            backgroundColor: '#10B981',
            borderRadius: 6,
            borderSkipped: false,
          },
          {
            label: 'Kas Keluar',
            data: chartData.map(d => d.keluar),
            backgroundColor: '#FB7185',
            borderRadius: 6,
            borderSkipped: false,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: '#0F172A',
            padding: 10,
            cornerRadius: 10,
            callbacks: {
              label(ctx) {
                return `${ctx.dataset.label}: ${window.Utils.formatRupiah(ctx.parsed.y)}`;
              },
            },
          },
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { color: '#64748B', font: { size: 11 } },
            border: { display: false },
          },
          y: {
            grid: { color: '#E2E8F0', tickBorderDash: [3, 3] },
            ticks: {
              color: '#64748B',
              font: { size: 11 },
              callback(v) {
                return `${(Number(v) / 1000000).toFixed(1)}jt`;
              },
            },
            border: { display: false },
          },
        },
      },
    });
  }

  function renderApp() {
    const appEl = document.getElementById('app');
    if (!appEl) return;

    const { state } = window.Store;
    const { MONTH_FULL } = window.APP_CONFIG;

    if (!state.isAuthenticated) {
      appEl.innerHTML = window.Views.login();
      window.Modals.render();
      window.Components.renderToast();
      if (window.lucide) window.lucide.createIcons();
      return;
    }

    const adminNavItems = [
      { id: 'dashboard', label: 'Dashboard Utama', icon: 'layout-dashboard' },
      { id: 'simpanan', label: 'Simpanan Wajib', icon: 'wallet' },
      { id: 'rekap', label: 'Pinjaman & Tagihan', icon: 'credit-card' },
      { id: 'kas', label: 'Buku Kas', icon: 'book-open' },
    ];

    let activeViewHtml = '';
    if (state.viewMode === 'admin') {
      if (state.adminTab === 'dashboard') activeViewHtml = window.Views.dashboard();
      else if (state.adminTab === 'simpanan') activeViewHtml = window.Views.simpananWajib();
      else if (state.adminTab === 'rekap') activeViewHtml = window.Views.pinjaman();
      else if (state.adminTab === 'kas') activeViewHtml = window.Views.bukuKas();
    } else {
      activeViewHtml = window.Views.portalAnggota();
    }

    appEl.innerHTML = `
      <div class="min-h-screen bg-[#F6F8FA] font-sans text-slate-800">
        <!-- TOP NAVBAR -->
        <header class="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200/80 bg-white/90 px-4 py-3 backdrop-blur-md sm:px-6 no-print">
          <div class="flex items-center gap-3">
            ${
              state.viewMode === 'admin'
                ? `<button type="button" data-action="toggle-mobile-sidebar" class="rounded-xl p-2 text-slate-600 hover:bg-slate-100 lg:hidden">
                    <i data-lucide="menu" class="h-5 w-5"></i>
                  </button>`
                : ''
            }
            <div class="flex items-center gap-3">
              <div class="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-md shadow-emerald-500/20">
                <i data-lucide="building-2" class="h-5 w-5"></i>
              </div>
              <div>
                <h1 class="text-sm font-bold tracking-tight text-slate-900 sm:text-base">Baiturrahman Pay</h1>
                <p class="hidden text-xs text-slate-500 sm:block">Koperasi Karyawan Baiturrahman</p>
              </div>
            </div>
          </div>

          <div class="flex items-center gap-2">
            ${
              state.loggedInRole === 'admin'
                ? `<div class="flex items-center gap-1 rounded-full bg-slate-100 p-1 ring-1 ring-slate-200/70">
                    <button type="button" data-action="set-view-mode" data-mode="admin" class="flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all sm:text-sm ${
                      state.viewMode === 'admin' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'
                    }">
                      <i data-lucide="shield-check" class="h-4 w-4 text-emerald-600"></i>
                      <span class="hidden sm:inline">Bendahara</span>
                    </button>
                    <button type="button" data-action="set-view-mode" data-mode="member" class="flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all sm:text-sm ${
                      state.viewMode === 'member' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'
                    }">
                      <i data-lucide="user-check" class="h-4 w-4 text-teal-600"></i>
                      <span class="hidden sm:inline">Portal Anggota</span>
                    </button>
                  </div>`
                : `<span class="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-3.5 py-1.5 text-xs font-semibold text-teal-700 ring-1 ring-teal-200/80">
                    <i data-lucide="user-check" class="h-4 w-4"></i>
                    Portal Anggota
                  </span>`
            }
            <button type="button" data-action="logout" title="Keluar" class="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-600 ring-1 ring-rose-200/80 transition-colors hover:bg-rose-100">
              <i data-lucide="log-out" class="h-4 w-4"></i>
              <span class="hidden sm:inline">Keluar</span>
            </button>
          </div>
        </header>

        ${
          state.viewMode === 'admin'
            ? `
          <div class="relative flex min-h-[calc(100vh-65px)] no-print">
            ${
              state.isMobileSidebarOpen
                ? `<div data-action="close-mobile-sidebar" class="fixed inset-0 z-20 bg-slate-900/40 backdrop-blur-[1px] lg:hidden"></div>`
                : ''
            }
            <aside class="fixed inset-y-0 left-0 z-30 flex shrink-0 flex-col border-r border-slate-200/80 bg-white transition-all duration-200 lg:sticky lg:top-[65px] lg:h-[calc(100vh-65px)] lg:translate-x-0 ${
              state.isMobileSidebarOpen ? 'w-64 translate-x-0 shadow-2xl' : '-translate-x-full'
            } ${state.isSidebarCollapsed ? 'lg:w-20' : 'lg:w-64'}">
              <div class="flex items-center justify-between border-b border-slate-100 px-5 py-4 lg:hidden">
                <span class="text-sm font-bold text-slate-900">Menu Bendahara</span>
                <button type="button" data-action="close-mobile-sidebar" class="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700">
                  <i data-lucide="x" class="h-5 w-5"></i>
                </button>
              </div>
              <div class="hidden items-center border-b border-slate-100 px-3 py-3 lg:flex ${
                state.isSidebarCollapsed ? 'justify-center' : 'justify-between'
              }">
                ${!state.isSidebarCollapsed ? '<span class="px-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">Menu Utama</span>' : ''}
                <button type="button" data-action="toggle-collapse-sidebar" title="${
                  state.isSidebarCollapsed ? 'Perluas Sidebar' : 'Ciutkan Sidebar'
                }" class="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700">
                  <i data-lucide="${state.isSidebarCollapsed ? 'chevron-right' : 'chevron-left'}" class="h-4 w-4"></i>
                </button>
              </div>
              <div class="flex-1 overflow-y-auto px-3 py-4">
                <nav class="space-y-1.5">
                  ${adminNavItems
                    .map(item => {
                      const active = state.adminTab === item.id;
                      return `
                      <button type="button" data-action="nav-admin" data-tab="${item.id}" title="${item.label}" class="flex w-full items-center rounded-xl py-2.5 text-sm font-semibold transition-all ${
                        state.isSidebarCollapsed ? 'lg:justify-center lg:px-0 px-3.5 gap-3' : 'px-3.5 gap-3'
                      } ${
                        active
                          ? 'bg-emerald-600 text-white shadow-sm shadow-emerald-600/20'
                          : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                      }">
                        <i data-lucide="${item.icon}" class="h-5 w-5 shrink-0 ${active ? 'text-white' : 'text-slate-400'}"></i>
                        <span class="${state.isSidebarCollapsed ? 'lg:hidden' : 'truncate'}">${item.label}</span>
                      </button>
                    `;
                    })
                    .join('')}
                </nav>
              </div>
              ${
                !state.isSidebarCollapsed
                  ? `<div class="hidden border-t border-slate-100 p-4 lg:block">
                      <div class="rounded-2xl bg-slate-900 p-4 text-white">
                        <p class="text-[11px] font-medium uppercase tracking-wider text-slate-400">Periode Aktif</p>
                        <p class="mt-1 text-base font-bold">${MONTH_FULL[state.selectedMonth]} ${state.selectedYear}</p>
                        <div class="mt-3 flex items-center justify-between border-t border-slate-800 pt-3 text-xs text-slate-300">
                          <span>Anggota Aktif</span>
                          <span class="font-bold text-emerald-400">${state.members.filter(m => m.status === 'Aktif').length} Orang</span>
                        </div>
                      </div>
                    </div>`
                  : ''
              }
            </aside>
            <main class="flex-1 overflow-x-hidden p-4 sm:p-8">
              <div class="mx-auto max-w-6xl">
                ${activeViewHtml}
              </div>
            </main>
          </div>
        `
            : activeViewHtml
        }
      </div>
    `;

    window.Modals.render();
    window.Components.renderToast();
    if (window.lucide) window.lucide.createIcons();

    if (state.viewMode === 'admin' && state.adminTab === 'dashboard') {
      renderChart();
    }
  }

  // --- EVENT DELEGATION (Click, Input, Change, Submit) ---
  function bindEvents() {
    document.addEventListener('click', e => {
      const { state, actions } = window.Store;

      // Backdrop close handler
      const backdrop = e.target.getAttribute && e.target.getAttribute('data-backdrop');
      if (backdrop) {
        if (backdrop === 'close-drawer') state.drawerMemberId = null;
        if (backdrop === 'close-member-modal') state.memberModal = { open: false, mode: 'add', data: null };
        if (backdrop === 'close-tagihan-modal') state.tagihanModal = { open: false, member: null };
        if (backdrop === 'close-loan-modal') state.loanModal = false;
        if (backdrop === 'close-rekon-modal') { state.rekonModal = false; state.activeRecapToPost = null; }
        if (backdrop === 'close-loan-history') { state.loanHistoryMember = null; state.expandedLoanId = null; }
        if (backdrop === 'close-kas-modal') state.kasModal = false;
        if (backdrop === 'close-struk-portal') state.strukPortalOpen = false;
        if (backdrop === 'close-portal-loan') state.portalLoanModal = false;
        if (backdrop === 'close-receipt') state.receiptModal = { open: false, trx: null };
        window.Store.notify();
        return;
      }

      const btn = e.target.closest('[data-action]');
      if (!btn) return;
      const action = btn.dataset.action;

      switch (action) {
        case 'set-login-role':
          state.loginRole = btn.dataset.role;
          state.loginError = '';
          window.Store.notify();
          break;
        case 'logout':
          actions.handleLogout();
          break;
        case 'set-view-mode':
          state.viewMode = btn.dataset.mode;
          window.Store.notify();
          break;
        case 'nav-admin':
          state.adminTab = btn.dataset.tab;
          state.searchQuery = '';
          state.isMobileSidebarOpen = false;
          window.Store.notify();
          break;
        case 'toggle-mobile-sidebar':
          state.isMobileSidebarOpen = !state.isMobileSidebarOpen;
          window.Store.notify();
          break;
        case 'close-mobile-sidebar':
          state.isMobileSidebarOpen = false;
          window.Store.notify();
          break;
        case 'toggle-collapse-sidebar':
          state.isSidebarCollapsed = !state.isSidebarCollapsed;
          window.Store.notify();
          break;
        case 'select-unit':
          state.selectedUnit = btn.dataset.unit;
          window.Store.notify();
          break;
        case 'open-drawer':
          state.drawerMemberId = btn.dataset.memberId;
          window.Store.notify();
          break;
        case 'close-drawer':
          state.drawerMemberId = null;
          window.Store.notify();
          break;
        case 'toggle-checklist':
          actions.handleToggleChecklist(btn.dataset.memberId, Number(btn.dataset.monthIdx));
          break;
        case 'open-add-member':
          actions.openAddMember();
          break;
        case 'open-edit-member': {
          const m = state.members.find(x => x.id === btn.dataset.memberId);
          if (m) actions.openEditMember(m);
          break;
        }
        case 'close-member-modal':
          state.memberModal = { open: false, mode: 'add', data: null };
          window.Store.notify();
          break;
        case 'set-rekap-tab':
          state.rekapSubTab = btn.dataset.tab;
          window.Store.notify();
          break;
        case 'set-loan-filter':
          state.loanFilterMode = btn.dataset.mode;
          window.Store.notify();
          break;
        case 'open-loan-modal':
          state.loanModal = true;
          window.Store.notify();
          break;
        case 'close-loan-modal':
          state.loanModal = false;
          window.Store.notify();
          break;
        case 'approve-loan':
          actions.handleApprovePortalLoan(btn.dataset.loanId, btn.dataset.metode, 50000);
          break;
        case 'reject-loan':
          actions.handleRejectPortalLoan(btn.dataset.loanId);
          break;
        case 'open-loan-history': {
          const m = state.members.find(x => x.id === btn.dataset.memberId);
          if (m) {
            state.loanHistoryMember = m;
            const active = window.Store.helpers.getMemberActiveLoans(m.id);
            const all = state.loans.filter(l => l.memberId === m.id);
            state.expandedLoanId = (active[0] && active[0].id) || (all[0] && all[0].id) || null;
            window.Store.notify();
          }
          break;
        }
        case 'close-loan-history':
          state.loanHistoryMember = null;
          state.expandedLoanId = null;
          window.Store.notify();
          break;
        case 'toggle-expand-loan':
          state.expandedLoanId = state.expandedLoanId === btn.dataset.loanId ? null : btn.dataset.loanId;
          window.Store.notify();
          break;
        case 'open-tagihan-modal': {
          const m = state.members.find(x => x.id === btn.dataset.memberId);
          if (m) actions.openTagihanModal(m);
          break;
        }
        case 'close-tagihan-modal':
          state.tagihanModal = { open: false, member: null };
          window.Store.notify();
          break;
        case 'toggle-select-all-recap':
          actions.toggleSelectAllForRecap();
          break;
        case 'download-current-csv':
          actions.downloadRecapCsv(actions.buildCurrentRecapPayload());
          break;
        case 'download-saved-csv': {
          const r = state.savedRecaps.find(x => x.id === btn.dataset.recapId);
          if (r) actions.downloadRecapCsv(r);
          break;
        }
        case 'create-recap':
          actions.handleCreateRecap();
          break;
        case 'open-post-recap':
          actions.handleOpenPostRecap(btn.dataset.recapId);
          break;
        case 'close-rekon-modal':
          state.rekonModal = false;
          state.activeRecapToPost = null;
          window.Store.notify();
          break;
        case 'open-kas-modal':
          state.kasModal = true;
          window.Store.notify();
          break;
        case 'close-kas-modal':
          state.kasModal = false;
          window.Store.notify();
          break;
        case 'set-kas-tipe':
          state.kasForm.tipe = btn.dataset.tipe;
          window.Store.notify();
          break;
        case 'set-kas-account':
          state.selectedKasAccount = btn.dataset.account;
          window.Store.notify();
          break;
        case 'open-receipt': {
          const trx = state.cashBook.find(x => x.id === btn.dataset.trxId);
          if (trx) {
            state.receiptModal = { open: true, trx };
            window.Store.notify();
          }
          break;
        }
        case 'close-receipt':
          state.receiptModal = { open: false, trx: null };
          window.Store.notify();
          break;
        case 'print-receipt':
          window.print();
          break;
        case 'delete-manual-kas': {
          const trx = state.cashBook.find(x => x.id === btn.dataset.trxId);
          if (trx && window.confirm(`Hapus transaksi manual ${trx.id} (${trx.keterangan})?`)) {
            actions.handleDeleteManualKas(trx.id);
          }
          break;
        }
        case 'set-member-tab':
          state.memberTab = btn.dataset.tab;
          window.Store.notify();
          break;
        case 'open-struk-portal':
          state.strukPortalOpen = true;
          window.Store.notify();
          break;
        case 'close-struk-portal':
          state.strukPortalOpen = false;
          window.Store.notify();
          break;
        case 'open-portal-loan':
          state.portalLoanModal = true;
          window.Store.notify();
          break;
        case 'close-portal-loan':
          state.portalLoanModal = false;
          window.Store.notify();
          break;
      }
    });

    document.addEventListener('change', e => {
      const { state, actions } = window.Store;
      const el = e.target;

      if (el.dataset.action === 'toggle-recap-member') {
        actions.toggleSelectForRecap(el.dataset.memberId);
      } else if (el.dataset.action === 'toggle-recap-loan') {
        actions.toggleSelectLoanForRecap(el.dataset.memberId, el.dataset.loanId);
      } else if (el.id === 'select-year-simpanan' || el.id === 'select-year-recap') {
        state.selectedYear = Number(el.value);
        window.Store.notify();
      } else if (el.id === 'select-month-recap') {
        state.selectedMonth = Number(el.value);
        window.Store.notify();
      } else if (el.id === 'select-kas-month') {
        state.selectedKasMonth = el.value;
        window.Store.notify();
      } else if (el.id === 'select-kas-year') {
        state.selectedKasYear = el.value;
        window.Store.notify();
      } else if (el.id === 'select-trx-type') {
        state.selectedTrxType = el.value;
        window.Store.notify();
      } else if (el.id === 'select-portal-member') {
        state.selectedMemberId = el.value;
        window.Store.notify();
      } else if (el.id === 'member-status-select') {
        state.memberForm.status = el.value;
        const form = el.closest('form');
        if (form) {
          state.memberForm.nama = form.nama.value;
          state.memberForm.unit = form.unit.value;
          state.memberForm.koreksiBulanAwal = form.koreksiBulanAwal.value;
        }
        window.Modals.render();
        if (window.lucide) window.lucide.createIcons();
      }
    });

    document.addEventListener('input', e => {
      const { state, actions, helpers } = window.Store;
      const el = e.target;

      if (el.id === 'search-input') {
        state.searchQuery = el.value;
        const cursorPos = el.selectionStart;
        renderApp();
        const nextInput = document.getElementById('search-input');
        if (nextInput) {
          nextInput.focus();
          try { nextInput.setSelectionRange(cursorPos, cursorPos); } catch (_) {}
        }
      } else if (el.hasAttribute('data-inline-tagihan')) {
        const memberId = el.dataset.memberId;
        const field = el.dataset.field;
        actions.updateInlineTagihan(memberId, field, el.value);
        const member = state.members.find(m => m.id === memberId);
        if (member) {
          const rowTotalEl = document.getElementById(`recap-row-total-${memberId}`);
          if (rowTotalEl) {
            const total =
              Number(el.dataset.wajib) +
              Number(el.dataset.cicilan) +
              Number(el.dataset.admin) +
              member.tagihanBulanIni.jajan +
              member.tagihanBulanIni.dadakan;
            rowTotalEl.textContent = window.Utils.formatRupiah(total);
          }
        }
        const kpi = helpers.getKpiStats();
        const hakEl = document.getElementById('recap-kpi-hak');
        const kantinEl = document.getElementById('recap-kpi-kantin');
        const totalEl = document.getElementById('recap-kpi-total');
        if (hakEl) hakEl.textContent = window.Utils.formatRupiah(kpi.totalHakKoperasi);
        if (kantinEl) kantinEl.textContent = window.Utils.formatRupiah(kpi.totalTitipanKantin);
        if (totalEl) totalEl.textContent = window.Utils.formatRupiah(kpi.totalPotongBulanIni);
      } else if (el.hasAttribute('data-loan-calc')) {
        const form = document.getElementById('form-loan');
        if (form) {
          const plafonNum = Number(form.plafon.value) || 0;
          const adminNum = Number(form.biayaAdmin.value) || 0;
          const tenorNum = Number(form.tenor.value) || 6;
          const isPotong = form.metodeAdmin.value === 'potong_awal';
          const bersih = isPotong ? Math.max(0, plafonNum - adminNum) : plafonNum;
          const angs = Math.round((isPotong ? plafonNum : plafonNum + adminNum) / tenorNum);
          const bersihEl = document.getElementById('loan-preview-bersih');
          const tenorEl = document.getElementById('loan-preview-tenor');
          const angsEl = document.getElementById('loan-preview-angsuran');
          if (bersihEl) bersihEl.textContent = window.Utils.formatRupiah(bersih);
          if (tenorEl) tenorEl.textContent = String(tenorNum);
          if (angsEl) angsEl.textContent = window.Utils.formatRupiah(angs);
        }
      } else if (el.id === 'rekon-reimburse-input' && state.activeRecapToPost) {
        const reimburse = Math.max(0, Number(el.value) || 0);
        const transferEl = document.getElementById('rekon-transfer-input');
        if (transferEl) {
          transferEl.value = Math.max(0, state.activeRecapToPost.grandTotal - reimburse);
        }
      }
    });

    document.addEventListener('submit', e => {
      const { state, actions } = window.Store;
      const form = e.target;

      if (form.id === 'form-login') {
        if (state.loginRole === 'admin') {
          state.loginUsername = form.username.value;
          state.loginPassword = form.password.value;
        } else {
          state.loginMemberId = form.memberId.value;
          state.loginPin = form.pin.value;
        }
        actions.handleLoginSubmit(e);
      } else if (form.id === 'form-member') {
        state.memberForm = {
          nama: form.nama.value,
          unit: form.unit.value,
          status: form.status.value,
          nominalWajib: form.nominalWajib ? form.nominalWajib.value : 0,
          koreksiBulanAwal: form.koreksiBulanAwal.value,
        };
        actions.handleSaveMember(e);
      } else if (form.id === 'form-tagihan') {
        state.tagihanForm = {
          jajan: form.jajan.value,
          dadakan: form.dadakan.value,
          admin: form.admin.value,
        };
        actions.handleSaveTagihan(e);
      } else if (form.id === 'form-loan') {
        state.loanForm = {
          memberId: form.memberId.value,
          plafon: form.plafon.value,
          tenor: form.tenor.value,
          biayaAdmin: form.biayaAdmin.value,
          metodeAdmin: form.metodeAdmin.value,
          metodePencairan: form.metodePencairan.value,
          keperluan: form.keperluan.value,
        };
        actions.handleSaveLoan(e);
      } else if (form.id === 'form-rekon') {
        state.rekonForm = {
          reimburseDapur: form.reimburseDapur.value,
          transferRiil: form.transferRiil.value,
          metodePenerimaan: form.metodePenerimaan.value,
        };
        actions.handleConfirmRekonsiliasi(e);
      } else if (form.id === 'form-kas') {
        state.kasForm = {
          tanggal: form.tanggal.value,
          keterangan: form.keterangan.value,
          jenis: form.jenis.value,
          tipe: state.kasForm.tipe,
          metode: form.metode.value,
          nominal: form.nominal.value,
        };
        actions.handleSaveKas(e);
      } else if (form.id === 'form-portal-loan') {
        state.portalLoanForm = {
          plafon: form.plafon.value,
          tenor: form.tenor.value,
          keperluan: form.keperluan.value,
        };
        actions.handlePortalLoanSubmit(e);
      }
    });
  }

  function registerServiceWorker() {
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js').catch(() => {});
      });
    }
  }

  // Inisialisasi
  document.addEventListener('DOMContentLoaded', () => {
    window.Store.subscribe(renderApp);
    bindEvents();
    renderApp();
    registerServiceWorker();
  });
})();
