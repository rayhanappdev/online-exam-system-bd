import { escapeHtml } from '../utils/dom.js';

export function barChart(rows, { labelKey = 'label', valueKey = 'count' } = {}) {
  const max = Math.max(1, ...rows.map((r) => r[valueKey]));
  return rows.map((row) => `
    <div class="bar-row">
      <span>${escapeHtml(row[labelKey])}</span>
      <div class="bar-track"><div class="bar-fill" style="width:${Math.round(row[valueKey] / max * 100)}%"></div></div>
      <strong>${row[valueKey]}</strong>
    </div>`).join('');
}

const COLORS = ['#047857', '#d97706', '#0f766e', '#65a30d', '#b45309', '#334155'];
export function donutChart(rows, { labelKey = 'category', valueKey = 'attempts' } = {}) {
  const total = rows.reduce((sum, r) => sum + r[valueKey], 0) || 1;
  const radius = 70; const circumference = 2 * Math.PI * radius;
  let offset = 0;
  const segments = rows.map((row, i) => {
    const fraction = row[valueKey] / total;
    const dash = fraction * circumference;
    const segment = `<circle cx="90" cy="90" r="${radius}" fill="none" stroke="${COLORS[i % COLORS.length]}"
      stroke-width="26" stroke-dasharray="${dash} ${circumference - dash}"
      stroke-dashoffset="${-offset}" transform="rotate(-90 90 90)"/>`;
    offset += dash;
    return segment;
  }).join('');
  const legend = rows.map((row, i) => `
    <span><i style="background:${COLORS[i % COLORS.length]}"></i>${escapeHtml(row[labelKey])} — ${row[valueKey]}</span>`).join('');
  return `<div class="donut-wrap">
    <svg width="180" height="180" viewBox="0 0 180 180" role="img" aria-label="Category chart">${segments}
      <text x="90" y="86" text-anchor="middle" font-size="26" font-weight="800" fill="currentColor">${total}</text>
      <text x="90" y="108" text-anchor="middle" font-size="12" fill="currentColor" opacity=".6">attempts</text>
    </svg>
    <div class="donut-legend">${legend}</div>
  </div>`;
}

export function progressRing(percentage, size = 150) {
  const radius = 62; const circumference = 2 * Math.PI * radius;
  const filled = Math.min(100, Math.max(0, percentage)) / 100 * circumference;
  return `<svg width="${size}" height="${size}" viewBox="0 0 150 150" role="img" aria-label="Score ${percentage}%">
    <circle cx="75" cy="75" r="${radius}" fill="none" stroke="var(--surface-2)" stroke-width="14"/>
    <circle class="progress-ring" cx="75" cy="75" r="${radius}" fill="none" stroke="var(--brand-2)"
      stroke-width="14" stroke-linecap="round" stroke-dasharray="${filled} ${circumference}"
      style="transform-origin:center"/>
    <text x="75" y="72" text-anchor="middle" font-size="30" font-weight="800" fill="currentColor">${percentage}%</text>
    <text x="75" y="94" text-anchor="middle" font-size="12" fill="currentColor" opacity=".6">score</text>
  </svg>`;
}
