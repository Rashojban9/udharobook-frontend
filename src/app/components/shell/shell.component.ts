import { Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { KhataStateService } from '../../services/khata-state.service';

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="layout">
      <!-- Mobile Header -->
      <header class="mobile-header">
        <button class="menu-btn" type="button" (click)="mobileOpen.set(!mobileOpen())" aria-label="Toggle Menu">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="3" y1="6" x2="21" y2="6"></line>
            <line x1="3" y1="12" x2="21" y2="12"></line>
            <line x1="3" y1="18" x2="21" y2="18"></line>
          </svg>
        </button>
        <span class="mobile-title">UdharoBook</span>
      </header>

      <!-- Sidebar -->
      <aside class="sidebar" [class.open]="mobileOpen()">
        <div class="sidebar-top">
          <div class="brand">
            <div class="brand-logo">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path>
                <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>
              </svg>
            </div>
            <div>
              <div class="brand-name">UdharoBook</div>
              <div class="brand-sub">Digital Khata</div>
            </div>
          </div>

          <nav class="nav-list">
            <a
              routerLink="/dashboard"
              routerLinkActive="active"
              class="nav-item"
              (click)="mobileOpen.set(false)"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="3" y="3" width="7" height="7" rx="1"></rect>
                <rect x="14" y="3" width="7" height="7" rx="1"></rect>
                <rect x="3" y="14" width="7" height="7" rx="1"></rect>
                <rect x="14" y="14" width="7" height="7" rx="1"></rect>
              </svg>
              <span>Dashboard</span>
            </a>

            <a
              routerLink="/parties"
              routerLinkActive="active"
              class="nav-item"
              (click)="mobileOpen.set(false)"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                <circle cx="9" cy="7" r="4"></circle>
                <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
              </svg>
              <span>Parties</span>
            </a>

            <a
              routerLink="/reports"
              routerLinkActive="active"
              class="nav-item"
              (click)="mobileOpen.set(false)"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <line x1="18" y1="20" x2="18" y2="10"></line>
                <line x1="12" y1="20" x2="12" y2="4"></line>
                <line x1="6" y1="20" x2="6" y2="14"></line>
              </svg>
              <span>Reports</span>
            </a>

            <a
              routerLink="/settings"
              routerLinkActive="active"
              class="nav-item"
              (click)="mobileOpen.set(false)"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="3"></circle>
                <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
              </svg>
              <span>Settings</span>
            </a>
          </nav>
        </div>

        <div class="sidebar-bottom">
          <div class="user-card">
            <div class="avatar">{{ ownerInitials() }}</div>
            <div class="user-meta">
              <div class="user-name">{{ profile().ownerName }}</div>
              <div class="user-shop">{{ profile().shopName }}</div>
            </div>
          </div>
          <button type="button" class="btn btn-outline sign-out-btn" (click)="signOut()">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
              <polyline points="16 17 21 12 16 7"></polyline>
              <line x1="21" y1="12" x2="9" y2="12"></line>
            </svg>
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      @if (mobileOpen()) {
        <div class="sidebar-backdrop" (click)="mobileOpen.set(false)"></div>
      }

      <!-- Main Content -->
      <main class="main-content">
        <router-outlet />
      </main>
    </div>
  `,
  styles: [
    `
      .layout {
        display: flex;
        min-height: 100vh;
        background: var(--bg-page);
      }
      .mobile-header {
        display: none;
      }
      .sidebar {
        width: 240px;
        flex-shrink: 0;
        background: #ffffff;
        border-right: 1px solid var(--border-subtle);
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        padding: 20px 14px;
        position: sticky;
        top: 0;
        height: 100vh;
      }
      .brand {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 4px 8px 20px;
      }
      .brand-logo {
        width: 34px;
        height: 34px;
        border-radius: 9px;
        background: var(--ink-primary);
        color: #ffffff;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .brand-name {
        font-size: 15px;
        font-weight: 700;
        color: var(--ink-primary);
        line-height: 1.2;
      }
      .brand-sub {
        font-size: 11px;
        color: var(--ink-muted);
      }
      .nav-list {
        display: flex;
        flex-direction: column;
        gap: 4px;
      }
      .nav-item {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 10px 12px;
        border-radius: 9px;
        text-decoration: none;
        color: var(--ink-secondary);
        font-size: 13.5px;
        font-weight: 500;
        transition: all 0.15s ease;

        &:hover {
          background: var(--bg-page);
          color: var(--ink-primary);
        }
        &.active {
          background: var(--ink-primary);
          color: #ffffff;
          font-weight: 600;
        }
      }
      .sidebar-bottom {
        border-top: 1px solid var(--border-subtle);
        padding-top: 14px;
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      .user-card {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 4px;
      }
      .user-meta {
        min-width: 0;
      }
      .user-name {
        font-size: 13px;
        font-weight: 600;
        color: var(--ink-primary);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .user-shop {
        font-size: 11.5px;
        color: var(--ink-muted);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .sign-out-btn {
        width: 100%;
        height: 36px;
        font-size: 12.5px;
      }
      .main-content {
        flex: 1;
        min-width: 0;
        padding: 24px 28px;
      }
      .sidebar-backdrop {
        display: none;
      }

      @media (max-width: 960px) {
        .layout {
          flex-direction: column;
        }
        .mobile-header {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 12px 16px;
          background: #ffffff;
          border-bottom: 1px solid var(--border-subtle);
          position: sticky;
          top: 0;
          z-index: 30;
        }
        .menu-btn {
          border: 1px solid var(--border-subtle);
          background: #ffffff;
          border-radius: 8px;
          width: 36px;
          height: 36px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
        }
        .mobile-title {
          font-size: 16px;
          font-weight: 700;
        }
        .sidebar {
          position: fixed;
          left: -260px;
          top: 0;
          z-index: 50;
          transition: left 0.2s ease;
          &.open {
            left: 0;
          }
        }
        .sidebar-backdrop {
          display: block;
          position: fixed;
          inset: 0;
          background: rgba(15, 23, 42, 0.35);
          z-index: 40;
        }
        .main-content {
          padding: 16px;
        }
      }
    `,
  ],
})
export class ShellComponent {
  private readonly khataState = inject(KhataStateService);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly profile = this.khataState.profile;
  readonly mobileOpen = signal(false);
  readonly ownerInitials = computed(() =>
    this.khataState.getInitials(this.profile().ownerName)
  );

  signOut(): void {
    this.auth.signOut();
    this.router.navigate(['/login']);
  }
}
