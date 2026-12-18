/**
 * Modul Mandiri: Ganti Password & Kelola Akun Login (Sheet: Users)
 * Terhubung langsung ke window.API.changePassword() & window.API.upsertUser()
 */
window.AccountModals = (function () {
  function injectButtonsIntoHeader() {
    const header = document.querySelector('header');
    if (!header || document.getElementById('btn-change-password')) return;

    const logoutBtn = header.querySelector('[data-action="logout"]');
    if (!logoutBtn || !logoutBtn.parentElement) return;

    const { state } = window.Store;
    if (!state.isAuthenticated) return;

    // Tombol Kelola Akun (Khusus Bendahara/Admin)
    if (state.loggedInRole === 'admin') {
      const manageBtn = document.createElement('button');
      manageBtn.id = 'btn-manage-users';
      manageBtn.type = 'button';
      manageBtn.title = 'Kelola Akun Login Anggota';
      manageBtn.className =
        'inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 ring-1 ring-slate-200/80 transition-colors hover:bg-slate-200';
      manageBtn.innerHTML = `<i data-lucide="users" class="h-4 w-4"></i><span class="hidden md:inline">Akun</span>`;
      manageBtn.addEventListener('click', openManageUsersModal);
      logoutBtn.parentElement.insertBefore(manageBtn, logoutBtn);
    }

    // Tombol Ganti Password (Semua User)
    const pwdBtn = document.createElement('button');
    pwdBtn.id = 'btn-change-password';
    pwdBtn.type = 'button';
    pwdBtn.title = 'Ganti Password';
    pwdBtn.className =
      'inline-flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-600 ring-1 ring-slate-200/80 transition-colors hover:bg-slate-200 hover:text-slate-900';
    pwdBtn.innerHTML = `<i data-lucide="key-round" class="h-4 w-4"></i>`;
    pwdBtn.addEventListener('click', openChangePasswordModal);
    logoutBtn.parentElement.insertBefore(pwdBtn, logoutBtn);

    if (window.lucide) window.lucide.createIcons({ root: logoutBtn.parentElement });
  }

  function createOverlay(id, contentHtml) {
    removeOverlay(id);
    const wrap = document.createElement('div');
    wrap.id = id;
    wrap.className =
      'fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[2px] no-print';
    wrap.innerHTML = contentHtml;
    wrap.addEventListener('click', e => {
      if (e.target === wrap) removeOverlay(id);
    });
    document.body.appendChild(wrap);
    if (window.lucide) window.lucide.createIcons({ root: wrap });
    return wrap;
  }

  function removeOverlay(id) {
    const el = document.getElementById(id);
    if (el) el.remove();
  }

  // --- MODAL 1: GANTI PASSWORD ---
  function openChangePasswordModal() {
    const modal = createOverlay(
      'modal-change-password',
      `
      <div class="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl ring-1 ring-slate-200">
        <div class="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h3 class="text-base font-bold text-slate-900">Ganti Password</h3>
            <p class="text-xs text-slate-500">Perbarui kata sandi akun Anda di database</p>
          </div>
          <button type="button" data-close-modal class="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700">
            <i data-lucide="x" class="h-5 w-5"></i>
          </button>
        </div>
        <form id="form-change-password" class="mt-4 space-y-3.5">
          <div>
            <label class="mb-1 block text-xs font-semibold text-slate-700">Password Lama</label>
            <input type="password" name="oldPassword" required class="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none" placeholder="Masukkan password saat ini" />
          </div>
          <div>
            <label class="mb-1 block text-xs font-semibold text-slate-700">Password Baru (min. 6 karakter)</label>
            <input type="password" name="newPassword" minlength="6" required class="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none" placeholder="Masukkan password baru" />
          </div>
          <div>
            <label class="mb-1 block text-xs font-semibold text-slate-700">Ulangi Password Baru</label>
            <input type="password" name="confirmPassword" minlength="6" required class="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none" placeholder="Ketik ulang password baru" />
          </div>
          <div class="flex justify-end gap-2 pt-2">
            <button type="button" data-close-modal class="rounded-xl bg-slate-100 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-200">Batal</button>
            <button type="submit" id="btn-submit-pwd" class="rounded-xl bg-emerald-600 px-5 py-2 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-60">Simpan Password</button>
          </div>
        </form>
      </div>
      `
    );

    modal.querySelectorAll('[data-close-modal]').forEach(btn =>
      btn.addEventListener('click', () => removeOverlay('modal-change-password'))
    );

    modal.querySelector('#form-change-password').addEventListener('submit', async e => {
      e.preventDefault();
      const form = e.target;
      const oldPassword = form.oldPassword.value;
      const newPassword = form.newPassword.value;
      const confirmPassword = form.confirmPassword.value;

      if (newPassword !== confirmPassword) {
        window.Store.showToast('Konfirmasi password baru tidak cocok.', 'error');
        return;
      }

      const btn = form.querySelector('#btn-submit-pwd');
      btn.disabled = true;
      btn.textContent = 'Menyimpan...';

      try {
        await window.API.changePassword(oldPassword, newPassword);
        window.Store.showToast('Password berhasil diubah!');
        removeOverlay('modal-change-password');
      } catch (err) {
        window.Store.showToast(err.message || 'Gagal mengganti password.', 'error');
      } finally {
        btn.disabled = false;
        btn.textContent = 'Simpan Password';
      }
    });
  }

  // --- MODAL 2: KELOLA & RESET AKUN ANGGOTA (KHUSUS BENDAHARA) ---
  function openManageUsersModal() {
    const { state } = window.Store;
    const { escapeHtml } = window.Utils;
    const memberOptions = state.members
      .map(m => `<option value="${escapeHtml(m.id)}">${escapeHtml(m.id)} — ${escapeHtml(m.nama)}</option>`)
      .join('');

    const usersRows = (state.users || [])
      .map(
        u => `
        <tr class="border-t border-slate-100 text-xs">
          <td class="px-3 py-2 font-semibold text-slate-800">${escapeHtml(u.username)}</td>
          <td class="px-3 py-2 text-slate-600">${escapeHtml(u.namaLengkap || '-')}</td>
          <td class="px-3 py-2">
            <span class="rounded-full px-2 py-0.5 text-[10px] font-bold ${
              u.role === 'admin' ? 'bg-emerald-50 text-emerald-700' : 'bg-sky-50 text-sky-700'
            }">${u.role === 'admin' ? 'Bendahara' : 'Anggota'}</span>
          </td>
          <td class="px-3 py-2 text-slate-500">${escapeHtml(u.status || 'Aktif')}</td>
        </tr>`
      )
      .join('');

    const modal = createOverlay(
      'modal-manage-users',
      `
      <div class="w-full max-w-2xl rounded-2xl bg-white p-6 shadow-2xl ring-1 ring-slate-200 max-h-[90vh] overflow-y-auto">
        <div class="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h3 class="text-base font-bold text-slate-900">Kelola Akun Login</h3>
            <p class="text-xs text-slate-500">Buat akun baru atau reset password anggota di sheet Users</p>
          </div>
          <button type="button" data-close-modal class="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700">
            <i data-lucide="x" class="h-5 w-5"></i>
          </button>
        </div>

        <form id="form-upsert-user" class="mt-4 grid grid-cols-1 gap-3 rounded-xl bg-slate-50 p-4 sm:grid-cols-2">
          <div>
            <label class="mb-1 block text-xs font-semibold text-slate-700">Pilih Anggota</label>
            <select name="memberId" class="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none">
              <option value="">-- Khusus Admin / Bendahara --</option>
              ${memberOptions}
            </select>
          </div>
          <div>
            <label class="mb-1 block text-xs font-semibold text-slate-700">Peran (Role)</label>
            <select name="role" class="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none">
              <option value="member">Anggota</option>
              <option value="admin">Bendahara (Admin)</option>
            </select>
          </div>
          <div>
            <label class="mb-1 block text-xs font-semibold text-slate-700">Username Login</label>
            <input type="text" name="username" required placeholder="mis. budi atau agt001" class="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none" />
          </div>
          <div>
            <label class="mb-1 block text-xs font-semibold text-slate-700">Password Baru</label>
            <input type="password" name="password" minlength="6" required placeholder="min. 6 karakter" class="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none" />
          </div>
          <div class="sm:col-span-2 flex justify-end gap-2 pt-1">
            <button type="submit" id="btn-submit-user" class="rounded-xl bg-emerald-600 px-5 py-2 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-60">
              Simpan / Reset Akun
            </button>
          </div>
        </form>

        <div class="mt-5">
          <h4 class="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">Akun Terdaftar (${(state.users || []).length})</h4>
          <div class="overflow-x-auto rounded-xl border border-slate-200">
            <table class="w-full text-left">
              <thead class="bg-slate-50 text-[11px] font-bold uppercase text-slate-500">
                <tr>
                  <th class="px-3 py-2">Username</th>
                  <th class="px-3 py-2">Nama</th>
                  <th class="px-3 py-2">Peran</th>
                  <th class="px-3 py-2">Status</th>
                </tr>
              </thead>
              <tbody>${usersRows || '<tr><td colspan="4" class="px-3 py-4 text-center text-xs text-slate-400">Belum ada data akun.</td></tr>'}</tbody>
            </table>
          </div>
        </div>
      </div>
      `
    );

    modal.querySelectorAll('[data-close-modal]').forEach(btn =>
      btn.addEventListener('click', () => removeOverlay('modal-manage-users'))
    );

    modal.querySelector('#form-upsert-user').addEventListener('submit', async e => {
      e.preventDefault();
      const form = e.target;
      const memberId = form.memberId.value;
      const role = form.role.value;
      const username = form.username.value.trim().toLowerCase();
      const password = form.password.value;
      const member = state.members.find(m => m.id === memberId);
      const namaLengkap = member ? member.nama : username;

      const btn = form.querySelector('#btn-submit-user');
      btn.disabled = true;
      btn.textContent = 'Menyimpan...';

      try {
        const res = await window.API.upsertUser({
          username,
          password,
          role,
          memberId: role === 'admin' ? '' : memberId,
          namaLengkap,
          status: 'Aktif',
        });
        if (res && res.data) {
          const existsIdx = (state.users || []).findIndex(u => u.username === res.data.username);
          if (existsIdx >= 0) state.users[existsIdx] = res.data;
          else state.users = [...(state.users || []), res.data];
        }
        window.Store.showToast(`Akun "${username}" berhasil disimpan!`);
        removeOverlay('modal-manage-users');
        openManageUsersModal();
      } catch (err) {
        window.Store.showToast(err.message || 'Gagal menyimpan akun.', 'error');
      } finally {
        btn.disabled = false;
        btn.textContent = 'Simpan / Reset Akun';
      }
    });
  }

  // Pantau header agar tombol otomatis muncul setelah renderApp() selesai
  const observer = new MutationObserver(() => injectButtonsIntoHeader());
  document.addEventListener('DOMContentLoaded', () => {
    const appEl = document.getElementById('app');
    if (appEl) observer.observe(appEl, { childList: true, subtree: true });
    injectButtonsIntoHeader();
  });

  return { openChangePasswordModal, openManageUsersModal };
})();