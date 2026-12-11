import { Component, Input, OnChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SalesService } from '../../services/sales.service';
import { ProductInsight } from '../../models/sales-summary.model';

@Component({
  selector: 'app-product-insights',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './product-insights.component.html',
  styleUrl: './product-insights.component.css',
})
export class ProductInsightsComponent implements OnChanges {
  @Input() batchId: string | null = null;

  insights: ProductInsight[] = [];
  loading = false;

  constructor(private salesService: SalesService) {}

  ngOnChanges(): void {
    this.loading = true;
    this.salesService.getProductInsights(this.batchId ?? undefined).subscribe({
      next: (data) => {
        this.insights = data;
        this.loading = false;
      },
      error: () => {
        this.insights = [];
        this.loading = false;
      },
    });
  }

  get recommended(): ProductInsight | undefined {
    return this.insights.find((i) => i.recommended);
  }
}
