import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { KhataStateService } from '../../services/khata-state.service';

interface MonthlyStat {
  month: string;
  gave: number;
  got: number;
}

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="page">
      <div class="page-header">
        <div>
          <h1>Reports &amp; Statements</h1>
          <p>Review monthly udharo volume, collections, and full transaction statements.</p>
        </div>
        <div class="header-actions">
          <select class="select-field period-select" [ngModel]="period()" (ngModelChange)="period.set($event)">
            <option value="2026-12">December 2026</option>
            <option value="ALL">All Time</option>
          </select>
          <button type="button" class="btn btn-outline" (click)="khata.exportStatementCsv(filteredEntries())">
            Export CSV
          </button>
          <button type="button" class="btn btn-dark" (click)="printPdf()">
            Export PDF
          </button>
        </div>
      </div>

      <section class="kpi-grid">
        <div class="card kpi-card">
          <div class="kpi-header">
            <span>Total Credit Given (Udharo)</span>
            <span class="kpi-icon red">↑</span>
          </div>
          <div class="kpi-value red">{{ khata.formatRs(totalGave()) }}</div>
          <div class="kpi-sub">{{ gaveCount() }} credit entries recorded</div>
        </div>

        <div class="card kpi-card">
          <div class="kpi-header">
            <span>Total Payments Received</span>
            <span class="kpi-icon green">↓</span>
          </div>
          <div class="kpi-value green">{{ khata.formatRs(totalGot()) }}</div>
          <div class="kpi-sub">Collections via Cash, eSewa &amp; Bank</div>
        </div>

        <div class="card kpi-card">
          <div class="kpi-header">
            <span>Net Ledger Balance</span>
            <span class="kpi-icon slate">₹</span>
          </div>
          <div class="kpi-value dark">{{ khata.formatRs(khata.netBalance(), true) }}</div>
          <div class="kpi-sub">
            {{ khata.formatRs(khata.totalToReceive()) }} receivable · {{ khata.formatRs(khata.totalToPay()) }} payable
          </div>
        </div>
      </section>

      <!-- Monthly Chart Card -->
      <section class="card chart-card">
        <div class="chart-header">
          <div>
            <h2>Monthly Udharo vs. Collections</h2>
            <p>6-month comparison (in Rs.)</p>
          </div>
          <div class="legend">
            <span><i class="dot red"></i> You Gave (Udharo)</span>
            <span><i class="dot green"></i> You Got (Payment)</span>
          </div>
        </div>

        <div class="chart-bars">
          @for (item of monthlyStats(); track item.month) {
            <div class="bar-group">
              <div class="bars">
                <div
                  class="bar red"
                  [style.height.%]="barHeight(item.gave)"
                  [title]="'You Gave: ' + khata.formatRs(item.gave)"
                ></div>
                <div
                  class="bar green"
                  [style.height.%]="barHeight(item.got)"
                  [title]="'You Got: ' + khata.formatRs(item.got)"
                ></div>
              </div>
              <div class="bar-label">{{ item.month }}</div>
            </div>
          }
        </div>
      </section>

      <!-- Transaction Statement -->
      <section class="card statement-card">
        <div class="statement-header">
          <h2>Transaction Statement</h2>
          <div class="segmented">
            <button type="button" [class.active]="entryFilter() === 'ALL'" (click)="entryFilter.set('ALL')">
              All Entries
            </button>
            <button type="button" [class.active]="entryFilter() === 'GAVE'" (click)="entryFilter.set('GAVE')">
              You Gave
            </button>
            <button type="button" [class.active]="entryFilter() === 'GOT'" (click)="entryFilter.set('GOT')">
              You Got
            </button>
          </div>
        </div>

        <div class="table-scroll">
          <table class="stmt-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Party</th>
                <th>Description / Note</th>
                <th class="num">You Gave (Udharo)</th>
                <th class="num">You Got (Payment)</th>
              </tr>
            </thead>
            <tbody>
              @for (entry of filteredEntries(); track entry.id) {
                <tr>
                  <td class="muted">{{ khata.formatDate(entry.date) }}</td>
                  <td class="party-bold">{{ partyName(entry.partyId) }}</td>
                  <td>{{ entry.note }}</td>
                  <td class="num gave-cell">
                    {{ entry.type === 'GAVE' ? khata.formatRs(entry.amount) : '—' }}
                  </td>
                  <td class="num got-cell">
                    {{ entry.type === 'GOT' ? khata.formatRs(entry.amount) : '—' }}
                  </td>
                </tr>
              } @empty {
                <tr>
                  <td colspan="5" class="empty-row">No transactions found for the selected filter.</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </section>
    </div>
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
        align-items: center;
        gap: 10px;
        flex-wrap: wrap;
      }
      .period-select {
        width: auto;
        height: 38px;
        font-size: 13px;
      }
      .chart-card {
        padding: 20px 22px;
      }
      .chart-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 12px;
        margin-bottom: 20px;
        h2 {
          margin: 0;
          font-size: 16px;
          font-weight: 700;
        }
        p {
          margin: 2px 0 0;
          font-size: 12px;
          color: var(--ink-muted);
        }
      }
      .legend {
        display: flex;
        align-items: center;
        gap: 16px;
        font-size: 12px;
        color: var(--ink-secondary);
        span {
          display: inline-flex;
          align-items: center;
          gap: 6px;
        }
      }
      .dot {
        width: 9px;
        height: 9px;
        border-radius: 50%;
        display: inline-block;
        &.red {
          background: var(--red-main);
        }
        &.green {
          background: var(--green-main);
        }
      }
      .chart-bars {
        display: grid;
        grid-template-columns: repeat(6, 1fr);
        gap: 16px;
        height: 180px;
        align-items: end;
        padding-top: 12px;
        border-bottom: 1px solid var(--border-subtle);
      }
      .bar-group {
        display: flex;
        flex-direction: column;
        align-items: center;
        height: 100%;
        justify-content: flex-end;
        gap: 8px;
      }
      .bars {
        display: flex;
        align-items: flex-end;
        gap: 6px;
        height: 140px;
      }
      .bar {
        width: 18px;
        border-radius: 6px 6px 0 0;
        min-height: 8px;
        transition: height 0.25s ease;
        &.red {
          background: var(--red-main);
        }
        &.green {
          background: var(--green-main);
        }
      }
      .bar-label {
        font-size: 12px;
        font-weight: 500;
        color: var(--ink-muted);
        padding-bottom: 6px;
      }
      .statement-card {
        padding: 20px 22px;
        display: flex;
        flex-direction: column;
        gap: 14px;
      }
      .statement-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 12px;
        h2 {
          margin: 0;
          font-size: 16px;
          font-weight: 700;
        }
      }
      .table-scroll {
        overflow-x: auto;
      }
      .stmt-table {
        width: 100%;
        border-collapse: collapse;
        th {
          text-align: left;
          font-size: 11.5px;
          font-weight: 600;
          color: var(--ink-muted);
          padding: 10px 10px;
          border-bottom: 1px solid var(--border-subtle);
        }
        td {
          padding: 13px 10px;
          font-size: 13px;
          border-bottom: 1px solid #f1f5f9;
        }
        .num {
          text-align: right;
          white-space: nowrap;
        }
      }
      .muted {
        color: var(--ink-muted);
        white-space: nowrap;
      }
      .party-bold {
        font-weight: 600;
        color: var(--ink-primary);
        white-space: nowrap;
      }
      .gave-cell {
        color: var(--red-main);
        font-weight: 600;
      }
      .got-cell {
        color: var(--green-main);
        font-weight: 600;
      }
      .empty-row {
        text-align: center;
        padding: 32px;
        color: var(--ink-muted);
      }
    `,
  ],
})
export class ReportsComponent {
  readonly khata = inject(KhataStateService);

  readonly period = signal<'2026-12' | 'ALL'>('2026-12');
  readonly entryFilter = signal<'ALL' | 'GAVE' | 'GOT'>('ALL');

  private readonly partyMap = computed(
    () => new Map(this.khata.parties().map((p) => [p.id, p.name]))
  );

  readonly periodEntries = computed(() => {
    const p = this.period();
    return this.khata
      .entries()
      .filter((e) => (p === 'ALL' ? true : e.date.startsWith(p)))
      .slice()
      .sort((a, b) => b.date.localeCompare(a.date));
  });

  readonly filteredEntries = computed(() => {
    const f = this.entryFilter();
    return this.periodEntries().filter((e) => (f === 'ALL' ? true : e.type === f));
  });

  readonly totalGave = computed(() =>
    this.periodEntries()
      .filter((e) => e.type === 'GAVE')
      .reduce((s, e) => s + e.amount, 0)
  );

  readonly totalGot = computed(() =>
    this.periodEntries()
      .filter((e) => e.type === 'GOT')
      .reduce((s, e) => s + e.amount, 0)
  );

  readonly gaveCount = computed(
    () => this.periodEntries().filter((e) => e.type === 'GAVE').length
  );

  readonly monthlyStats = computed<MonthlyStat[]>(() => {
    const decGave = this.khata
      .entries()
      .filter((e) => e.date.startsWith('2026-12') && e.type === 'GAVE')
      .reduce((s, e) => s + e.amount, 0);
    const decGot = this.khata
      .entries()
      .filter((e) => e.date.startsWith('2026-12') && e.type === 'GOT')
      .reduce((s, e) => s + e.amount, 0);

    return [
      { month: 'Jul', gave: 38000, got: 29000 },
      { month: 'Aug', gave: 44000, got: 33000 },
      { month: 'Sep', gave: 39000, got: 46000 },
      { month: 'Oct', gave: 54000, got: 40000 },
      { month: 'Nov', gave: 49000, got: 57000 },
      { month: 'Dec', gave: decGave || 69400, got: decGot || 37000 },
    ];
  });

  private readonly maxBarValue = computed(() =>
    Math.max(
      1,
      ...this.monthlyStats().flatMap((m) => [m.gave, m.got])
    )
  );

  barHeight(value: number): number {
    return Math.max(8, Math.round((value / this.maxBarValue()) * 100));
  }

  partyName(partyId: string): string {
    return this.partyMap().get(partyId) ?? 'Unknown Party';
  }

  printPdf(): void {
    window.print();
  }
}
