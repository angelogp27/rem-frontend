import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { AuthService } from '../../core/services/auth.service';
import { ProjectService } from '../../core/services/project.service';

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
  ],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css',
})
export class DashboardComponent implements OnInit {
  private readonly authService = inject(AuthService);

  readonly user$ = this.authService.user$;
  readonly isLoading = signal(false);

  // Estadísticas placeholder — se conectarán al backend más adelante
  readonly stats = signal({
    totalProjects: 0,
    totalRequirements: 0,
    approvedRequirements: 0,
    pendingRequirements: 0,
  });

  private readonly projectService = inject(ProjectService);

  ngOnInit(): void {
    this.isLoading.set(true);
    // Cargar solo proyectos para obtener el total, el resto simulamos o expandiremos la API
    this.projectService.getProjects(0, 1).subscribe({
      next: (res) => {
        if (res.success && res.data) {
          this.stats.update(s => ({ ...s, totalProjects: res.data.totalElements }));
        }
        this.isLoading.set(false);
      },
      error: () => {
        this.isLoading.set(false);
      }
    });
  }
}
