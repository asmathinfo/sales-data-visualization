import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ProductInsight, SalesSummary, UploadBatch, UploadResult } from '../models/sales-summary.model';

@Injectable({ providedIn: 'root' })
export class SalesService {
  private readonly apiUrl = 'http://localhost:5000/api';

  constructor(private http: HttpClient) {}

  uploadFile(file: File): Observable<UploadResult> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post<UploadResult>(`${this.apiUrl}/upload`, formData);
  }

  getSummary(batchId?: string): Observable<SalesSummary> {
    const params = batchId ? `?batchId=${batchId}` : '';
    return this.http.get<SalesSummary>(`${this.apiUrl}/sales/summary${params}`);
  }

  getBatches(): Observable<UploadBatch[]> {
    return this.http.get<UploadBatch[]>(`${this.apiUrl}/sales/batches`);
  }

  getProductInsights(batchId?: string): Observable<ProductInsight[]> {
    const params = batchId ? `?batchId=${batchId}` : '';
    return this.http.get<ProductInsight[]>(`${this.apiUrl}/sales/product-insights${params}`);
  }

  getSales(batchId?: string, page = 1, limit = 10) {
    const params = new URLSearchParams({ page: String(page), limit: String(limit) });
    if (batchId) params.set('batchId', batchId);
    return this.http.get<{ items: any[]; total: number; page: number; limit: number }>(
      `${this.apiUrl}/sales?${params.toString()}`
    );
  }
}
