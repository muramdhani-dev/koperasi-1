/**
 * Helper Utility: Format Rupiah, Tanggal, Inisial, ID Generator, Sanitasi HTML & Export CSV
 */
window.Utils = {
  formatRupiah(angka) {
    const num = Number(angka) || 0;
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(num);
  },

  formatDate(dateStr) {
    if (!dateStr) return '-';
    const d = new Date(dateStr);
    if (Number.isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  },

  getInitials(name = '') {
    return String(name)
      .replace(/(dr\.|Ns\.|Bidan|,\s*S\.Farm)/gi, '')
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map(w => (w[0] ? w[0].toUpperCase() : ''))
      .join('');
  },

  emptyYearChecklist() {
    return Array(12).fill(false);
  },

  getNextPrefixedId(items, prefix, startAt = 1, padLength = 3) {
    const regex = new RegExp(`^${prefix}-(\\d+)$`);
    const maxNum = (items || []).reduce((max, item) => {
      const match = regex.exec(item.id || '');
      return match ? Math.max(max, Number(match[1])) : max;
    }, startAt - 1);
    return `${prefix}-${String(maxNum + 1).padStart(padLength, '0')}`;
  },

  todayISO() {
    return new Date().toISOString().split('T')[0];
  },

  escapeHtml(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  },

  sanitizeCsvCell(value) {
    const str = String(value ?? '');
    if (/^[=+\-@\t\r]/.test(str)) {
      return `'${str}`;
    }
    return str;
  },

  downloadRecapCsv(recapData) {
    const header = [
      'ID Anggota',
      'Nama Anggota',
      'Unit',
      'Simpanan Wajib',
      'Cicilan Aktif',
      'Cicilan Dadakan',
      'Tagihan Jajan',
      'Admin',
      'Total Tagihan',
    ];
    const rows = (recapData.items || []).map(item => [
      this.sanitizeCsvCell(item.memberId),
      `"${this.sanitizeCsvCell(item.nama).replace(/"/g, '""')}"`,
      `"${this.sanitizeCsvCell(item.unit || '').replace(/"/g, '""')}"`,
      item.wajib,
      item.cicilan,
      item.dadakan,
      item.jajan,
      item.admin,
      item.total,
    ]);
    const csvContent =
      '\uFEFF' + [header.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Rekapan_Koperasi_${(recapData.label || 'Bulan').replace(/\s+/g, '_')}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  },
};
