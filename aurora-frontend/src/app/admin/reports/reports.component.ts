
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ReportService } from '../../services/report.service';

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './reports.component.html',
  styleUrls: ['./reports.component.css']
})
export class ReportsComponent implements OnInit {
  loading = true;
  error = '';

  totalRevenue = 0;
  totalCount = 0;
  futureRevenue = 0;
  revenueByStaff: any[] = [];
  futureByDate: any[] = [];
  appointmentRevenue: any[] = [];
  availableMonths: string[] = [];
  selectedMonth = '';
  serviceRevenue: Array<{ label: string; revenue: number; count: number; percent: number }> = [];
  pieGradient = '';
  pieLegend: Array<{ label: string; percent: number; color: string }> = [];
  staffPieGradient = '';
  staffPieLegend: Array<{ label: string; percent: number; color: string }> = [];
  futurePieGradient = '';
  futurePieLegend: Array<{ label: string; percent: number; color: string }> = [];

  constructor(private reportService: ReportService) {}

  ngOnInit() {
    this.selectedMonth = this.getCurrentMonth();
    this.loadReport();
  }

  loadReport() {
    this.loading = true;
    this.error = '';
    this.reportService.getRevenueReport(this.selectedMonth || undefined).subscribe({
      next: (data) => {
        this.totalRevenue = data.totalRevenue || 0;
        this.totalCount = data.totalCount || 0;
        this.futureRevenue = data.futureRevenue || 0;
        this.revenueByStaff = data.revenueByStaff || [];
        this.futureByDate = data.futureByDate || [];
        this.appointmentRevenue = data.appointmentRevenue || [];
        this.availableMonths = data.availableMonths || [];
        this.buildCharts();
        if (this.selectedMonth && !this.availableMonths.includes(this.selectedMonth)) {
          if (this.availableMonths.length) {
            this.selectedMonth = this.availableMonths[this.availableMonths.length - 1];
            this.loadReport();
            return;
          }
          this.selectedMonth = '';
        }
        this.loading = false;
      },
      error: () => {
        this.error = 'Nem sikerült betölteni a bevételi riportot.';
        this.loading = false;
      }
    });
  }

  onMonthChange() {
    this.loadReport();
  }


  formatMonthLabel(month: string) {
    const [y, m] = month.split('-').map(Number);
    if (!y || !m) return month;
    const date = new Date(y, m - 1, 1);
    return date.toLocaleDateString('hu-HU', { year: 'numeric', month: 'long' });
  }

