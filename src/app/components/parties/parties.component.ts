import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Party } from '../../models/khata.models';
import { KhataStateService } from '../../services/khata-state.service';
import { AddPartyModalComponent } from '../modals/add-party-modal.component';

@Component({
  selector: 'app-parties',
  standalone: true,
  imports: [FormsModule, AddPartyModalComponent],
  template: `
    <div class="page">
      <div class="page-header">
        <div>
          <h1>Parties Directory</h1>
          <p>Manage customers, suppliers, contact numbers and settlement reminders across your khata.</p>
        </div>
        <div class="header-actions">
          <button type="button" class="btn btn-outline" (click)="khata.exportPartyListCsv()">
            Export List
          </button>
          <button type="button" class="btn btn-dark" (click)="openAddModal()">
            + Add Party
          </button>
        </div>
      </div>

      <section class="kpi-grid">
        <div class="card kpi-card">
          <div class="kpi-header">
            <span>Total Parties</span>
            <span class="kpi-icon slate">👥</span>
          </div>
          <div class="kpi-value dark">{{ khata.parties().length }} Active</div>
          <div class="kpi-sub">
            {{ khata.customerCount() }} Customers · {{ khata.supplierCount() }} Suppliers
          </div>
        </div>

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
          <div class="kpi-sub">Across {{ khata.payableAccountCount() }} supplier accounts</div>
        </div>
      </section>

      <div class="card directory-card">
        <div class="toolbar">
          <div class="search-box">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
            <input
              type="text"
              placeholder="Search by party name, phone or location..."
              [ngModel]="search()"
              (ngModelChange)="search.set($event)"
            />
          </div>

          <div class="toolbar-right">
            <div class="segmented">
              <button type="button" [class.active]="typeFilter() === 'ALL'" (click)="typeFilter.set('ALL')">
                All ({{ khata.parties().length }})
              </button>
              <button
                type="button"
                [class.active]="typeFilter() === 'CUSTOMER'"
                (click)="typeFilter.set('CUSTOMER')"
              >
                Customers ({{ khata.customerCount() }})
              </button>
              <button
                type="button"
                [class.active]="typeFilter() === 'SUPPLIER'"
                (click)="typeFilter.set('SUPPLIER')"
              >
                Suppliers ({{ khata.supplierCount() }})
              </button>
            </div>

            <div class="sort-wrap">
              <span>Sort by:</span>
              <select
                class="select-field sort-select"
                [ngModel]="sortBy()"
                (ngModelChange)="sortBy.set($event)"
              >
                <option value="DEFAULT">All Balances</option>
                <option value="HIGH_RECEIVABLE">Highest Receivable</option>
                <option value="HIGH_PAYABLE">Highest Payable</option>
                <option value="NAME">Name (A–Z)</option>
              </select>
            </div>
          </div>
        </div>

        <div class="table-scroll">
          <table class="dir-table">
            <thead>
              <tr>
                <th>Party Name</th>
                <th>Type</th>
                <th>Phone Number</th>
                <th>Last Activity</th>
                <th class="num">Net Balance</th>
                <th class="num">Actions</th>
              </tr>
            </thead>
            <tbody>
              @for (party of filteredParties(); track party.id) {
                <tr>
                  <td>
                    <div class="party-cell">
                      <div class="avatar dark">{{ party.initials }}</div>
                      <div>
                        <div class="p-name">{{ party.name }}</div>
                        <div class="p-loc">{{ party.location }}</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span
                      class="badge"
                      [class.customer]="party.type === 'CUSTOMER'"
                      [class.supplier]="party.type === 'SUPPLIER'"
                    >
                      {{ party.type === 'CUSTOMER' ? 'Customer' : 'Supplier' }}
                    </span>
                  </td>
                  <td class="muted">{{ party.phoneNumber }}</td>
                  <td class="muted">{{ party.lastActivityLabel }}</td>
                  <td class="num">
                    <span
                      class="bal-pill"
                      [class.green]="party.netBalance >= 0"
                      [class.red]="party.netBalance < 0"
                    >
                      {{ khata.formatRs(party.netBalance, true) }}
                    </span>
                  </td>
                  <td class="num">
                    <div class="row-actions">
                      <button type="button" class="btn btn-outline btn-xs" (click)="viewLedger(party.id)">
                        View Ledger
                      </button>
                      <button
                        type="button"
                        class="icon-btn"
                        title="Edit party"
                        (click)="openEditModal(party)"
                      >
                        ✎
                      </button>
                    </div>
                  </td>
                </tr>
              } @empty {
                <tr>
                  <td colspan="6" class="empty-row">No parties match your current filter.</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </div>
    </div>

    @if (modalOpen()) {
      <app-add-party-modal [editParty]="editingParty()" (close)="modalOpen.set(false)" />
    }
  `,
  styles: [
    `
      .page {
        display: flex;
        flex-direction: column;
        gap: 18px;
      }
      .page-header {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        flex-wrap: wrap;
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
      .header-actions {
        display: flex;
        gap: 10px;
      }
      .directory-card {
        padding: 18px 20px;
        display: flex;
        flex-direction: column;
        gap: 16px;
      }
      .toolbar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 12px;
      }
      .search-box {
        display: flex;
        align-items: center;
        gap: 8px;
        border: 1px solid var(--border-subtle);
        border-radius: 9px;
        padding: 0 12px;
        height: 38px;
        min-width: 260px;
        flex: 1;
        max-width: 360px;
        color: var(--ink-muted);
        background: var(--bg-page);
        input {
          border: none;
          background: transparent;
          outline: none;
          width: 100%;
          font-size: 13px;
        }
      }
      .toolbar-right {
        display: flex;
        align-items: center;
        gap: 12px;
        flex-wrap: wrap;
      }
      .sort-wrap {
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 12.5px;
        color: var(--ink-muted);
      }
      .sort-select {
        width: auto;
        height: 36px;
        font-size: 12.5px;
      }
      .table-scroll {
        overflow-x: auto;
      }
      .dir-table {
        width: 100%;
        border-collapse: collapse;
        th {
          text-align: left;
          font-size: 11.5px;
          font-weight: 600;
          color: var(--ink-muted);
          padding: 10px 12px;
          border-bottom: 1px solid var(--border-subtle);
        }
        td {
          padding: 14px 12px;
          font-size: 13px;
          border-bottom: 1px solid #f1f5f9;
          vertical-align: middle;
        }
        .num {
          text-align: right;
        }
      }
      .party-cell {
        display: flex;
        align-items: center;
        gap: 12px;
      }
      .p-name {
        font-weight: 600;
        color: var(--ink-primary);
      }
      .p-loc {
        font-size: 11.5px;
        color: var(--ink-muted);
        margin-top: 2px;
      }
      .muted {
        color: var(--ink-secondary);
      }
      .bal-pill {
        display: inline-block;
        padding: 4px 10px;
        border-radius: 999px;
        font-size: 12.5px;
        font-weight: 700;
        &.green {
          background: var(--green-bg);
          color: var(--green-main);
        }
        &.red {
          background: var(--red-bg);
          color: var(--red-main);
        }
      }
      .row-actions {
        display: inline-flex;
        align-items: center;
        gap: 8px;
      }
      .btn-xs {
        padding: 6px 10px;
        font-size: 12px;
      }
      .icon-btn {
        width: 30px;
        height: 30px;
        border-radius: 7px;
        border: 1px solid var(--border-subtle);
        background: #ffffff;
        color: var(--ink-secondary);
        &:hover {
          background: var(--bg-page);
          color: var(--ink-primary);
        }
      }
      .empty-row {
        text-align: center;
        padding: 36px;
        color: var(--ink-muted);
      }
    `,
  ],
})
export class PartiesComponent {
  readonly khata = inject(KhataStateService);
  private readonly router = inject(Router);

