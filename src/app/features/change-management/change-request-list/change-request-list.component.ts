import { Component, inject, signal, input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDialog } from '@angular/material/dialog';
import { ChangeRequestService, ChangeRequest, ChangeRequestRequest } from '../../../core/services/change-request.service';
import { RequirementService } from '../../../core/services/requirement.service';
import { AuthService } from '../../../core/services/auth.service';
import { Requirement } from '../../../core/models';
import { BayesianInfoDialogComponent } from '../bayesian-info-dialog/bayesian-info-dialog.component';

@Component({
  selector: 'app-change-request-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatButtonModule,
    MatIconModule,
    MatTableModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatProgressSpinnerModule,
    MatTooltipModule,
  ],
  templateUrl: './change-request-list.component.html',
  styleUrl: './change-request-list.component.css',
})
export class ChangeRequestListComponent implements OnInit {
  readonly projectId = input.required<string>();

  private readonly crService = inject(ChangeRequestService);
  private readonly reqService = inject(RequirementService);
  private readonly authService = inject(AuthService);
  private readonly snackBar = inject(MatSnackBar);
  private readonly dialog = inject(MatDialog);

  readonly isLoading = signal(true);
  readonly changeRequests = signal<ChangeRequest[]>([]);
  readonly requirements = signal<Requirement[]>([]);

  showForm = false;
  formData: ChangeRequestRequest = {
    requisitoId: '',
    solicitanteId: '',
    justificacion: '',
    impactoTecnico: '',
    impactoNegocio: '',
    riesgos: '',
    esfuerzoEstimado: ''
  };

  displayedColumns = ['requisito', 'solicitante', 'justificacion', 'estado', 'fecha', 'acciones'];

  ngOnInit(): void {
    this.loadData();
  }

  private loadData(): void {
    this.isLoading.set(true);
    this.crService.getChangeRequests(this.projectId()).subscribe({
      next: (res) => {
        if (res.success && res.data) {
          this.changeRequests.set(res.data.content || []);
        }
        this.isLoading.set(false);
      },
      error: () => this.isLoading.set(false),
    });

    this.reqService.getRequirements(this.projectId()).subscribe({
      next: (res) => {
        if (res.success && res.data) this.requirements.set(res.data.content);
      }
    });
  }

  openForm(): void {
    const user = this.authService.getUser();
    this.formData = {
      requisitoId: '',
      solicitanteId: user ? user.id : '',
      justificacion: '',
      impactoTecnico: '',
      impactoNegocio: '',
      riesgos: '',
      esfuerzoEstimado: ''
    };
    this.showForm = true;
  }

  cancelForm(): void {
    this.showForm = false;
  }

  saveChangeRequest(): void {
    this.crService.createChangeRequest(this.projectId(), this.formData.requisitoId, this.formData).subscribe({
      next: () => {
        this.snackBar.open('Solicitud de cambio creada', 'Cerrar', { duration: 3000 });
        this.showForm = false;
        this.loadData();
      },
      error: () => this.snackBar.open('Error al crear solicitud', 'Cerrar', { duration: 3000 })
    });
  }

  changeStatus(cr: ChangeRequest, action: 'approve' | 'reject' | 'analyze'): void {
    const userId = this.authService.getUser()?.id;
    if (!userId) return;

    let request$;
    if (action === 'approve') request$ = this.crService.approve(this.projectId(), cr.id, userId);
    else if (action === 'reject') request$ = this.crService.reject(this.projectId(), cr.id, userId);
    else request$ = this.crService.analyze(this.projectId(), cr.id, userId);

    request$.subscribe({
      next: () => {
        this.snackBar.open('Estado actualizado', 'Cerrar', { duration: 3000 });
        this.loadData();
      }
    });
  }

  getEstadoClass(estado: string): string {
    const map: Record<string, string> = {
      'PROPUESTO': 'cr-propuesto',
      'ANALIZADO': 'cr-analizado',
      'APROBADO': 'cr-aprobado',
      'RECHAZADO': 'cr-rechazado'
    };
    return map[estado] || '';
  }

  getRiskClass(prob: number): string {
    if (prob >= 70) return 'risk-high';
    if (prob >= 40) return 'risk-medium';
    return 'risk-low';
  }

  openBayesianInfo(): void {
    this.dialog.open(BayesianInfoDialogComponent, {
      width: '750px',
      maxHeight: '90vh'
    });
  }
}
