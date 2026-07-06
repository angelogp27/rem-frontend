import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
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
  private readonly snackBar = inject(MatSnackBar);
  readonly data: DialogData = inject(MAT_DIALOG_DATA);

  readonly isLoading = signal(false);
  readonly tecnicos = signal<User[]>([]);

  readonly isEditMode: boolean;
  readonly form: FormGroup;

  constructor() {
    this.isEditMode = !!this.data.requirement;

    const initTipo = this.data.requirement?.tipo?.startsWith('RNF_') 
      ? 'RNF' 
      : (this.data.requirement?.tipo || (this.data.defaultType === 'BR' ? 'BR' : 'RF'));

    this.form = this.fb.group({
      tipo: [initTipo, Validators.required],
      subTipoRnf: [this.data.requirement?.tipo?.startsWith('RNF_') ? this.data.requirement.tipo : 'RNF_RENDIMIENTO'],
      descripcion: [this.data.requirement?.descripcion || '', [Validators.required, Validators.minLength(10), Validators.maxLength(1000)]],
      necesidadCubierta: [this.data.requirement?.necesidadCubierta || ''],
      iteracionSprint: [this.data.requirement?.iteracionSprint || ''],
      criteriosAceptacion: [this.data.requirement?.criteriosAceptacion || ''],
      prioridad: [this.data.requirement?.prioridad || 'MEDIA', Validators.required],
      asignadoAId: [this.data.requirement?.asignadoA?.id || ''],
    });
  }

  ngOnInit(): void {
    this.loadTecnicos();
  }

  private loadTecnicos(): void {
    this.userService.getUsersByRole('TECNICO').subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.tecnicos.set(response.data);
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
    const user = this.authService.getUser();
    formData.solicitanteId = user?.id || '';
    
    // Si no se asignó técnico, limpiar el campo (no enviar string vacío)
    if (!formData.asignadoAId) {
      delete formData.asignadoAId;
    }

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