  readonly search = signal('');
  readonly typeFilter = signal<'ALL' | 'CUSTOMER' | 'SUPPLIER'>('ALL');
  readonly sortBy = signal<'DEFAULT' | 'HIGH_RECEIVABLE' | 'HIGH_PAYABLE' | 'NAME'>('DEFAULT');
  readonly modalOpen = signal(false);
  readonly editingParty = signal<Party | null>(null);

  readonly filteredParties = computed(() => {
    const q = this.search().trim().toLowerCase();
    const type = this.typeFilter();
    const sort = this.sortBy();

    const list = this.khata.partiesWithBalance().filter((p) => {
      if (type !== 'ALL' && p.type !== type) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.phoneNumber.toLowerCase().includes(q) ||
        p.location.toLowerCase().includes(q)
      );
    });

    if (sort === 'HIGH_RECEIVABLE') {
      return [...list].sort((a, b) => b.netBalance - a.netBalance);
    }
    if (sort === 'HIGH_PAYABLE') {
      return [...list].sort((a, b) => a.netBalance - b.netBalance);
    }
    if (sort === 'NAME') {
      return [...list].sort((a, b) => a.name.localeCompare(b.name));
    }
    return list;
  });

  openAddModal(): void {
    this.editingParty.set(null);
    this.modalOpen.set(true);
  }

  openEditModal(party: Party): void {
    this.editingParty.set(party);
    this.modalOpen.set(true);
  }

  viewLedger(partyId: string): void {
    this.khata.selectParty(partyId);
    this.router.navigate(['/dashboard']);
  }
}
