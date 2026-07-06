import { Component, inject, input, output, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RequirementService } from '../../../core/services/requirement.service';
import { ValidationService, ValidationSessionResponse } from '../../../core/services/validation.service';
import { Requirement } from '../../../core/models';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatChipsModule } from '@angular/material/chips';
import { MatSnackBar } from '@angular/material/snack-bar';

@Component({
  selector: 'app-validation-wizard-setup',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatInputModule,
    MatCheckboxModule,
    MatChipsModule
  ],
  templateUrl: './validation-wizard-setup.html',
  styleUrl: './validation-wizard-setup.css'
})
export class ValidationWizardSetupComponent implements OnInit {
  projectId = input.required<string>();
  sessionCreated = output<string>();
  goBack = output<void>();

  private reqService = inject(RequirementService);
  private valService = inject(ValidationService);
  private snackBar = inject(MatSnackBar);

  requirements = signal<Requirement[]>([]);
  selectedReqIds = signal<Set<string>>(new Set());
  lockedReqIds = signal<Set<string>>(new Set());

  newEmail = '';
  reviewers = signal<string[]>([]);

  isLoading = signal(false);

  ngOnInit() {
    this.reqService.getRequirements(this.projectId()).subscribe({
      next: (res) => {
        if (res.success && res.data) {
          this.requirements.set(res.data.content);
        }
      }
    });

    this.valService.listSessions(this.projectId()).subscribe({
      next: (res) => {
        if (res.success && res.data) {
          const locked = new Set<string>();
          (res.data as ValidationSessionResponse[]).forEach(session => {
            if (session.estado !== 'COMPLETED') {
              session.requisitos.forEach(r => locked.add(r.requisitoId));
            }
          });
          this.lockedReqIds.set(locked);
        }
      }
    });
  }

  isLocked(id: string): boolean {
    if (this.lockedReqIds().has(id)) return true;
    const req = this.requirements().find(r => r.id === id);
    return req?.estado === 'VALIDADO';
  }

  toggleSelection(id: string) {
    if (this.isLocked(id)) return;
    const current = new Set(this.selectedReqIds());
    if (current.has(id)) {
      current.delete(id);
    } else {
      current.add(id);
    }
    this.selectedReqIds.set(current);
  }

  selectAll() {
    const available = this.requirements().filter(r => !this.isLocked(r.id));
    if (this.selectedReqIds().size === available.length && available.length > 0) {
      this.selectedReqIds.set(new Set());
    } else {
      this.selectedReqIds.set(new Set(available.map(r => r.id)));
    }
  }

  addReviewer() {
    if (this.newEmail && this.newEmail.includes('@')) {
      this.reviewers.update(r => [...r, this.newEmail]);
      this.newEmail = '';
    }
  }

  removeReviewer(email: string) {
    this.reviewers.update(r => r.filter(e => e !== email));
  }

  createSession() {
    if (this.selectedReqIds().size === 0) {
      this.snackBar.open('Selecciona al menos un requisito', 'Cerrar', { duration: 3000 });
      return;
    }
    this.isLoading.set(true);
    this.valService.createSession(this.projectId(), {
      requisitoIds: Array.from(this.selectedReqIds()),
      correosReviewers: this.reviewers()
    }).subscribe({
      next: (res) => {
        this.isLoading.set(false);
        if (res.success && res.data) {
          this.snackBar.open('Sesion creada', 'Cerrar', { duration: 3000 });
          this.sessionCreated.emit(res.data.id);
        }
      },
      error: (err) => {
        this.isLoading.set(false);
        const msg = err?.error?.message || 'Error al crear la sesion';
        this.snackBar.open(msg, 'Cerrar', { duration: 5000 });
      }
    });
  }

  onGoBack() {
    this.goBack.emit();
  }
}
