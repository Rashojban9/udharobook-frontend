import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { EntryType } from '../../models/khata.models';
import { KhataStateService } from '../../services/khata-state.service';
import { AddEntryModalComponent } from '../modals/add-entry-modal.component';
import { AddPartyModalComponent } from '../modals/add-party-modal.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [FormsModule, AddEntryModalComponent, AddPartyModalComponent],
  template: `
    <div class="dashboard">
      <!-- Top Summary KPI Cards -->
      <section class="kpi-grid">
        <div class="card kpi-card">
          <div class="kpi-header">
            <span>Total to Receive</span>
            <span class="kpi-icon green">↓</span>
          </div>
          <div class="kpi-value green">{{ khata.formatRs(khata.totalToReceive()) }}</div>
          <div class="kpi-sub">Across {{ khata.receivableAccountCount() }} customer accounts</div>
        </div>

        <div class="card kpi-card">
          <div class="kpi-header">
            <span>Total to Pay</span>
            <span class="kpi-icon red">↑</span>
          </div>
          <div class="kpi-value red">{{ khata.formatRs(khata.totalToPay()) }}</div>
          <div class="kpi-sub">To {{ khata.payableAccountCount() }} suppliers</div>
        </div>

        <div class="card kpi-card">
          <div class="kpi-header">
            <span>Net Balance</span>
            <span class="kpi-icon slate">₹</span>
          </div>
          <div class="kpi-value dark">{{ khata.formatRs(khata.netBalance(), true) }}</div>
          <div class="kpi-sub">
            {{ khata.netBalance() >= 0 ? 'Net positive udharo position' : 'Net payable position' }}
          </div>
        </div>
      </section>

      <!-- Main Split Workspace -->
      <section class="workspace-grid">
        <!-- Left Party List Panel -->
        <div class="card parties-panel">
          <div class="panel-header">
            <h2>Parties</h2>
            <button type="button" class="btn btn-dark btn-sm" (click)="showAddParty.set(true)">
              + Add Party
            </button>
          </div>

          <div class="search-wrap">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
            <input
              type="text"
              placeholder="Search customer or supplier..."
              [ngModel]="searchQuery()"
              (ngModelChange)="searchQuery.set($event)"
            />
          </div>

          <div class="segmented filter-tabs">
            <button type="button" [class.active]="filterType() === 'ALL'" (click)="filterType.set('ALL')">
              All
            </button>
            <button
              type="button"
              [class.active]="filterType() === 'CUSTOMER'"
              (click)="filterType.set('CUSTOMER')"
            >
              Customers
            </button>
            <button
              type="button"
              [class.active]="filterType() === 'SUPPLIER'"
              (click)="filterType.set('SUPPLIER')"
            >
              Suppliers
            </button>
          </div>

          <div class="party-list">
            @for (party of filteredParties(); track party.id) {
              <button
                type="button"
                class="party-item"
                [class.selected]="selectedParty()?.id === party.id"
                (click)="khata.selectParty(party.id)"
              >
                <div class="party-left">
                  <div class="avatar" [class.dark]="selectedParty()?.id === party.id">
                    {{ party.initials }}
                  </div>
                  <div class="party-info">
                    <div class="party-name">{{ party.name }}</div>
                    <div class="party-time">{{ party.lastActivityLabel }}</div>
                  </div>
                </div>
                <div
                  class="party-balance"
                  [class.green]="party.netBalance >= 0"
                  [class.red]="party.netBalance < 0"
                >
                  {{ khata.formatRs(party.netBalance, true) }}
                </div>
              </button>
            } @empty {
              <div class="empty-list">No matching parties found.</div>
            }
          </div>
        </div>

        <!-- Right Ledger Panel -->
        <div class="card ledger-panel">
          @if (selectedParty(); as party) {
            <div class="ledger-header">
              <div class="ledger-party">
                <div class="avatar dark lg">{{ party.initials }}</div>
                <div>
                  <div class="ledger-name-row">
                    <h2>{{ party.name }}</h2>
                    <span
                      class="badge"
                      [class.customer]="party.type === 'CUSTOMER'"
                      [class.supplier]="party.type === 'SUPPLIER'"
                    >
                      {{ party.type === 'CUSTOMER' ? 'Customer' : 'Supplier' }}
                    </span>
                  </div>
                  <div class="ledger-phone">{{ party.phoneNumber }} · {{ party.location }}</div>
                </div>
              </div>

              <div class="ledger-actions">
                <button type="button" class="btn btn-outline btn-sm" (click)="exportPartyPdf()">
                  Export PDF
                </button>
                <button type="button" class="btn btn-whatsapp btn-sm" (click)="sendWhatsAppReminder(party)">
                  Send Reminder
                </button>
                <div class="net-pill" [class.green]="party.netBalance >= 0" [class.red]="party.netBalance < 0">
                  <span class="net-label">Net Balance</span>
                  <strong>{{ khata.formatRs(party.netBalance) }}</strong>
                </div>
              </div>
            </div>

            <div class="table-scroll">
              <table class="ledger-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Description / Note</th>
                    <th class="num">You Gave (Udharo)</th>
                    <th class="num">You Got (Payment)</th>
                    <th class="num">Running Balance</th>
                    <th class="action-col"></th>
                  </tr>
                </thead>
                <tbody>
                  @for (entry of ledgerEntries(); track entry.id) {
                    <tr>
                      <td class="date-cell">{{ khata.formatDate(entry.date) }}</td>
                      <td class="note-cell">{{ entry.note }}</td>
                      <td class="num gave-cell">
                        {{ entry.type === 'GAVE' ? khata.formatRs(entry.amount) : '—' }}
                      </td>
                      <td class="num got-cell">
                        {{ entry.type === 'GOT' ? khata.formatRs(entry.amount) : '—' }}
                      </td>
                      <td class="num balance-cell">
                        {{ khata.formatRs(entry.runningBalance) }}
                      </td>
                      <td class="action-col">
                        <button
                          type="button"
                          class="del-btn"
                          title="Delete entry"
                          (click)="khata.deleteEntry(entry.id)"
                        >
                          ✕
                        </button>
                      </td>
                    </tr>
                  } @empty {
                    <tr>
                      <td colspan="6" class="empty-table">
                        No ledger entries yet. Use the buttons below to record an entry.
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>

            <div class="ledger-footer">
              <button type="button" class="btn btn-red action-big" (click)="openEntryModal('GAVE')">
                ↑ You Gave (Rs.)
              </button>
              <button type="button" class="btn btn-green action-big" (click)="openEntryModal('GOT')">
                ↓ You Got (Rs.)
              </button>
            </div>
          } @else {
            <div class="empty-ledger">Select or add a party to view their ledger.</div>
          }
        </div>
      </section>
    </div>

    @if (showEntryModal() && selectedParty()) {
      <app-add-entry-modal
        [party]="selectedParty()!"
        [initialType]="entryModalType()"
        (close)="showEntryModal.set(false)"
      />
    }

    @if (showAddParty()) {
      <app-add-party-modal (close)="showAddParty.set(false)" />
    }
  `,
  styles: [
    `
      .dashboard {
        display: flex;
        flex-direction: column;
        gap: 18px;
      }
      .workspace-grid {
        display: grid;
        grid-template-columns: 330px minmax(0, 1fr);
        gap: 18px;
        align-items: start;
      }
      .parties-panel {
        padding: 18px;
        display: flex;
        flex-direction: column;
        gap: 12px;
      }
      .panel-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        h2 {
          margin: 0;
          font-size: 16px;
          font-weight: 700;
        }
      }
      .btn-sm {
        padding: 7px 12px;
        font-size: 12px;
      }
      .search-wrap {
        display: flex;
        align-items: center;
        gap: 8px;
        border: 1px solid var(--border-subtle);
        border-radius: 9px;
        padding: 0 12px;
        height: 38px;
        color: var(--ink-muted);
        background: var(--bg-page);
        input {
          border: none;
          background: transparent;
          outline: none;
          width: 100%;
          font-size: 13px;
          color: var(--ink-primary);
        }
      }
      .filter-tabs {
        width: 100%;
        button {
          flex: 1;
        }
      }
      .party-list {
        display: flex;
        flex-direction: column;
        gap: 8px;
        max-height: 490px;
        overflow-y: auto;
      }
      .party-item {
        width: 100%;
        border: 1px solid var(--border-subtle);
        background: #ffffff;
        border-radius: 12px;
        padding: 12px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        text-align: left;
        transition: all 0.15s ease;

        &:hover {
          border-color: var(--border-strong);
          background: var(--bg-page);
        }
        &.selected {
          border-color: var(--ink-primary);
          background: #f8fafc;
          box-shadow: 0 0 0 1px var(--ink-primary);
        }
      }
      .party-left {
        display: flex;
        align-items: center;
        gap: 10px;
        min-width: 0;
      }
      .party-info {
        min-width: 0;
      }
      .party-name {
        font-size: 13.5px;
        font-weight: 600;
        color: var(--ink-primary);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .party-time {
        font-size: 11.5px;
        color: var(--ink-muted);
        margin-top: 2px;
      }
      .party-balance {
        font-size: 13px;
        font-weight: 700;
        white-space: nowrap;
        &.green {
          color: var(--green-main);
        }
        &.red {
          color: var(--red-main);
        }
      }
      .empty-list {
        text-align: center;
        padding: 28px 12px;
        font-size: 13px;
        color: var(--ink-muted);
      }

      /* Ledger Panel */
      .ledger-panel {
        padding: 20px 22px;
        display: flex;
        flex-direction: column;
        gap: 18px;
        min-height: 600px;
      }
      .ledger-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 14px;
        padding-bottom: 16px;
        border-bottom: 1px solid var(--border-subtle);
      }
      .ledger-party {
        display: flex;
        align-items: center;
        gap: 12px;
      }
      .ledger-name-row {
        display: flex;
        align-items: center;
        gap: 8px;
        h2 {
          margin: 0;
          font-size: 17px;
          font-weight: 700;
        }
      }
      .ledger-phone {
        font-size: 12.5px;
        color: var(--ink-muted);
        margin-top: 3px;
      }
      .ledger-actions {
        display: flex;
        align-items: center;
        gap: 10px;
        flex-wrap: wrap;
      }
      .net-pill {
        padding: 6px 14px;
        border-radius: 10px;
        display: flex;
        flex-direction: column;
        align-items: flex-end;
        .net-label {
          font-size: 10.5px;
          font-weight: 600;
          color: var(--ink-muted);
        }
        strong {
          font-size: 15px;
          font-weight: 700;
        }
        &.green {
          background: var(--green-bg);
          strong {
            color: var(--green-main);
          }
        }
        &.red {
          background: var(--red-bg);
          strong {
            color: var(--red-main);
          }
        }
      }
      .table-scroll {
        overflow-x: auto;
        flex: 1;
      }
      .ledger-table {
        width: 100%;
        border-collapse: collapse;
        th {
          text-align: left;
          font-size: 11.5px;
          font-weight: 600;
          color: var(--ink-muted);
          padding: 10px 10px;
          border-bottom: 1px solid var(--border-subtle);
          white-space: nowrap;
        }
        td {
          padding: 14px 10px;
          font-size: 13px;
          border-bottom: 1px solid #f1f5f9;
          vertical-align: middle;
        }
        tr:hover .del-btn {
          opacity: 1;
        }
        .num {
          text-align: right;
          white-space: nowrap;
        }
      }
      .date-cell {
        color: var(--ink-muted);
        white-space: nowrap;
      }
      .note-cell {
        color: var(--ink-primary);
        font-weight: 500;
      }
      .gave-cell {
        color: var(--red-main);
        font-weight: 600;
      }
      .got-cell {
        color: var(--green-main);
        font-weight: 600;
      }
      .balance-cell {
        font-weight: 700;
        color: var(--ink-primary);
      }
      .action-col {
        width: 32px;
        text-align: right;
      }
      .del-btn {
        border: none;
        background: transparent;
        color: var(--ink-muted);
        opacity: 0;
        font-size: 12px;
        padding: 4px;
        border-radius: 4px;
        &:hover {
          background: var(--red-bg);
          color: var(--red-main);
        }
      }
      .empty-table,
      .empty-ledger {
        text-align: center;
        padding: 48px 16px;
        color: var(--ink-muted);
        font-size: 13.5px;
      }
      .ledger-footer {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 14px;
        padding-top: 8px;
      }
      .action-big {
        height: 46px;
        font-size: 14px;
        border-radius: 10px;
      }

      @media (max-width: 1080px) {
        .workspace-grid {
          grid-template-columns: 1fr;
        }
      }
    `,
  ],
})
export class DashboardComponent {
  readonly khata = inject(KhataStateService);

