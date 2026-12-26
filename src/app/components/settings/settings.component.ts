import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { KhataStateService } from '../../services/khata-state.service';

const PASSWORD_PATTERN =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,64}$/;
const EMAIL_PATTERN = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
const PHONE_PATTERN = /^(\+\d{1,3}[- ]?)?\d{10}$/;

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="page">
      <div class="page-header">
        <div>
          <h1>Settings</h1>
          <p>Manage your business profile, password, khata preferences and account security.</p>
        </div>
        @if (savedToast()) {
          <div class="toast">✓ {{ savedToast() }}</div>
        }
      </div>

      <!-- Business Profile Card -->
      <section class="card section-card">
        <div class="profile-head">
          <div class="profile-id">
            <div class="avatar dark lg">{{ initials() }}</div>
            <div>
              <h2>{{ shopName || 'Your Business' }}</h2>
              <p>Owner: {{ ownerName || 'Owner' }} · {{ location || 'Location' }}</p>
            </div>
          </div>
          <div class="head-badges">
            @if (isBackendMode()) {
              <button
                type="button"
                class="btn btn-outline btn-xs"
                [disabled]="loadingProfile()"
                (click)="refreshProfile()"
              >
                {{ loadingProfile() ? 'Loading...' : 'Refresh Profile' }}
              </button>
            }
            @if (khata.profile().verified) {
              <span class="badge verified">Verified</span>
            }
          </div>
        </div>

        @if (profileError()) {
          <div class="alert-box error">{{ profileError() }}</div>
        }
        @if (profileSuccess()) {
          <div class="alert-box success">{{ profileSuccess() }}</div>
        }

        <form (ngSubmit)="saveProfile()" class="profile-form">
          <div class="grid-2">
            <div class="field">
              <label>Business / Shop Name</label>
              <input class="input-field" type="text" name="shopName" [(ngModel)]="shopName" required />
            </div>
            <div class="field">
              <label>Owner Name</label>
              <input class="input-field" type="text" name="ownerName" [(ngModel)]="ownerName" required />
            </div>
          </div>

          <div class="grid-2">
            <div class="field">
              <label>Registered Phone</label>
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
              <input class="input-field" type="text" name="location" [(ngModel)]="location" required />
            </div>
          </div>

          <div class="grid-2">
            <div class="field">
              <label>Email Address</label>
              <input class="input-field" type="email" name="email" [(ngModel)]="email" required />
            </div>
            @if (isBackendMode()) {
              <div class="field">
                <label>Password (required to confirm profile update)</label>
                <input
                  class="input-field"
                  type="password"
                  name="profilePassword"
                  [(ngModel)]="profilePassword"
                  placeholder="Enter your account password"
                  required
                />
              </div>
            }
          </div>

          <div class="form-footer">
            <button type="submit" class="btn btn-dark" [disabled]="savingProfile()">
              {{ savingProfile() ? 'Saving...' : 'Save Profile' }}
            </button>
          </div>
        </form>
      </section>

      <!-- Update Password Card -->
      <section class="card section-card">
        <div class="section-title">
          <h3>Update Password</h3>
          <p>
            Password must be 8–64 characters with uppercase, lowercase, a number, and only
            <code>&#64;$!%*?&amp;</code> special characters.
          </p>
        </div>

        @if (passwordError()) {
          <div class="alert-box error">{{ passwordError() }}</div>
        }
        @if (passwordSuccess()) {
          <div class="alert-box success">{{ passwordSuccess() }}</div>
        }

        <form (ngSubmit)="savePassword()" class="profile-form">
          <div class="grid-2">
            <div class="field">
              <label>New Password</label>
              <input
                class="input-field"
                type="password"
                name="newPassword"
                [(ngModel)]="newPassword"
                placeholder="e.g. Khata@2026"
                required
              />
            </div>
            <div class="field">
              <label>Confirm Password</label>
              <input
                class="input-field"
                type="password"
                name="confirmPassword"
                [(ngModel)]="confirmPassword"
                placeholder="Re-enter new password"
                required
              />
            </div>
          </div>

          <div class="form-footer">
            <button type="submit" class="btn btn-dark" [disabled]="savingPassword()">
              {{ savingPassword() ? 'Updating...' : 'Update Password' }}
            </button>
          </div>
        </form>
      </section>

      <!-- Khata & Reminder Preferences -->
      <section class="card section-card">
        <div class="section-title">
          <h3>Khata &amp; Reminder Preferences</h3>
          <p>Configure how dates, currency and WhatsApp payment reminders appear.</p>
        </div>

        <div class="grid-2">
          <div class="field">
            <label>Currency Format</label>
            <select
              class="select-field"
              [ngModel]="currencyFormat"
              (ngModelChange)="currencyFormat = $event; savePreferences()"
            >
              <option value="NPR">Nepali Rupee (Rs. 45,200)</option>
              <option value="INR">Indian Rupee (₹ 45,200)</option>
            </select>
          </div>
          <div class="field">
            <label>Calendar System</label>
            <select
              class="select-field"
              [ngModel]="calendarSystem"
              (ngModelChange)="calendarSystem = $event; savePreferences()"
            >
              <option value="AD">Gregorian (AD — 28 Dec 2026)</option>
              <option value="BS">Bikram Sambat (BS)</option>
            </select>
          </div>
        </div>

        <div class="toggle-list">
          <label class="toggle-row">
            <div>
              <div class="toggle-title">Include eSewa / Fonepay QR in reminders</div>
              <div class="toggle-sub">Attach your business payment link when sending WhatsApp reminders.</div>
            </div>
            <input
              type="checkbox"
              [ngModel]="includePaymentQr"
              (ngModelChange)="includePaymentQr = $event; savePreferences()"
            />
          </label>

          <label class="toggle-row">
            <div>
              <div class="toggle-title">Weekly overdue balance digest</div>
              <div class="toggle-sub">Receive a summary every Sunday morning of parties with pending dues.</div>
            </div>
            <input
              type="checkbox"
              [ngModel]="weeklyOverdueDigest"
              (ngModelChange)="weeklyOverdueDigest = $event; savePreferences()"
            />
          </label>
        </div>
      </section>

      <!-- Cloud Backup & Export -->
      <section class="card section-card row-card">
        <div>
          <h3>Cloud Backup &amp; Export</h3>
          <p>Download a complete JSON snapshot of your parties and ledger entries.</p>
        </div>
        <button type="button" class="btn btn-outline" (click)="khata.exportBackupJson()">
          Download Khata Backup
        </button>
      </section>

      <!-- Danger Zone -->
      <section class="card section-card row-card danger-card">
        <div>
          <h3 class="danger-title">Danger Zone</h3>
          <p>Restore sample khata transactions and clear any locally added entries.</p>
        </div>
        <button type="button" class="btn btn-danger-outline" (click)="resetData()">
          Reset Ledger Data
        </button>
      </section>
    </div>
  `,
  styles: [
    `
      .page {
        display: flex;
        flex-direction: column;
        gap: 16px;
        max-width: 920px;
      }
      .page-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        h1 {
          margin: 0;
          font-size: 22px;
          font-weight: 700;
        }
        p {
          margin: 4px 0 0;
          font-size: 13px;
          color: var(--ink-muted);
        }
      }
      .toast {
        background: var(--green-bg);
        color: var(--green-main);
        border: 1px solid var(--green-border);
        padding: 7px 14px;
        border-radius: 999px;
        font-size: 12.5px;
        font-weight: 600;
      }
      .section-card {
        padding: 22px 24px;
        display: flex;
        flex-direction: column;
        gap: 18px;
      }
      .profile-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 12px;
        padding-bottom: 16px;
        border-bottom: 1px solid var(--border-subtle);
      }
      .head-badges {
        display: flex;
        align-items: center;
        gap: 8px;
      }
      .btn-xs {
        padding: 5px 10px;
        font-size: 12px;
      }
      .profile-id {
        display: flex;
        align-items: center;
        gap: 14px;
        h2 {
          margin: 0;
          font-size: 16px;
          font-weight: 700;
        }
        p {
          margin: 3px 0 0;
          font-size: 12.5px;
          color: var(--ink-muted);
        }
      }
      .profile-form {
        display: flex;
        flex-direction: column;
        gap: 14px;
      }
      .grid-2 {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 14px;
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
      .form-footer {
        display: flex;
        justify-content: flex-end;
      }
      .section-title {
        h3 {
          margin: 0;
          font-size: 15.5px;
          font-weight: 700;
        }
        p {
          margin: 3px 0 0;
          font-size: 12.5px;
          color: var(--ink-muted);
        }
      }
      .alert-box {
        padding: 10px 12px;
        border-radius: 8px;
        font-size: 12.5px;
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
      .toggle-list {
        display: flex;
        flex-direction: column;
        gap: 12px;
        border-top: 1px solid var(--border-subtle);
        padding-top: 14px;
      }
      .toggle-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 16px;
        cursor: pointer;
        input[type='checkbox'] {
          width: 18px;
          height: 18px;
          accent-color: var(--ink-primary);
          cursor: pointer;
        }
      }
      .toggle-title {
        font-size: 13.5px;
        font-weight: 600;
        color: var(--ink-primary);
      }
      .toggle-sub {
        font-size: 12px;
        color: var(--ink-muted);
        margin-top: 2px;
      }
      .row-card {
        flex-direction: row;
        align-items: center;
        justify-content: space-between;
        flex-wrap: wrap;
        h3 {
          margin: 0;
          font-size: 15px;
          font-weight: 700;
        }
        p {
          margin: 3px 0 0;
          font-size: 12.5px;
          color: var(--ink-muted);
        }
      }
      .danger-card {
        border-color: var(--red-border);
      }
      .danger-title {
        color: var(--red-main);
      }

      @media (max-width: 700px) {
        .grid-2 {
          grid-template-columns: 1fr;
        }
      }
    `,
  ],
})
export class SettingsComponent implements OnInit {
  readonly khata = inject(KhataStateService);
  private readonly auth = inject(AuthService);

  readonly savedToast = signal('');
  readonly loadingProfile = signal(false);
  readonly savingProfile = signal(false);
  readonly profileError = signal('');
  readonly profileSuccess = signal('');

  readonly savingPassword = signal(false);
  readonly passwordError = signal('');
  readonly passwordSuccess = signal('');

  readonly isBackendMode = computed(() => this.auth.session().mode === 'backend');

  shopName = '';
  ownerName = '';
  phoneNumber = '';
  location = '';
  email = '';
  profilePassword = '';

  newPassword = '';
  confirmPassword = '';

  currencyFormat: 'NPR' | 'INR' = 'NPR';
  calendarSystem: 'AD' | 'BS' = 'AD';
  includePaymentQr = true;
  weeklyOverdueDigest = true;

  readonly initials = computed(() => this.khata.getInitials(this.ownerName || 'SS'));

  ngOnInit(): void {
    this.syncFormFromState();

    const prefs = this.khata.preferences();
    this.currencyFormat = prefs.currencyFormat;
    this.calendarSystem = prefs.calendarSystem;
    this.includePaymentQr = prefs.includePaymentQr;
    this.weeklyOverdueDigest = prefs.weeklyOverdueDigest;

    if (this.isBackendMode()) {
      this.refreshProfile();
    }
  }

  refreshProfile(): void {
    this.loadingProfile.set(true);
    this.profileError.set('');
    this.auth.getProfile().subscribe((res) => {
      this.loadingProfile.set(false);
      if (res.ok) {
        this.syncFormFromState();
      } else {
        this.profileError.set(res.message);
      }
    });
  }

  saveProfile(): void {
    this.profileError.set('');
    this.profileSuccess.set('');

    const shopName = this.shopName.trim();
    const ownerName = this.ownerName.trim();
    const phoneNumber = this.phoneNumber.trim();
    const location = this.location.trim();
    const email = this.email.trim();
    const password = this.profilePassword;

    if (!shopName || !ownerName || !location) {
      this.profileError.set('Shop name, owner name, and location are required.');
      return;
    }
    if (!PHONE_PATTERN.test(phoneNumber)) {
      this.profileError.set(
        'Phone number must be 10 digits with optional country code (e.g. +977 9841000100).'
      );
      return;
    }
    if (!EMAIL_PATTERN.test(email)) {
      this.profileError.set('Please enter a valid email address.');
      return;
    }
    if (this.isBackendMode() && !PASSWORD_PATTERN.test(password)) {
      this.profileError.set(
        'Password must be 8-64 characters and include uppercase, lowercase, a number, and only @$!%*?& special characters.'
      );
      return;
    }

    this.savingProfile.set(true);
    this.auth
      .updateProfile({
        shopName,
        ownerName,
        phoneNumber,
        location,
        email,
        password,
      })
      .subscribe((res) => {
        this.savingProfile.set(false);
        if (res.ok) {
          this.profilePassword = '';
          this.profileSuccess.set(res.message);
          this.flashSaved('Profile updated');
        } else {
          this.profileError.set(res.message);
        }
      });
  }

  savePassword(): void {
    this.passwordError.set('');
    this.passwordSuccess.set('');

    if (!PASSWORD_PATTERN.test(this.newPassword)) {
      this.passwordError.set(
        'Password must be 8-64 characters and include uppercase, lowercase, a number, and only @$!%*?& special characters.'
      );
      return;
    }
    if (this.newPassword !== this.confirmPassword) {
      this.passwordError.set('New password and confirm password do not match.');
      return;
    }

    this.savingPassword.set(true);
    this.auth
      .updatePassword({
        password: this.newPassword,
        confirmPassword: this.confirmPassword,
      })
      .subscribe((res) => {
        this.savingPassword.set(false);
        if (res.ok) {
          this.newPassword = '';
          this.confirmPassword = '';
          this.passwordSuccess.set(res.message);
          this.flashSaved('Password updated');
        } else {
          this.passwordError.set(res.message);
        }
      });
  }

  savePreferences(): void {
    this.khata.updatePreferences({
      currencyFormat: this.currencyFormat,
      calendarSystem: this.calendarSystem,
      includePaymentQr: this.includePaymentQr,
      weeklyOverdueDigest: this.weeklyOverdueDigest,
    });
    this.flashSaved('Preferences saved');
  }

  resetData(): void {
    if (confirm('Reset all ledger entries and parties back to default sample data?')) {
      this.khata.resetLedgerData();
      this.flashSaved('Ledger data reset');
    }
  }

  private syncFormFromState(): void {
    const p = this.khata.profile();
    this.shopName = p.shopName;
    this.ownerName = p.ownerName;
    this.phoneNumber = p.phoneNumber;
    this.location = p.location;
    this.email = p.email;
  }

  private flashSaved(label: string): void {
    this.savedToast.set(label);
    setTimeout(() => this.savedToast.set(''), 2400);
  }
}
