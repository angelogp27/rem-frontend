import { Component, input, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ValidationHistoryComponent } from '../validation-history/validation-history';
import { ValidationWizardSetupComponent } from '../validation-wizard-setup/validation-wizard-setup';
import { ValidationWizardRunComponent } from '../validation-wizard-run/validation-wizard-run';

type ViewMode = 'history' | 'setup' | 'run';

@Component({
  selector: 'app-requirement-validation',
  standalone: true,
  imports: [
    CommonModule,
    ValidationHistoryComponent,
    ValidationWizardSetupComponent,
    ValidationWizardRunComponent
  ],
  template: `
    <div class="validation-wizard-wrapper">
      @switch (currentView()) {
        @case ('history') {
          <app-validation-history
            [projectId]="projectId()"
            (openSetup)="goToSetup()"
            (resumeSession)="goToRun($event)">
          </app-validation-history>
        }
        @case ('setup') {
          <app-validation-wizard-setup
            [projectId]="projectId()"
            (sessionCreated)="goToRun($event)"
            (goBack)="goToHistory()">
          </app-validation-wizard-setup>
        }
        @case ('run') {
          <app-validation-wizard-run
            [sessionId]="activeSessionId()!"
            (goBack)="goToHistory()"
            (sessionCompleted)="goToHistory()">
          </app-validation-wizard-run>
        }
      }
    </div>
  `,
  styles: [`
    .validation-wizard-wrapper {
      width: 100%;
      height: 100%;
    }
  `]
})
export class RequirementValidationComponent {
  projectId = input.required<string>();

  currentView = signal<ViewMode>('history');
  activeSessionId = signal<string | null>(null);

  goToHistory() {
    this.currentView.set('history');
    this.activeSessionId.set(null);
  }

  goToSetup() {
    this.currentView.set('setup');
  }

  goToRun(sessionId: string) {
    this.activeSessionId.set(sessionId);
    this.currentView.set('run');
  }
}
