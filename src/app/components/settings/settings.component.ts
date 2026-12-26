import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { KhataStateService } from '../../services/khata-state.service';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="page">
      <div class="page-header">
        <div>
          <h1>Settings</h1>
          <p>Manage your business profile, khata preferences and account security.</p>
        </div>
        @if (savedToast()) {
          <div class="toast">✓ Settings saved</div>
        }
      </div>

      <!-- Business Profile Card -->
      <section class="card section-card">
        <div class="profile-head">
          <div class="profile-id">
            <div class="avatar dark lg">{{ initials() }}</div>
            <div>
              <h2>{{ shopName }}</h2>
              <p>Owner: {{ ownerName }} · {{ location }}</p>
            </div>
          </div>
          @if (khata.profile().verified) {
            <span class="badge verified">Verified</span>
          }
        </div>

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
              <input class="input-field" type="text" name="phoneNumber" [(ngModel)]="phoneNumber" required />
            </div>
            <div class="field">
              <label>Location</label>
              <input class="input-field" type="text" name="location" [(ngModel)]="location" required />
            </div>
          </div>

          <div class="form-footer">
            <button type="submit" class="btn btn-dark">Save Profile</button>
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
        gap: 12px;
        padding-bottom: 16px;
        border-bottom: 1px solid var(--border-subtle);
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

  readonly savedToast = signal(false);

  shopName = '';
  ownerName = '';
  phoneNumber = '';
  location = '';
  email = '';

  currencyFormat: 'NPR' | 'INR' = 'NPR';
  calendarSystem: 'AD' | 'BS' = 'AD';
  includePaymentQr = true;
  weeklyOverdueDigest = true;

  readonly initials = computed(() => this.khata.getInitials(this.ownerName || 'SS'));

  ngOnInit(): void {
    const p = this.khata.profile();
    this.shopName = p.shopName;
    this.ownerName = p.ownerName;
    this.phoneNumber = p.phoneNumber;
    this.location = p.location;
    this.email = p.email;

    const prefs = this.khata.preferences();
    this.currencyFormat = prefs.currencyFormat;
    this.calendarSystem = prefs.calendarSystem;
    this.includePaymentQr = prefs.includePaymentQr;
    this.weeklyOverdueDigest = prefs.weeklyOverdueDigest;
  }

  saveProfile(): void {
    this.khata.updateProfile({
      shopName: this.shopName.trim(),
      ownerName: this.ownerName.trim(),
      phoneNumber: this.phoneNumber.trim(),
      location: this.location.trim(),
      email: this.email,
      verified: this.khata.profile().verified,
    });
    this.flashSaved();
  }

  savePreferences(): void {
    this.khata.updatePreferences({
      currencyFormat: this.currencyFormat,
      calendarSystem: this.calendarSystem,
      includePaymentQr: this.includePaymentQr,
      weeklyOverdueDigest: this.weeklyOverdueDigest,
    });
    this.flashSaved();
  }

  resetData(): void {
    if (confirm('Reset all ledger entries and parties back to default sample data?')) {
      this.khata.resetLedgerData();
      this.flashSaved();
    }
  }

  private flashSaved(): void {
    this.savedToast.set(true);
    setTimeout(() => this.savedToast.set(false), 2200);
  }
}
