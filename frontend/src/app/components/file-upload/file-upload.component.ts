import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SalesService } from '../../services/sales.service';

@Component({
  selector: 'app-file-upload',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './file-upload.component.html',
  styleUrl: './file-upload.component.css',
})
export class FileUploadComponent {
  @Output() uploaded = new EventEmitter<string>();

  selectedFile: File | null = null;
  uploading = false;
  errorMessage = '';
  successMessage = '';

  constructor(private salesService: SalesService) {}

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.selectedFile = input.files?.[0] ?? null;
    this.errorMessage = '';
    this.successMessage = '';
  }

  upload(): void {
    if (!this.selectedFile) {
      this.errorMessage = 'Please choose an Excel file first.';
      return;
    }

    this.uploading = true;
    this.errorMessage = '';
    this.successMessage = '';

    this.salesService.uploadFile(this.selectedFile).subscribe({
      next: (result) => {
        this.uploading = false;
        this.successMessage = `Uploaded "${this.selectedFile?.name}" — ${result.rowsInserted} rows processed.`;
        this.uploaded.emit(result.batchId);
      },
      error: (err) => {
        this.uploading = false;
        this.errorMessage = err?.error?.error || 'Upload failed. Is the backend running?';
      },
    });
  }
}
