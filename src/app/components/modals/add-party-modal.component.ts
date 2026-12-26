import { Component, EventEmitter, Input, OnInit, Output, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { EntryType, Party, PartyType } from '../../models/khata.models';
import { KhataStateService } from '../../services/khata-state.service';

@Component({
  selector: 'app-add-party-modal',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="modal-backdrop" (click)="close.emit()">
      <div class="modal-card" (click)="$event.stopPropagation()">
        <div class="modal-head">
          <div>
            <h2>{{ editParty ? 'Edit Party Details' : 'Add New Party' }}</h2>
            <p>{{ editParty ? 'Update contact and khata classification.' : 'Create a customer or supplier ledger account.' }}</p>
          </div>
          <button type="button" class="close-btn" (click)="close.emit()" aria-label="Close">✕</button>
        </div>

        <form (ngSubmit)="submit()" class="modal-form">
          <div class="field">
            <label>Party Name</label>
            <input
              class="input-field"
              type="text"
              name="name"
              [(ngModel)]="name"
              placeholder="e.g. Ram Sharma or Everest Traders"
              required
            />
          </div>

          <div class="field">
            <label>Party Type</label>
            <div class="segmented type-seg">
              <button type="button" [class.active]="type === 'CUSTOMER'" (click)="type = 'CUSTOMER'">
                Customer
              </button>
              <button type="button" [class.active]="type === 'SUPPLIER'" (click)="type = 'SUPPLIER'">
                Supplier
              </button>
            </div>
          </div>

          <div class="grid-2">
            <div class="field">
              <label>Phone Number</label>
              <input
                class="input-field"
                type="text"
                name="phone"
                [(ngModel)]="phoneNumber"
                placeholder="+977 9841234567"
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
              />
            </div>
          </div>

          @if (!editParty) {
            <div class="grid-2">
              <div class="field">
                <label>Opening Balance (Optional)</label>
                <input
                  class="input-field"
                  type="number"
                  name="openingBalance"
                  [(ngModel)]="openingBalance"
                  min="0"
                  placeholder="0"
                />
              </div>
              <div class="field">
                <label>Opening Type</label>
                <select class="select-field" name="openingType" [(ngModel)]="openingType">
                  <option value="GAVE">You Gave (Receivable)</option>
                  <option value="GOT">You Got (Payable)</option>
                </select>
              </div>
            </div>
          }

          <div class="modal-actions">
            <button type="button" class="btn btn-outline" (click)="close.emit()">Cancel</button>
            <button type="submit" class="btn btn-dark" [disabled]="!name.trim() || !phoneNumber.trim()">
              {{ editParty ? 'Save Changes' : 'Add Party' }}
            </button>
          </div>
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
      .type-seg {
        width: 100%;
        button {
          flex: 1;
        }
      }
      .grid-2 {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 12px;
      }
      .modal-actions {
        display: flex;
        justify-content: flex-end;
        gap: 10px;
        margin-top: 6px;
      }
    `,
  ],
})
export class AddPartyModalComponent implements OnInit {
  private readonly khataState = inject(KhataStateService);

  @Input() editParty: Party | null = null;
  @Output() close = new EventEmitter<void>();

  name = '';
  type: PartyType = 'CUSTOMER';
  phoneNumber = '';
  location = '';
  openingBalance: number | null = null;
  openingType: EntryType = 'GAVE';

  ngOnInit(): void {
    if (this.editParty) {
      this.name = this.editParty.name;
      this.type = this.editParty.type;
      this.phoneNumber = this.editParty.phoneNumber;
      this.location = this.editParty.location;
    }
  }

  submit(): void {
    if (!this.name.trim() || !this.phoneNumber.trim()) return;
    if (this.editParty) {
      this.khataState.updateParty(this.editParty.id, {
        name: this.name.trim(),
        type: this.type,
        phoneNumber: this.phoneNumber.trim(),
        location: this.location.trim(),
      });
    } else {
      this.khataState.addParty({
        name: this.name,
        type: this.type,
        phoneNumber: this.phoneNumber,
        location: this.location,
        openingBalance: this.openingBalance ?? 0,
        openingType: this.openingType,
      });
    }
    this.close.emit();
  }
}
