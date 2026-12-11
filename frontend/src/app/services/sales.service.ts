import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { SalesSummary, UploadResult } from '../models/sales-summary.model';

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
}
