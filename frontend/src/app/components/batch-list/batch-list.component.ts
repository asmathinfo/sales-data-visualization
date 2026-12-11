import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SalesService } from '../../services/sales.service';
import { UploadBatch } from '../../models/sales-summary.model';

@Component({
  selector: 'app-batch-list',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './batch-list.component.html',
  styleUrl: './batch-list.component.css',
})
export class BatchListComponent implements OnInit {
  @Input() selectedBatchId: string | null = null;
  @Output() selected = new EventEmitter<string | null>();

  batches: UploadBatch[] = [];

  constructor(private salesService: SalesService) {}

  ngOnInit(): void {
    this.refresh();
  }

  refresh(): void {
    this.salesService.getBatches().subscribe({
      next: (batches) => (this.batches = batches),
      error: () => (this.batches = []),
    });
  }

  select(batchId: string | null): void {
    this.selectedBatchId = batchId;
    this.selected.emit(batchId);
  }
}
