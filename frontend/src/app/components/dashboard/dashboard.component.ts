import { Component, Input, OnChanges, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration, ChartData } from 'chart.js';
import { SalesService } from '../../services/sales.service';
import { SalesSummary } from '../../models/sales-summary.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, BaseChartDirective],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css',
})
export class DashboardComponent implements OnInit, OnChanges {
  @Input() batchId: string | null = null;

  summary: SalesSummary | null = null;
  loading = false;
  errorMessage = '';

  monthlyChartData: ChartData<'line'> = { labels: [], datasets: [] };
  productChartData: ChartData<'bar'> = { labels: [], datasets: [] };
  categoryChartData: ChartData<'pie'> = { labels: [], datasets: [] };
  regionChartData: ChartData<'bar'> = { labels: [], datasets: [] };

  readonly lineOptions: ChartConfiguration<'line'>['options'] = { responsive: true, maintainAspectRatio: false };
  readonly barOptions: ChartConfiguration<'bar'>['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    indexAxis: 'y',
  };
  readonly pieOptions: ChartConfiguration<'pie'>['options'] = { responsive: true, maintainAspectRatio: false };

  private readonly palette = ['#4f46e5', '#06b6d4', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

  constructor(private salesService: SalesService) {}

  ngOnInit(): void {
    this.loadSummary();
  }

  ngOnChanges(): void {
    this.loadSummary();
  }

  loadSummary(): void {
    this.loading = true;
    this.errorMessage = '';
    this.salesService.getSummary(this.batchId ?? undefined).subscribe({
      next: (summary) => {
        this.summary = summary;
        this.buildCharts(summary);
        this.loading = false;
      },
      error: (err) => {
        this.loading = false;
        this.errorMessage = err?.error?.error || 'Could not load sales data. Is the backend running?';
      },
    });
  }

  private buildCharts(summary: SalesSummary): void {
    this.monthlyChartData = {
      labels: summary.byMonth.map((m) => m._id),
      datasets: [
        {
          label: 'Revenue',
          data: summary.byMonth.map((m) => m.total),
          borderColor: this.palette[0],
          backgroundColor: 'rgba(79, 70, 229, 0.15)',
          tension: 0.3,
          fill: true,
        },
      ],
    };

    this.productChartData = {
      labels: summary.byProduct.map((p) => p._id || 'Unknown'),
      datasets: [{ label: 'Revenue', data: summary.byProduct.map((p) => p.total), backgroundColor: this.palette[1] }],
    };

    this.categoryChartData = {
      labels: summary.byCategory.map((c) => c._id || 'Unknown'),
      datasets: [{ data: summary.byCategory.map((c) => c.total), backgroundColor: this.palette }],
    };

    this.regionChartData = {
      labels: summary.byRegion.map((r) => r._id || 'Unknown'),
      datasets: [{ label: 'Revenue', data: summary.byRegion.map((r) => r.total), backgroundColor: this.palette[2] }],
    };
  }

  get avgOrderValue(): number {
    if (!this.summary || !this.summary.totals.orders) return 0;
    return this.summary.totals.totalRevenue / this.summary.totals.orders;
  }

  get topCategory(): string {
    return this.summary?.byCategory?.[0]?._id || '—';
  }

  get topRegion(): string {
    return this.summary?.byRegion?.[0]?._id || '—';
  }

  get topProduct(): string {
    return this.summary?.byProduct?.[0]?._id || '—';
  }
}
