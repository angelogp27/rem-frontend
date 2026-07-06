import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { AuthService } from '../../core/services/auth.service';
import { ProjectService } from '../../core/services/project.service';
import { DashboardStatsResponse, ProjectStatsDto } from '../../core/models';
import { ProjectFormDialogComponent } from '../projects/project-form-dialog/project-form-dialog.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatDialogModule,
  ],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css',
})
export class DashboardComponent implements OnInit {
  private readonly authService = inject(AuthService);

  readonly user$ = this.authService.user$;
  readonly isLoading = signal(false);

  readonly stats = signal<DashboardStatsResponse>({
    totalProjects: 0,
    totalRequirements: 0,
    approvedRequirements: 0,
    pendingRequirements: 0,
    projects: []
  });

  private readonly projectService = inject(ProjectService);
  private readonly dialog = inject(MatDialog);

  ngOnInit(): void {
    this.isLoading.set(true);
    this.projectService.getDashboardStats().subscribe({
      next: (res) => {
        if (res.success && res.data) {
          this.stats.set(res.data);
        }
        this.isLoading.set(false);
      },
      error: () => {
        this.isLoading.set(false);
      }
    });
  }

  openCreateDialog(): void {
    const dialogRef = this.dialog.open(ProjectFormDialogComponent, {
      width: '600px',
      disableClose: true,
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        // Recargar stats
        this.ngOnInit();
      }
    });
  }
}
