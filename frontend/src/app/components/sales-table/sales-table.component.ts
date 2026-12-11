import { Component, Input, OnChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SalesService } from '../../services/sales.service';

@Component({
  selector: 'app-sales-table',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './sales-table.component.html',
  styleUrl: './sales-table.component.css',
})
export class SalesTableComponent implements OnChanges {
  @Input() batchId: string | null = null;

  rows: any[] = [];
  total = 0;
  page = 1;
  readonly limit = 10;
  loading = false;

  constructor(private salesService: SalesService) {}

  ngOnChanges(): void {
    this.page = 1;
    this.load();
  }

  load(): void {
    this.loading = true;
    this.salesService.getSales(this.batchId ?? undefined, this.page, this.limit).subscribe({
      next: (res) => {
        this.rows = res.items;
        this.total = res.total;
        this.loading = false;
      },
      error: () => {
        this.rows = [];
        this.loading = false;
      },
    });
  }

  get totalPages(): number {
    return Math.max(Math.ceil(this.total / this.limit), 1);
  }

  nextPage(): void {
    if (this.page < this.totalPages) {
      this.page++;
      this.load();
    }
  }

  prevPage(): void {
    if (this.page > 1) {
      this.page--;
      this.load();
    }
  }
}
