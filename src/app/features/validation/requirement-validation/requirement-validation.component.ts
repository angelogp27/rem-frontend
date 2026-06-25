import { Component, inject, signal, input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatInputModule } from '@angular/material/input';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatDividerModule } from '@angular/material/divider';
import { MatListModule } from '@angular/material/list';
import { RequirementService } from '../../../core/services/requirement.service';
import { ValidationService, ComentarioReview, ChecklistValidacion } from '../../../core/services/validation.service';
import { AuthService } from '../../../core/services/auth.service';
import { Requirement } from '../../../core/models';

@Component({
  selector: 'app-requirement-validation',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatCheckboxModule,
    MatInputModule,
    MatDividerModule,
    MatListModule,
  ],
  templateUrl: './requirement-validation.component.html',
  styleUrl: './requirement-validation.component.css',
})
export class RequirementValidationComponent implements OnInit {
  readonly projectId = input.required<string>();

  private readonly reqService = inject(RequirementService);
  private readonly valService = inject(ValidationService);
  private readonly authService = inject(AuthService);
  private readonly snackBar = inject(MatSnackBar);

  readonly requirements = signal<Requirement[]>([]);
  readonly selectedReq = signal<Requirement | null>(null);
  
  readonly reviews = signal<ComentarioReview[]>([]);
  readonly checklist = signal<ChecklistValidacion | null>(null);
  
  readonly isLoadingList = signal(true);
  readonly isLoadingDetails = signal(false);

  newReviewContent = '';
  
  // Checklist local state
  esAtomico = false;
  esTestable = false;
  esFactible = false;
  noAmbiguo = false;
  esCompleto = false;
  observaciones = '';

  ngOnInit(): void {
    this.loadRequirements();
  }

  private loadRequirements(): void {
    this.isLoadingList.set(true);
    this.reqService.getRequirements(this.projectId()).subscribe({
      next: (res) => {
        if (res.success && res.data) {
          this.requirements.set(res.data.content);
        }
        this.isLoadingList.set(false);
      },
      error: () => this.isLoadingList.set(false)
    });
  }

  selectRequirement(req: Requirement): void {
    this.selectedReq.set(req);
    this.loadValidationDetails(req.id);
  }

  private loadValidationDetails(reqId: string): void {
    this.isLoadingDetails.set(true);
    const userId = this.authService.getUser()?.id;
    
    // Cargar reviews
    this.valService.getReviews(reqId).subscribe({
      next: (res) => {
        if (res.success && res.data) this.reviews.set(res.data);
      }
    });

    // Cargar checklist
    if (userId) {
      this.valService.getChecklist(reqId, userId).subscribe({
        next: (res) => {
          if (res.success && res.data) {
            const chk = res.data;
            this.checklist.set(chk);
            this.esAtomico = chk.esAtomico;
            this.esTestable = chk.esTestable;
            this.esFactible = chk.esFactible;
            this.noAmbiguo = chk.noAmbiguo;
            this.esCompleto = chk.esCompleto;
            this.observaciones = chk.observaciones || '';
          } else {
            this.checklist.set(null);
            this.resetChecklistForm();
          }
          this.isLoadingDetails.set(false);
        },
        error: () => {
          this.checklist.set(null);
          this.resetChecklistForm();
          this.isLoadingDetails.set(false);
        }
      });
    }
  }

  private resetChecklistForm(): void {
    this.esAtomico = false;
    this.esTestable = false;
    this.esFactible = false;
    this.noAmbiguo = false;
    this.esCompleto = false;
    this.observaciones = '';
  }

  addReview(): void {
    const req = this.selectedReq();
    const userId = this.authService.getUser()?.id;
    if (!req || !userId || !this.newReviewContent.trim()) return;

    this.valService.addReview(req.id, { usuarioId: userId, contenido: this.newReviewContent }).subscribe({
      next: (res) => {
        if (res.success && res.data) {
          this.reviews.update(curr => [...curr, res.data!]);
          this.newReviewContent = '';
        }
      }
    });
  }

  saveChecklist(): void {
    const req = this.selectedReq();
    const userId = this.authService.getUser()?.id;
    if (!req || !userId) return;

    this.valService.saveChecklist(req.id, {
      evaluadorId: userId,
      esAtomico: this.esAtomico,
      esTestable: this.esTestable,
      esFactible: this.esFactible,
      noAmbiguo: this.noAmbiguo,
      esCompleto: this.esCompleto,
      observaciones: this.observaciones
    }).subscribe({
      next: (res) => {
        this.snackBar.open('Checklist guardado', 'Cerrar', { duration: 3000 });
        if (res.success && res.data) this.checklist.set(res.data);
      }
    });
  }
}
