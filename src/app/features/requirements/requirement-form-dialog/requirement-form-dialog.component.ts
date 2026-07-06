import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormArray, FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar } from '@angular/material/snack-bar';

import { RequirementService } from '../../../core/services/requirement.service';
import { UserService } from '../../../core/services/user.service';
import { AuthService } from '../../../core/services/auth.service';
import { StakeholderService, Stakeholder } from '../../../core/services/stakeholder.service';
import type { Requirement, User } from '../../../core/models';

interface DialogData {
  projectId: string;
  requirement?: Requirement;
  defaultType?: string;
}

@Component({
  selector: 'app-requirement-form-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './requirement-form-dialog.component.html',
  styleUrl: './requirement-form-dialog.component.css',
})
export class RequirementFormDialogComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly dialogRef = inject(MatDialogRef<RequirementFormDialogComponent>);
  private readonly requirementService = inject(RequirementService);
  private readonly userService = inject(UserService);
  private readonly authService = inject(AuthService);
  private readonly stakeholderService = inject(StakeholderService);
  private readonly snackBar = inject(MatSnackBar);
  readonly data: DialogData = inject(MAT_DIALOG_DATA);

  readonly isLoading = signal(false);
  readonly tecnicos = signal<User[]>([]);
  readonly solicitantes = signal<User[]>([]);
  readonly stakeholders = signal<Stakeholder[]>([]);

  readonly isEditMode: boolean;
  readonly form: FormGroup;

  constructor() {
    this.isEditMode = !!this.data.requirement;
    const req = this.data.requirement;

    const initTipo = this.data.requirement?.tipo?.startsWith('RNF_') 
      ? 'RNF' 
      : (this.data.requirement?.tipo || (this.data.defaultType === 'BR' ? 'BR' : 'RF'));

    this.form = this.fb.group({
      tipo: [initTipo, Validators.required],
      subTipoRnf: [req?.tipo?.startsWith('RNF_') ? req.tipo : 'RNF_RENDIMIENTO'],
      descripcion: [req?.descripcion || '', [Validators.required, Validators.minLength(10), Validators.maxLength(1000)]],
      necesidadCubierta: [req?.necesidadCubierta || ''],
      iteracionSprint: [req?.iteracionSprint || ''],
      prioridad: [req?.prioridad || 'MEDIA', Validators.required],
      solicitanteId: [req?.solicitante?.id || this.authService.getUser()?.id || '', Validators.required],
      asignadoAId: [req?.asignadoA?.id || ''],
      stakeholderIds: [req?.stakeholders?.map((s: any) => s.id) || []],
      criteriosAceptacion: this.fb.array([]),
    });

    this.initCriterios();
  }

  get criterios() {
    return this.form.get('criteriosAceptacion') as FormArray;
  }

  private initCriterios() {
    const criteriosStr = this.data.requirement?.criteriosAceptacion || '';
    if (criteriosStr.trim()) {
      const parts = criteriosStr.split('\n');
      parts.forEach(p => {
        if (p.trim()) this.addCriterio(p.trim());
      });
    } else {
      this.addCriterio();
    }
  }

  addCriterio(value = '') {
    this.criterios.push(this.fb.control(value));
  }

  removeCriterio(index: number) {
    if (this.criterios.length > 1) {
      this.criterios.removeAt(index);
    }
  }

  ngOnInit(): void {
    this.loadUsers();
  }

  private loadUsers(): void {
    this.userService.getUsersByRole('TECNICO').subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.tecnicos.set(response.data);
        }
      },
    });

    this.userService.getUsersByRole('STAKEHOLDER').subscribe({
      next: (response) => {
        if (response.success && response.data) {
          const data = response.data;
          const current = this.authService.getUser();
          if (current && current.rol !== 'STAKEHOLDER' && !data.find(u => u.id === current.id)) {
             data.push(current);
          }
          this.solicitantes.set(data);
        }
      },
    });

    this.stakeholderService.getStakeholders(this.data.projectId).subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.stakeholders.set(response.data);
        }
      },
    });
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.isLoading.set(true);
    const formData = this.form.value;
    
    // Si no se asignó técnico, limpiar el campo (no enviar string vacío)
    if (!formData.asignadoAId) {
      delete formData.asignadoAId;
    }

    // Join array elements with \n
    formData.criteriosAceptacion = formData.criteriosAceptacion
      .filter((c: string) => c && c.trim() !== '')
      .join('\n');

    if (formData.tipo === 'RNF') {
      formData.tipo = formData.subTipoRnf;
    }
    delete formData.subTipoRnf;

    const request$ = this.isEditMode
      ? this.requirementService.updateRequirement(this.data.projectId, this.data.requirement!.id, formData)
      : this.requirementService.createRequirement(this.data.projectId, formData);

    request$.subscribe({
      next: () => {
        this.isLoading.set(false);
        this.snackBar.open(this.isEditMode ? 'Requisito actualizado' : 'Requisito creado', 'Cerrar', { duration: 3000 });
        this.dialogRef.close(true);
      },
      error: (err) => {
        this.isLoading.set(false);
        this.snackBar.open('Error al guardar requisito', 'Cerrar', { duration: 3000 });
      },
    });
  }

  onCancel(): void {
    this.dialogRef.close(false);
  }
}
