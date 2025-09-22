import { Component } from '@angular/core';
import { RouterOutlet, RouterLink } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, MatToolbarModule, MatButtonModule],
  template: `
    <mat-toolbar color="primary">
      <div class="container">
        <span class="title" routerLink="/">Small Issue Tracker</span>
        <span class="spacer"></span>
        <a mat-button routerLink="/issues/new">Create Issue</a>
      </div>
    </mat-toolbar>
    <div class="container">
      <router-outlet></router-outlet>
    </div>
  `,
  styles: [`
    .container{ max-width: 1100px; margin: 0 auto; padding: 0 16px; width: 100%; }
    .title{ cursor: pointer; font-weight: 500; }
    .spacer{ flex: 1 1 auto; }
    mat-toolbar .container{ display: flex; align-items: center; }
  `]
})
export class AppComponent {}