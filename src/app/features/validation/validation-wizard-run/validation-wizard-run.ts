import { Component, inject, input, output, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ValidationService, ValidationSessionResponse, ValidationSessionReqResponse } from '../../../core/services/validation.service';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar } from '@angular/material/snack-bar';

@Component({
  selector: 'app-validation-wizard-run',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatInputModule,
    MatCheckboxModule,
    MatProgressBarModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './validation-wizard-run.html',
  styleUrl: './validation-wizard-run.css'
})
export class ValidationWizardRunComponent implements OnInit {
  sessionId = input.required<string>();
  goBack = output<void>();
  sessionCompleted = output<void>();

  private valService = inject(ValidationService);
  private snackBar = inject(MatSnackBar);

  session = signal<ValidationSessionResponse | null>(null);
  selectedReq = signal<ValidationSessionReqResponse | null>(null);

  criteriaChecked: boolean[] = [];
  observaciones = '';

  isLoading = signal(true);
  isSubmitting = signal(false);
  showCompletedScreen = signal(false);

  ngOnInit() {
    this.loadSession();
  }

  loadSession() {
    this.isLoading.set(true);
    this.valService.getSession(this.sessionId()).subscribe({
      next: (res) => {
        if (res.success && res.data) {
          this.session.set(res.data);
          const pending = res.data.requisitos.find((r: any) => r.estadoValidacion === 'PENDING');
          if (pending) {
            this.selectRequirement(pending);
          } else if (res.data.requisitos.length > 0) {
            // All done - show completed or first req
            if (res.data.estado === 'COMPLETED') {
              this.showCompletedScreen.set(true);
            }
            this.selectRequirement(res.data.requisitos[0]);
          }
        }
        this.isLoading.set(false);
      },
      error: () => this.isLoading.set(false)
    });
  }

  selectRequirement(req: ValidationSessionReqResponse) {
    this.selectedReq.set(req);
    const isApproved = req.estadoValidacion === 'APPROVED';
    this.criteriaChecked = new Array(req.criteriosAceptacion?.length || 0).fill(isApproved);
    this.observaciones = req.observaciones || '';
  }

  toggleCriteria(index: number, checked: boolean) {
    const newChecked = [...this.criteriaChecked];
    newChecked[index] = checked;
    this.criteriaChecked = newChecked;
  }

  get allCriteriaChecked(): boolean {
    if (!this.selectedReq()?.criteriosAceptacion?.length) return true;
    return this.criteriaChecked.every(c => c);
  }

  get progressPercentage(): number {
    const s = this.session();
    if (!s || s.requisitos.length === 0) return 0;
    const completed = s.requisitos.filter(r => r.estadoValidacion !== 'PENDING').length;
    return Math.round((completed / s.requisitos.length) * 100);
  }

  get currentIndex(): number {
    const s = this.session();
    const sel = this.selectedReq();
    if (!s || !sel) return 0;
    return s.requisitos.findIndex(r => r.requisitoId === sel.requisitoId) + 1;
  }

  submitDecision(decision: 'APPROVED' | 'REJECTED') {
    const req = this.selectedReq();
    if (!req) return;

    if (decision === 'APPROVED' && !this.allCriteriaChecked) {
      this.snackBar.open('Debes marcar todos los criterios de aceptacion para aprobar', 'Cerrar', { duration: 3000 });
      return;
    }

    if (decision === 'REJECTED' && !this.observaciones.trim()) {
      this.snackBar.open('Es obligatorio agregar una observacion para rechazar', 'Cerrar', { duration: 3000 });
      return;
    }

    this.isSubmitting.set(true);
    this.valService.submitDecision(this.sessionId(), req.requisitoId, {
      decision,
      observaciones: this.observaciones
    }).subscribe({
      next: (res) => {
        if (res.success && res.data) {
          this.session.set(res.data);
          this.snackBar.open(decision === 'APPROVED' ? 'Requisito aprobado' : 'Requisito observado', 'Cerrar', { duration: 2000 });

          const pending = res.data.requisitos.find((r: any) => r.estadoValidacion === 'PENDING');
          if (pending) {
            this.selectRequirement(pending);
          } else {
            this.showCompletedScreen.set(true);
          }
        }
        this.isSubmitting.set(false);
      },
      error: () => this.isSubmitting.set(false)
    });
  }

  pauseSession() {
    this.valService.pauseSession(this.sessionId()).subscribe({
      next: () => {
        this.snackBar.open('Sesion pausada. Podras reanudarla desde el historial.', 'Cerrar', { duration: 3000 });
        this.goBack.emit();
      }
    });
  }

  onGoBack() {
    this.goBack.emit();
  }

  onFinish() {
    this.sessionCompleted.emit();
  }
}
