/**
 * Komponen UI Reusable: Toast, Unit Filter Pills, Progress Bar, Avatar, Unit Badge
 */
window.Components = {
  renderToast() {
    const root = document.getElementById('toast-root');
    if (!root) return;
    const { toast } = window.Store.state;
    if (!toast) {
      root.innerHTML = '';
      return;
    }
    const isError = toast.type === 'error';
    root.innerHTML = `
      <div class="fixed bottom-5 right-5 z-[60] flex items-center gap-2.5 rounded-2xl px-5 py-3 text-sm font-medium text-white shadow-xl animate-toast-up ${
        isError ? 'bg-rose-600' : 'bg-slate-900'
      }">
        <i data-lucide="${isError ? 'alert-circle' : 'check-circle-2'}" class="h-5 w-5 ${
          isError ? 'text-rose-200' : 'text-emerald-400'
        }"></i>
        <span>${window.Utils.escapeHtml(toast.msg)}</span>
      </div>
    `;
    if (window.lucide) window.lucide.createIcons();
  },

  unitFilterPills() {
    const { UNITS } = window.APP_CONFIG;
    const { selectedUnit } = window.Store.state;
    const allUnits = ['Semua', ...UNITS];
    return `
      <div class="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
        ${allUnits
          .map(unit => {
            const active = selectedUnit === unit;
            return `
              <button
                type="button"
                data-action="select-unit"
                data-unit="${window.Utils.escapeHtml(unit)}"
                class="shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                  active
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50 hover:text-slate-900'
                }"
              >
                ${window.Utils.escapeHtml(unit)}
              </button>
            `;
          })
          .join('')}
      </div>
    `;
  },

  progressBar(percent, heightClass = 'h-1.5') {
    const safePct = Math.max(0, Math.min(100, Math.round(percent || 0)));
    return `
      <div class="${heightClass} w-full overflow-hidden rounded-full bg-slate-200">
        <div class="h-full rounded-full bg-emerald-500 transition-all" style="width: ${safePct}%"></div>
      </div>
    `;
  },

  unitBadge(unit) {
    const { UNIT_BADGE_COLORS } = window.APP_CONFIG;
    const color = UNIT_BADGE_COLORS[unit] || 'bg-slate-100 text-slate-700 ring-slate-200';
    return `<span class="inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${color}">${window.Utils.escapeHtml(unit)}</span>`;
  },

  avatar(name, idx = 0, sizeClass = 'h-10 w-10 text-xs') {
    const { AVATAR_COLORS } = window.APP_CONFIG;
    const color = AVATAR_COLORS[idx % AVATAR_COLORS.length];
    return `
      <div class="flex ${sizeClass} shrink-0 items-center justify-center rounded-full font-bold ${color}">
        ${window.Utils.escapeHtml(window.Utils.getInitials(name))}
      </div>
    `;
  },
};
