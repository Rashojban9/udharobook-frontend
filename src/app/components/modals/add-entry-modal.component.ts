import { Component, EventEmitter, Input, OnInit, Output, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { EntryType, PartyWithBalance } from '../../models/khata.models';
import { KhataStateService } from '../../services/khata-state.service';

@Component({
  selector: 'app-add-entry-modal',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="modal-backdrop" (click)="close.emit()">
      <div class="modal-card" (click)="$event.stopPropagation()">
        <div class="modal-head">
          <div>
            <h2>Add Ledger Entry</h2>
            <p>{{ party.name }} ({{ party.phoneNumber }})</p>
          </div>
          <button type="button" class="close-btn" (click)="close.emit()" aria-label="Close">
            ✕
          </button>
        </div>

        <div class="type-toggle">
          <button
            type="button"
            [class.active-gave]="entryType() === 'GAVE'"
            (click)="entryType.set('GAVE')"
          >
            You Gave (Udharo)
          </button>
          <button
            type="button"
            [class.active-got]="entryType() === 'GOT'"
            (click)="entryType.set('GOT')"
          >
            You Got (Payment)
          </button>
        </div>

        <form (ngSubmit)="submit()" class="modal-form">
          <div class="field">
            <label>Amount</label>
            <div class="amount-wrap">
              <span class="prefix">Rs.</span>
              <input
                type="number"
                name="amount"
                [(ngModel)]="amount"
                min="1"
                step="1"
                placeholder="2500"
                required
                autofocus
              />
            </div>
          </div>

          <div class="field">
            <label>Note / Description</label>
            <input
              class="input-field"
              type="text"
              name="note"
              [(ngModel)]="note"
              placeholder="Monthly groceries & cooking oil"
            />
          </div>

          <div class="field">
            <label>Date</label>
            <input class="input-field" type="date" name="date" [(ngModel)]="date" required />
          </div>

          <button
            type="submit"
            class="btn submit-btn"
            [class.btn-red]="entryType() === 'GAVE'"
            [class.btn-green]="entryType() === 'GOT'"
            [disabled]="!amount || amount <= 0"
          >
            {{ entryType() === 'GAVE' ? 'Save You Gave (Udharo)' : 'Save You Got (Payment)' }}
          </button>
        </form>
      </div>
    </div>
  `,
  styles: [
    `
      .modal-head {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        margin-bottom: 18px;
        h2 {
          margin: 0;
          font-size: 18px;
          font-weight: 700;
        }
        p {
          margin: 4px 0 0;
          font-size: 12.5px;
          color: var(--ink-muted);
        }
      }
      .close-btn {
        border: none;
        background: transparent;
        color: var(--ink-muted);
        font-size: 16px;
        padding: 4px 8px;
        border-radius: 6px;
        &:hover {
          background: var(--bg-muted);
          color: var(--ink-primary);
        }
      }
      .type-toggle {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 8px;
        background: var(--bg-muted);
        padding: 4px;
        border-radius: 10px;
        margin-bottom: 18px;

        button {
          border: none;
          background: transparent;
          color: var(--ink-secondary);
          font-size: 13px;
          font-weight: 600;
          padding: 9px 12px;
          border-radius: 8px;
          transition: all 0.15s ease;

          &.active-gave {
            background: var(--red-main);
            color: #ffffff;
            box-shadow: var(--shadow-sm);
          }
          &.active-got {
            background: var(--green-main);
            color: #ffffff;
            box-shadow: var(--shadow-sm);
          }
        }
      }
      .modal-form {
        display: flex;
        flex-direction: column;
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
      .amount-wrap {
        display: flex;
        align-items: center;
        border: 1px solid var(--border-subtle);
        border-radius: 10px;
        background: var(--bg-page);
        padding: 0 14px;
        height: 52px;

        &:focus-within {
          border-color: var(--ink-primary);
          background: #ffffff;
        }
        .prefix {
          font-size: 16px;
          font-weight: 600;
          color: var(--ink-muted);
          margin-right: 10px;
        }
        input {
          border: none;
          background: transparent;
          width: 100%;
          font-size: 22px;
          font-weight: 700;
          color: var(--ink-primary);
          outline: none;
        }
      }
      .submit-btn {
        width: 100%;
        height: 44px;
        font-size: 14px;
        margin-top: 4px;
      }
    `,
  ],
})
export class AddEntryModalComponent implements OnInit {
  private readonly khataState = inject(KhataStateService);

  @Input({ required: true }) party!: PartyWithBalance;
  @Input() initialType: EntryType = 'GAVE';
  @Output() close = new EventEmitter<void>();

  readonly entryType = signal<EntryType>('GAVE');
  amount: number | null = null;
  note = '';
  date = new Date().toISOString().slice(0, 10);

  ngOnInit(): void {
    this.entryType.set(this.initialType);
  }

  submit(): void {
    if (!this.amount || this.amount <= 0) return;
    this.khataState.addEntry({
      partyId: this.party.id,
      type: this.entryType(),
      amount: this.amount,
      note: this.note,
      date: this.date,
    });
    this.close.emit();
  }
}
