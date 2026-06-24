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

import { ProjectService } from '../../../core/services/project.service';
import { UserService } from '../../../core/services/user.service';
import type { Project, User } from '../../../core/models';

interface DialogData {
  project?: Project;
}

@Component({
  selector: 'app-project-form-dialog',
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
  templateUrl: './project-form-dialog.component.html',
  styleUrl: './project-form-dialog.component.css',
})
export class ProjectFormDialogComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly dialogRef = inject(MatDialogRef<ProjectFormDialogComponent>);
  private readonly projectService = inject(ProjectService);
  private readonly userService = inject(UserService);
  readonly data: DialogData | null = inject(MAT_DIALOG_DATA, { optional: true });

  readonly isLoading = signal(false);
  readonly users = signal<User[]>([]);

  readonly isEditMode: boolean;
  readonly form: FormGroup;

  constructor() {
    this.isEditMode = !!this.data?.project;

    this.form = this.fb.group({
      nombre: [this.data?.project?.nombre || '', [Validators.required, Validators.minLength(3), Validators.maxLength(100)]],
      descripcion: [this.data?.project?.descripcion || '', [Validators.required, Validators.minLength(10), Validators.maxLength(500)]],
      jefeProyectoId: [this.data?.project?.jefeProyecto?.id || '', Validators.required],
      analistaId: [this.data?.project?.analista?.id || '', Validators.required],
    });
  }

  ngOnInit(): void {
    this.loadUsers();
  }

  private loadUsers(): void {
    this.userService.getUsers().subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.users.set(response.data);
        }
      },
    });
  }

  get jefes(): User[] {
    return this.users().filter((u) => u.rol === 'JEFE_PROYECTO');
  }

  get analistas(): User[] {
    return this.users().filter((u) => u.rol === 'ANALISTA');
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.isLoading.set(true);
    const formData = this.form.value;

    const request$ = this.isEditMode
      ? this.projectService.updateProject(this.data!.project!.id, formData)
      : this.projectService.createProject(formData);

    request$.subscribe({
      next: () => {
        this.isLoading.set(false);
        this.dialogRef.close(true);
      },
      error: () => {
        this.isLoading.set(false);
      },
    });
  }

  onCancel(): void {
    this.dialogRef.close(false);
  }
}
