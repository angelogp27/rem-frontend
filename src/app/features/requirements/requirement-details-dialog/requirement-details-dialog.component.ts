import { Component, Inject, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTabsModule } from '@angular/material/tabs';
import { MatDividerModule } from '@angular/material/divider';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatListModule } from '@angular/material/list';
import { Requirement } from '../../../core/models';
import { ChangeRequestService, RequisitoVersionResponse } from '../../../core/services/change-request.service';

export interface RequirementDetailsDialogData {
  requirement: Requirement;
  projectId: string;
}

@Component({
  selector: 'app-requirement-details-dialog',
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    MatTabsModule,
    MatDividerModule,
    MatChipsModule,
    MatProgressSpinnerModule,
    MatListModule,
  ],
  templateUrl: './requirement-details-dialog.component.html',
  styleUrl: './requirement-details-dialog.component.css'
})
export class RequirementDetailsDialogComponent implements OnInit {
  private readonly changeRequestService = inject(ChangeRequestService);

  req!: Requirement;
  readonly history = signal<RequisitoVersionResponse[]>([]);
  readonly isLoadingHistory = signal(true);

  constructor(
    public dialogRef: MatDialogRef<RequirementDetailsDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: RequirementDetailsDialogData
  ) {
    this.req = data.requirement;
  }

  ngOnInit(): void {
    this.loadHistory();
  }

  loadHistory(): void {
    this.isLoadingHistory.set(true);
    this.changeRequestService.getHistory(this.data.projectId, this.req.id).subscribe({
      next: (res) => {
        if (res.success && res.data) {
          this.history.set(res.data);
        }
        this.isLoadingHistory.set(false);
      },
      error: () => {
        this.isLoadingHistory.set(false);
      }
    });
  }

  getPrioridadClass(prio: string): string {
    const map: Record<string, string> = {
      BAJA: 'prio-baja',
      MEDIA: 'prio-media',
      ALTA: 'prio-alta',
      CRITICA: 'prio-critica',
    };
    return map[prio] || '';
  }

  getEstadoClass(estado: string): string {
    const map: Record<string, string> = {
      REGISTRADO: 'chip-registrado',
      EN_ANALISIS: 'chip-analisis',
      VALIDADO: 'chip-validado',
      APROBADO: 'chip-aprobado',
    };
    return map[estado] || '';
  }
}