  exportCsv() {
    const rows = [
      ['Dtum', 'Id', 'Szolgltats', 'Szakember', 'Vendg', 'Sttusz', 'r', 'Elleg', 'Fizetve', 'Fizets', 'Bevtel'],
      ...this.appointmentRevenue.map(r => [
        r.date,
        r.time,
        r.serviceLabel,
        r.staffName,
        r.clientName,
        r.status,
        String(r.price ?? 0),
        String(r.depositAmount ?? ''),
        String(r.paidAmount ?? ''),
        String(r.paymentMethod ?? ''),
        String(r.revenue ?? 0)
      ])
    ];

    const bom = '﻿';
    const csv = bom + rows.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(';')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const suffix = this.selectedMonth ? this.selectedMonth : 'osszes';
    link.setAttribute('href', url);
    link.setAttribute('download', `bevetel_${suffix}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  private getCurrentMonth() {
    const now = new Date();
    const yyyy = now.getFullYear();
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    return `${yyyy}-${mm}`;
  }

  private buildCharts() {
    this.buildServiceRevenue();
    this.buildStaffRevenuePie();
    this.buildFutureRevenuePie();
  }

  private buildServiceRevenue() {
    const map = new Map<string, { revenue: number; count: number }>();
    for (const row of this.appointmentRevenue || []) {
      const label = row.serviceLabel || 'Ismeretlen';
      const revenue = Number(row.revenue ?? 0);
      const entry = map.get(label) || { revenue: 0, count: 0 };
      entry.revenue += revenue;
      entry.count += 1;
      map.set(label, entry);
    }
    const total = Array.from(map.values()).reduce((sum, v) => sum + v.revenue, 0) || 0;
    this.serviceRevenue = Array.from(map.entries())
      .map(([label, v]) => ({
        label,
        revenue: v.revenue,
        count: v.count,
        percent: total ? Math.round((v.revenue / total) * 100) : 0
      }))
      .sort((a, b) => b.revenue - a.revenue);

    this.buildPieLegend();
  }

  private buildPieLegend() {
    const colors = ['#915d5d', '#cda4aa', '#8bbf9a', '#d5b4a8', '#7a4b4b', '#b87b7b'];
    const top = this.serviceRevenue.slice(0, 6);
    const restPercent = Math.max(0, 100 - top.reduce((sum, r) => sum + r.percent, 0));
    const legend = top.map((r, i) => ({
      label: r.label,
      percent: r.percent,
      color: colors[i % colors.length]
    }));
    if (restPercent > 0) {
      legend.push({ label: 'Egyéb', percent: restPercent, color: '#e0e0e0' });
    }
    this.pieLegend = legend.filter(l => l.percent > 0);

    let start = 0;
    const stops = this.pieLegend.map(item => {
      const end = start + item.percent;
      const seg = `${item.color} ${start}% ${end}%`;
      start = end;
      return seg;
    });
    this.pieGradient = this.pieLegend.length ? `conic-gradient(${stops.join(', ')})` : '';
  }

  private buildStaffRevenuePie() {
    const map = new Map<string, number>();
    for (const row of this.revenueByStaff || []) {
      const label = row.staffName || 'Ismeretlen';
      map.set(label, (map.get(label) || 0) + Number(row.revenue ?? 0));
    }
    this.applyPie(map, (legend, gradient) => {
      this.staffPieLegend = legend;
      this.staffPieGradient = gradient;
    });
  }

  private buildFutureRevenuePie() {
    const map = new Map<string, number>();
    for (const row of this.futureByDate || []) {
      const label = row.date || 'Ismeretlen';
      map.set(label, (map.get(label) || 0) + Number(row.revenue ?? 0));
    }
    this.applyPie(map, (legend, gradient) => {
      this.futurePieLegend = legend;
      this.futurePieGradient = gradient;
    });
  }

  private applyPie(map: Map<string, number>, assign: (legend: Array<{ label: string; percent: number; color: string }>, gradient: string) => void) {
    const colors = ['#915d5d', '#cda4aa', '#8bbf9a', '#d5b4a8', '#7a4b4b', '#b87b7b'];
    const rows = Array.from(map.entries())
      .map(([label, value]) => ({ label, value }))
      .filter(r => r.value > 0)
      .sort((a, b) => b.value - a.value);

    const total = rows.reduce((sum, r) => sum + r.value, 0);
    const top = rows.slice(0, 6);
    const restPercent = Math.max(0, 100 - top.reduce((sum, r) => sum + Math.round((r.value / total) * 100), 0));
    const legend = top.map((r, i) => ({
      label: r.label,
      percent: total ? Math.round((r.value / total) * 100) : 0,
      color: colors[i % colors.length]
    }));
    if (restPercent > 0) {
      legend.push({ label: 'Egyéb', percent: restPercent, color: '#e0e0e0' });
    }
    const filtered = legend.filter(l => l.percent > 0);

    let start = 0;
    const stops = filtered.map(item => {
      const end = start + item.percent;
      const seg = `${item.color} ${start}% ${end}%`;
      start = end;
      return seg;
    });
    assign(filtered, filtered.length ? `conic-gradient(${stops.join(', ')})` : '');
  }

  topServicesByRevenue(limit = 3) {
    return this.serviceRevenue.slice(0, limit);
  }

}