  readonly searchQuery = signal('');
  readonly filterType = signal<'ALL' | 'CUSTOMER' | 'SUPPLIER'>('ALL');
  readonly showEntryModal = signal(false);
  readonly entryModalType = signal<EntryType>('GAVE');
  readonly showAddParty = signal(false);

  readonly selectedParty = this.khata.selectedParty;
  readonly ledgerEntries = this.khata.selectedPartyLedger;

  readonly filteredParties = computed(() => {
    const q = this.searchQuery().trim().toLowerCase();
    const type = this.filterType();
    return this.khata.partiesWithBalance().filter((p) => {
      if (type !== 'ALL' && p.type !== type) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.phoneNumber.toLowerCase().includes(q) ||
        p.location.toLowerCase().includes(q)
      );
    });
  });

  openEntryModal(type: EntryType): void {
    this.entryModalType.set(type);
    this.showEntryModal.set(true);
  }

  exportPartyPdf(): void {
    window.print();
  }

  sendWhatsAppReminder(party: { name: string; phoneNumber: string; netBalance: number }): void {
    const profile = this.khata.profile();
    const prefs = this.khata.preferences();
    const cleanPhone = party.phoneNumber.replace(/[^0-9]/g, '');
    const qrNote = prefs.includePaymentQr
      ? ' You can settle via eSewa/Fonepay.'
      : '';
    const msg = `Namaste ${party.name}, reminder from ${profile.shopName}: your pending khata balance is ${this.khata.formatRs(
      Math.abs(party.netBalance)
    )}.${qrNote} Thank you!`;
    window.open(`https://wa.me/${cleanPhone}?text=${encodeURIComponent(msg)}`, '_blank');
  }
}
