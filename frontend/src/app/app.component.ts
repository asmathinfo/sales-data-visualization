import { Component, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { FileUploadComponent } from './components/file-upload/file-upload.component';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { BatchListComponent } from './components/batch-list/batch-list.component';
import { SalesTableComponent } from './components/sales-table/sales-table.component';
import { ProductInsightsComponent } from './components/product-insights/product-insights.component';
import { ActivityLogComponent } from './components/activity-log/activity-log.component';
import { LoginComponent } from './components/login/login.component';
import { AuthService } from './services/auth.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    RouterOutlet,
    FileUploadComponent,
    DashboardComponent,
    BatchListComponent,
    SalesTableComponent,
    ProductInsightsComponent,
    ActivityLogComponent,
    LoginComponent,
  ],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
})
export class AppComponent {
  title = 'Sales Data Visualization';
  currentBatchId: string | null = null;

  @ViewChild(BatchListComponent) batchList?: BatchListComponent;

  constructor(public authService: AuthService) {}

  onUploaded(batchId: string): void {
    this.currentBatchId = batchId;
    this.batchList?.refresh();
  }

  onBatchSelected(batchId: string | null): void {
    this.currentBatchId = batchId;
  }

  logout(): void {
    this.authService.logout();
    this.currentBatchId = null;
  }
}
