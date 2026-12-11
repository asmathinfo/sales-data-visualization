import { Component, ViewChild } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { FileUploadComponent } from './components/file-upload/file-upload.component';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { BatchListComponent } from './components/batch-list/batch-list.component';
import { SalesTableComponent } from './components/sales-table/sales-table.component';
import { ProductInsightsComponent } from './components/product-insights/product-insights.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    RouterOutlet,
    FileUploadComponent,
    DashboardComponent,
    BatchListComponent,
    SalesTableComponent,
    ProductInsightsComponent,
  ],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
})
export class AppComponent {
  title = 'Sales Data Visualization';
  currentBatchId: string | null = null;

  @ViewChild(BatchListComponent) batchList?: BatchListComponent;

  onUploaded(batchId: string): void {
    this.currentBatchId = batchId;
    this.batchList?.refresh();
  }

  onBatchSelected(batchId: string | null): void {
    this.currentBatchId = batchId;
  }
}
