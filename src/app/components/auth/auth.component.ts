import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-auth',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="auth-page">
      <div class="auth-card card">
        <div class="auth-brand">
          <div class="brand-icon">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path>
              <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>
            </svg>
          </div>
          <div>
            <h1>UdharoBook</h1>
            <p>Digital Khata for Kirana &amp; Businesses</p>
          </div>
        </div>

        <div class="segmented auth-tabs">
          <button type="button" [class.active]="mode() === 'login'" (click)="switchMode('login')">
            Sign In
          </button>
          <button type="button" [class.active]="mode() === 'signup'" (click)="switchMode('signup')">
            Create Account
          </button>
        </div>

        @if (errorMsg()) {
          <div class="alert-box error">{{ errorMsg() }}</div>
        }
        @if (successMsg()) {
          <div class="alert-box success">{{ successMsg() }}</div>
        }

        @if (mode() === 'login') {
          <form (ngSubmit)="submitLogin()" class="auth-form">
            <div class="field">
              <label>Email Address</label>
              <input
                class="input-field"
                type="email"
                name="email"
                [(ngModel)]="loginEmail"
                placeholder="suman@shresthakirana.com"
                required
              />
            </div>

            <div class="field">
              <label>Password</label>
              <input
                class="input-field"
                type="password"
                name="password"
                [(ngModel)]="loginPassword"
                placeholder="••••••••"
                required
              />
            </div>

            <button type="submit" class="btn btn-dark full-width" [disabled]="loading()">
              {{ loading() ? 'Signing in...' : 'Sign In to Khata' }}
            </button>
          </form>
        } @else {
          <form (ngSubmit)="submitSignup()" class="auth-form">
            <div class="grid-2">
              <div class="field">
                <label>Business / Shop Name</label>
                <input
                  class="input-field"
                  type="text"
                  name="shopName"
                  [(ngModel)]="shopName"
                  placeholder="Shrestha Kirana Pasal"
                  required
                />
              </div>
              <div class="field">
                <label>Owner Name</label>
                <input
                  class="input-field"
                  type="text"
                  name="ownerName"
                  [(ngModel)]="ownerName"
                  placeholder="Suman Shrestha"
                  required
                />
              </div>
            </div>

            <div class="grid-2">
              <div class="field">
                <label>Phone Number</label>
                <input
                  class="input-field"
                  type="text"
                  name="phoneNumber"
                  [(ngModel)]="phoneNumber"
                  placeholder="+977 9841000100"
                  required
                />
              </div>
              <div class="field">
                <label>Location</label>
                <input
                  class="input-field"
                  type="text"
                  name="location"
                  [(ngModel)]="location"
                  placeholder="Patan Dhoka, Lalitpur"
                  required
                />
              </div>
            </div>

            <div class="field">
              <label>Email Address</label>
              <input
                class="input-field"
                type="email"
                name="signupEmail"
                [(ngModel)]="signupEmail"
                placeholder="owner@shop.com"
                required
              />
            </div>

            <div class="field">
              <label>Password</label>
              <input
                class="input-field"
                type="password"
                name="signupPassword"
                [(ngModel)]="signupPassword"
                placeholder="Min 8 chars, upper, lower, number & special char"
                required
              />
            </div>

            <button type="submit" class="btn btn-dark full-width" [disabled]="loading()">
              {{ loading() ? 'Creating Account...' : 'Create Business Khata' }}
            </button>
          </form>
        }

        <div class="divider"><span>or</span></div>

        <button type="button" class="btn btn-outline full-width" (click)="continueDemo()">
          Continue in Demo Khata (Offline / Preview)
        </button>
      </div>
    </div>
  `,
  styles: [
    `
      .auth-page {
        min-height: 100vh;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 24px;
        background: linear-gradient(135deg, #f8fafc 0%, #eef2f6 100%);
      }
      .auth-card {
        width: 100%;
        max-width: 460px;
        padding: 32px;
      }
      .auth-brand {
        display: flex;
        align-items: center;
        gap: 12px;
        margin-bottom: 22px;
        h1 {
          margin: 0;
          font-size: 20px;
          font-weight: 700;
        }
        p {
          margin: 2px 0 0;
          font-size: 12.5px;
          color: var(--ink-muted);
        }
      }
      .brand-icon {
        width: 42px;
        height: 42px;
        border-radius: 10px;
        background: var(--ink-primary);
        color: #ffffff;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .auth-tabs {
        width: 100%;
        margin-bottom: 20px;
        button {
          flex: 1;
        }
      }
      .auth-form {
        display: flex;
        flex-direction: column;
        gap: 14px;
      }
      .grid-2 {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 12px;
      }
      .field {
        display: flex;
        flex-direction: column;
        gap: 6px;
        label {
          font-size: 12.5px;
          font-weight: 600;
          color: var(--ink-secondary);
        }
      }
      .full-width {
        width: 100%;
        height: 42px;
      }
      .divider {
        display: flex;
        align-items: center;
        gap: 12px;
        margin: 18px 0;
        color: var(--ink-muted);
        font-size: 12px;
        &::before,
        &::after {
          content: '';
          flex: 1;
          height: 1px;
          background: var(--border-subtle);
        }
      }
      .alert-box {
        padding: 10px 12px;
        border-radius: 8px;
        font-size: 12.5px;
        margin-bottom: 14px;
        &.error {
          background: var(--red-bg);
          color: var(--red-main);
          border: 1px solid var(--red-border);
        }
        &.success {
          background: var(--green-bg);
          color: var(--green-main);
          border: 1px solid var(--green-border);
        }
      }
    `,
  ],
})
export class AuthComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly mode = signal<'login' | 'signup'>('login');
  readonly loading = signal(false);
  readonly errorMsg = signal('');
  readonly successMsg = signal('');

  loginEmail = 'suman@shresthakirana.com';
  loginPassword = '';

  shopName = '';
  ownerName = '';
  phoneNumber = '';
  location = '';
  signupEmail = '';
  signupPassword = '';

  switchMode(next: 'login' | 'signup'): void {
    this.mode.set(next);
    this.errorMsg.set('');
    this.successMsg.set('');
  }

  submitLogin(): void {
    this.errorMsg.set('');
    const email = this.loginEmail.trim();
    const password = this.loginPassword;

    if (!/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(email)) {
      this.errorMsg.set('Please enter a valid email address.');
      return;
    }
    if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,64}$/.test(password)) {
      this.errorMsg.set(
        'Password must be 8-64 characters and include uppercase, lowercase, a number, and only @$!%*?& special characters.'
      );
      return;
    }

    this.loading.set(true);
    this.auth.login({ email, password }).subscribe((res) => {
      this.loading.set(false);
      if (res.ok) {
        this.router.navigate(['/dashboard']);
      } else {
        this.errorMsg.set(res.message);
      }
    });
  }

  submitSignup(): void {
    this.errorMsg.set('');
    this.successMsg.set('');

    const shopName = this.shopName.trim();
    const ownerName = this.ownerName.trim();
    const phoneNumber = this.phoneNumber.trim();
    const location = this.location.trim();
    const email = this.signupEmail.trim();
    const password = this.signupPassword;

    if (!shopName || !ownerName || !location) {
      this.errorMsg.set('Shop name, owner name, and location are required.');
      return;
    }
    if (!/^(\+\d{1,3}[- ]?)?\d{10}$/.test(phoneNumber)) {
      this.errorMsg.set('Phone number must be 10 digits with optional country code (e.g. +977 9841000100 or 9841000100).');
      return;
    }
    if (!/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(email)) {
      this.errorMsg.set('Please enter a valid email address.');
      return;
    }
    if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,64}$/.test(password)) {
      this.errorMsg.set(
        'Password must be 8-64 characters and include uppercase, lowercase, a number, and only @$!%*?& special characters.'
      );
      return;
    }

    this.loading.set(true);
    this.auth
      .signup({
        shopName,
        ownerName,
        phoneNumber,
        location,
        email,
        password,
      })
      .subscribe((res) => {
        this.loading.set(false);
        if (res.ok) {
          this.successMsg.set('Account created! Please sign in.');
          this.mode.set('login');
          this.loginEmail = email;
        } else {
          this.errorMsg.set(res.message);
        }
      });
  }

  continueDemo(): void {
    if (this.mode() === 'signup' && this.shopName.trim()) {
      this.auth.enterDemoMode({
        shopName: this.shopName,
        ownerName: this.ownerName,
        phoneNumber: this.phoneNumber,
        location: this.location,
        email: this.signupEmail,
      });
    } else {
      this.auth.enterDemoMode();
    }
    this.router.navigate(['/dashboard']);
  }
}
