import { Component, inject, input, output, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ValidationService, ValidationSessionResponse } from '../../../core/services/validation.service';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSnackBar } from '@angular/material/snack-bar';

@Component({
  selector: 'app-validation-history',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatProgressBarModule
  ],
  templateUrl: './validation-history.html',
  styleUrl: './validation-history.css'
})
export class ValidationHistoryComponent implements OnInit {
  projectId = input.required<string>();
  openSetup = output<void>();
  resumeSession = output<string>();

  private valService = inject(ValidationService);
  private snackBar = inject(MatSnackBar);

  sessions = signal<ValidationSessionResponse[]>([]);
  isLoading = signal(true);
  
  selectedSummary = signal<'APPROVED' | 'REJECTED' | 'SESSIONS' | null>(null);
  sessionSearchText = signal<string>('');

  dateFilter = signal<'ALL' | 'TODAY' | 'YESTERDAY' | 'CUSTOM'>('ALL');
  customDate = signal<string>('');
  statusFilter = signal<string>('ALL');

  ngOnInit() {
    this.loadSessions();
  }

  loadSessions() {
    this.isLoading.set(true);
    this.valService.listSessions(this.projectId()).subscribe({
      next: (res) => {
        if (res.success && res.data) {
          this.sessions.set(res.data);
        }
        this.isLoading.set(false);
      },
      error: () => this.isLoading.set(false)
    });
  }

  getApprovedCount(session: ValidationSessionResponse): number {
    return session.requisitos.filter(r => r.estadoValidacion === 'APPROVED').length;
  }

  getRejectedCount(session: ValidationSessionResponse): number {
    return session.requisitos.filter(r => r.estadoValidacion === 'REJECTED').length;
  }

  getPendingCount(session: ValidationSessionResponse): number {
    return session.requisitos.filter(r => r.estadoValidacion === 'PENDING').length;
  }

  getProgressPercent(session: ValidationSessionResponse): number {
    if (session.requisitos.length === 0) return 0;
    const done = session.requisitos.filter(r => r.estadoValidacion !== 'PENDING').length;
    return Math.round((done / session.requisitos.length) * 100);
  }

  getStatusLabel(estado: string): string {
    const map: Record<string, string> = {
      'PENDING': 'Pendiente',
      'IN_PROGRESS': 'En Progreso',
      'PAUSED': 'Pausada',
      'COMPLETED': 'Completada'
    };
    return map[estado] || estado;
  }

  getStatusClass(estado: string): string {
    const map: Record<string, string> = {
      'PENDING': 'status-pending',
      'IN_PROGRESS': 'status-progress',
      'PAUSED': 'status-paused',
      'COMPLETED': 'status-completed'
    };
    return map[estado] || '';
  }

  onResume(sessionId: string) {
    this.resumeSession.emit(sessionId);
  }

  onDelete(sessionId: string) {
    if (confirm('Estas seguro de eliminar esta sesion? Esta accion no se puede deshacer.')) {
      this.valService.deleteSession(sessionId).subscribe({
        next: () => {
          this.snackBar.open('Sesion eliminada', 'Cerrar', { duration: 3000 });
          this.loadSessions();
        }
      });
    }
  }

  onNewSession() {
    this.openSetup.emit();
  }

  get totalApproved(): number {
    // Unique approved requisitos across all COMPLETED sessions
    const approved = new Set<string>();
    this.sessions().forEach(s => {
      s.requisitos.forEach(r => {
        if (r.estadoValidacion === 'APPROVED') approved.add(r.requisitoId);
      });
    });
    return approved.size;
  }

  get totalRejected(): number {
    const rejected = new Set<string>();
    this.sessions().forEach(s => {
      s.requisitos.forEach(r => {
        if (r.estadoValidacion === 'REJECTED') rejected.add(r.requisitoId);
      });
    });
    return rejected.size;
  }

  toggleSummary(type: 'APPROVED' | 'REJECTED' | 'SESSIONS') {
    if (this.selectedSummary() === type) {
      this.selectedSummary.set(null);
      this.sessionSearchText.set('');
    } else {
      this.selectedSummary.set(type);
      if (type !== 'SESSIONS') {
        this.sessionSearchText.set('');
      }
    }
  }

  getFilteredRequirements() {
    const type = this.selectedSummary();
    if (type !== 'APPROVED' && type !== 'REJECTED') return [];
    
    // Get unique requirements across all sessions that match the type
    const map = new Map<string, any>();
    this.sessions().forEach(s => {
      s.requisitos.forEach(r => {
        if (r.estadoValidacion === type && !map.has(r.requisitoId)) {
          map.set(r.requisitoId, { ...r, sessionTitle: s.titulo });
        }
      });
    });
    return Array.from(map.values());
  }

  private getDateLabel(dateString: string): string {
    const d = new Date(dateString);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    
    if (d.toDateString() === today.toDateString()) return 'Hoy';
    if (d.toDateString() === yesterday.toDateString()) return 'Ayer';
    
    return d.toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit', year: 'numeric' });
  }

  getGroupedSessions() {
    let list = [...this.sessions()];
    
    // Sort desc by date
    list.sort((a, b) => new Date(b.fechaCreacion).getTime() - new Date(a.fechaCreacion).getTime());

    // Filter if search is active
    if (this.selectedSummary() === 'SESSIONS' && this.sessionSearchText().trim()) {
      const term = this.sessionSearchText().toLowerCase();
      list = list.filter(s => 
        s.titulo.toLowerCase().includes(term) || 
        s.fechaCreacion.includes(term)
      );
    }

    // Date filter
    const df = this.dateFilter();
    if (df !== 'ALL') {
      const today = new Date();
      const yesterday = new Date(today);
      yesterday.setDate(yesterday.getDate() - 1);
      
      list = list.filter(s => {
        const d = new Date(s.fechaCreacion);
        if (df === 'TODAY') return d.toDateString() === today.toDateString();
        if (df === 'YESTERDAY') return d.toDateString() === yesterday.toDateString();
        if (df === 'CUSTOM' && this.customDate()) {
          const sDate = d.toISOString().split('T')[0];
          return sDate === this.customDate();
        }
        return true;
      });
    }

    // Status filter
    const sf = this.statusFilter();
    if (sf !== 'ALL') {
      list = list.filter(s => s.estado === sf);
    }

    // Group
    const groups: { label: string, sessions: ValidationSessionResponse[] }[] = [];
    list.forEach(s => {
      const label = this.getDateLabel(s.fechaCreacion);
      let group = groups.find(g => g.label === label);
      if (!group) {
        group = { label, sessions: [] };
        groups.push(group);
      }
      group.sessions.push(s);
    });

    return groups;
  }
}
