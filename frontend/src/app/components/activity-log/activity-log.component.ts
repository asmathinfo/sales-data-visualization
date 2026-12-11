import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';

interface ActivityLogEntry {
  _id: string;
  viewedAt: string;
  viewedBy: string;
  fileName: string | null;
  signals: { product: string; avgMonthlyUnits: number; growthPct: number | null; fastMover: boolean; recommended: boolean }[];
}

@Component({
  selector: 'app-activity-log',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './activity-log.component.html',
  styleUrl: './activity-log.component.css',
})
export class ActivityLogComponent implements OnInit {
  logs: ActivityLogEntry[] = [];
  open = false;

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.http.get<ActivityLogEntry[]>('http://localhost:5000/api/sales/activity-log').subscribe({
      next: (data) => (this.logs = data),
      error: () => (this.logs = []),
    });
  }

  toggle(): void {
    this.open = !this.open;
    if (this.open) this.load();
  }

  topSignal(entry: ActivityLogEntry) {
    return entry.signals.find((s) => s.recommended) || entry.signals[0];
  }
}
