import { Injectable, computed, effect, signal } from '@angular/core';
import {
  BusinessProfile,
  EntryType,
  KhataPreferences,
  LedgerEntry,
  LedgerEntryWithBalance,
  Party,
  PartyType,
  PartyWithBalance,
} from '../models/khata.models';

interface PersistedKhataState {
  profile: BusinessProfile;
  preferences: KhataPreferences;
  parties: Party[];
  entries: LedgerEntry[];
  selectedPartyId: string | null;
}

const STORAGE_KEY = 'udharobook_khata_state_v1';

const DEFAULT_PROFILE: BusinessProfile = {
  shopName: 'Shrestha Kirana Pasal',
  ownerName: 'Suman Shrestha',
  phoneNumber: '+977 9841000100',
  email: 'suman@shresthakirana.com',
  location: 'Patan Dhoka, Lalitpur',
  verified: true,
};

const DEFAULT_PREFERENCES: KhataPreferences = {
  currencyFormat: 'NPR',
  calendarSystem: 'AD',
  includePaymentQr: true,
  weeklyOverdueDigest: true,
};

const DEFAULT_PARTIES: Party[] = [
  {
    id: 'p-ram',
    name: 'Ram Sharma',
    type: 'CUSTOMER',
    phoneNumber: '+977 9841234567',
    location: 'Patan Dhoka, Lalitpur',
    lastActivityLabel: '2 hours ago',
    createdAt: '2026-07-01T09:00:00.000Z',
  },
  {
    id: 'p-sita',
    name: 'Sita Grocery',
    type: 'CUSTOMER',
    phoneNumber: '+977 9851098765',
    location: 'Kalimati, Kathmandu',
    lastActivityLabel: 'Yesterday',
    createdAt: '2026-07-05T10:00:00.000Z',
  },
  {
    id: 'p-hari',
    name: 'Hari Hardware',
    type: 'SUPPLIER',
    phoneNumber: '+977 9803123456',
    location: 'Teku Road, Kathmandu',
    lastActivityLabel: '2 days ago',
    createdAt: '2026-07-10T11:00:00.000Z',
  },
  {
    id: 'p-bikash',
    name: 'Bikash Traders',
    type: 'SUPPLIER',
    phoneNumber: '+977 9812345678',
    location: 'Asan Bazaar, Kathmandu',
    lastActivityLabel: '20 Dec 2026',
    createdAt: '2026-08-02T12:00:00.000Z',
  },
  {
    id: 'p-nabil',
    name: 'Nabil Electronics',
    type: 'CUSTOMER',
    phoneNumber: '+977 9849876543',
    location: 'New Road, Kathmandu',
    lastActivityLabel: '18 Dec 2026',
    createdAt: '2026-08-14T13:00:00.000Z',
  },
  {
    id: 'p-prakash',
    name: 'Prakash Dairy',
    type: 'CUSTOMER',
    phoneNumber: '+977 9843210987',
    location: 'Baneshwor, Kathmandu',
    lastActivityLabel: '15 Dec 2026',
    createdAt: '2026-09-01T08:00:00.000Z',
  },
];

const DEFAULT_ENTRIES: LedgerEntry[] = [
  // Ram Sharma -> Net +14,500
  {
    id: 'e-ram-1',
    partyId: 'p-ram',
    type: 'GAVE',
    amount: 7800,
    note: 'Opening balance & household supplies',
    date: '2026-12-02',
    createdAt: '2026-12-02T10:00:00.000Z',
  },
  {
    id: 'e-ram-2',
    partyId: 'p-ram',
    type: 'GOT',
    amount: 5000,
    note: 'Partial cash payment',
    date: '2026-12-10',
    createdAt: '2026-12-10T14:20:00.000Z',
  },
  {
    id: 'e-ram-3',
    partyId: 'p-ram',
    type: 'GAVE',
    amount: 8200,
    note: 'Cooking oil, lentils & spices',
    date: '2026-12-15',
    createdAt: '2026-12-15T11:30:00.000Z',
  },
  {
    id: 'e-ram-4',
    partyId: 'p-ram',
    type: 'GOT',
    amount: 3000,
    note: 'Cash settlement via eSewa',
    date: '2026-12-20',
    createdAt: '2026-12-20T16:45:00.000Z',
  },
  {
    id: 'e-ram-5',
    partyId: 'p-ram',
    type: 'GAVE',
    amount: 6500,
    note: 'Monthly groceries & Jeera Masino rice (25 kg)',
    date: '2026-12-24',
    createdAt: '2026-12-24T09:15:00.000Z',
  },

  // Sita Grocery -> Net +18,600
  {
    id: 'e-sita-1',
    partyId: 'p-sita',
    type: 'GAVE',
    amount: 14200,
    note: 'Wholesale flour & pulses sacks',
    date: '2026-12-04',
    createdAt: '2026-12-04T09:00:00.000Z',
  },
  {
    id: 'e-sita-2',
    partyId: 'p-sita',
    type: 'GOT',
    amount: 8000,
    note: 'Bank transfer - NIC Asia',
    date: '2026-12-18',
    createdAt: '2026-12-18T12:00:00.000Z',
  },
  {
    id: 'e-sita-3',
    partyId: 'p-sita',
    type: 'GAVE',
    amount: 12400,
    note: 'Wholesale sugar & tea cartons',
    date: '2026-12-24',
    createdAt: '2026-12-24T11:10:00.000Z',
  },

  // Hari Hardware -> Net -5,200
  {
    id: 'e-hari-1',
    partyId: 'p-hari',
    type: 'GOT',
    amount: 11400,
    note: 'Shop shelving & metal brackets',
    date: '2026-12-06',
    createdAt: '2026-12-06T10:30:00.000Z',
  },
  {
    id: 'e-hari-2',
    partyId: 'p-hari',
    type: 'GAVE',
    amount: 6200,
    note: 'PVC pipes & electrical fittings (supplier bill)',
    date: '2026-12-22',
    createdAt: '2026-12-22T15:00:00.000Z',
  },

  // Bikash Traders -> Net -7,600
  {
    id: 'e-bikash-1',
    partyId: 'p-bikash',
    type: 'GOT',
    amount: 14600,
    note: 'Bulk dry goods & spices stock',
    date: '2026-12-08',
    createdAt: '2026-12-08T13:00:00.000Z',
  },
  {
    id: 'e-bikash-2',
    partyId: 'p-bikash',
    type: 'GAVE',
    amount: 7000,
    note: 'Fonepay supplier settlement',
    date: '2026-12-20',
    createdAt: '2026-12-20T17:00:00.000Z',
  },

  // Nabil Electronics -> Net +7,800
  {
    id: 'e-nabil-1',
    partyId: 'p-nabil',
    type: 'GAVE',
    amount: 7800,
    note: 'LED bulbs & store inverter accessories',
    date: '2026-12-18',
    createdAt: '2026-12-18T15:30:00.000Z',
  },

  // Prakash Dairy -> Net +4,300
  {
    id: 'e-prakash-1',
    partyId: 'p-prakash',
    type: 'GAVE',
    amount: 6300,
    note: 'Ghee tins & packaged dairy',
    date: '2026-12-15',
    createdAt: '2026-12-15T08:45:00.000Z',
  },
  {
    id: 'e-prakash-2',
    partyId: 'p-prakash',
    type: 'GOT',
    amount: 2000,
    note: 'Cash collection',
    date: '2026-12-16',
    createdAt: '2026-12-16T09:15:00.000Z',
  },
];

@Injectable({ providedIn: 'root' })
export class KhataStateService {
  private readonly initialState = this.loadInitialState();

  readonly profile = signal<BusinessProfile>(this.initialState.profile);
  readonly preferences = signal<KhataPreferences>(this.initialState.preferences);
  readonly parties = signal<Party[]>(this.initialState.parties);
  readonly entries = signal<LedgerEntry[]>(this.initialState.entries);
  readonly selectedPartyId = signal<string | null>(this.initialState.selectedPartyId);

  readonly partiesWithBalance = computed<PartyWithBalance[]>(() => {
    const allEntries = this.entries();
    return this.parties().map((party) => {
      const partyEntries = allEntries.filter((e) => e.partyId === party.id);
      const totalGave = partyEntries
        .filter((e) => e.type === 'GAVE')
        .reduce((sum, e) => sum + e.amount, 0);
      const totalGot = partyEntries
        .filter((e) => e.type === 'GOT')
        .reduce((sum, e) => sum + e.amount, 0);
      return {
        ...party,
        netBalance: totalGave - totalGot,
        totalGave,
        totalGot,
        entryCount: partyEntries.length,
        initials: this.getInitials(party.name),
      };
    });
  });

  readonly selectedParty = computed<PartyWithBalance | null>(() => {
    const id = this.selectedPartyId();
    const list = this.partiesWithBalance();
    if (!list.length) return null;
    return list.find((p) => p.id === id) ?? list[0];
  });

  readonly selectedPartyLedger = computed<LedgerEntryWithBalance[]>(() => {
    const party = this.selectedParty();
    if (!party) return [];
    const chronological = this.entries()
      .filter((e) => e.partyId === party.id)
      .sort((a, b) => a.date.localeCompare(b.date) || a.createdAt.localeCompare(b.createdAt));

    let running = 0;
    const withBalance = chronological.map((entry) => {
      running += entry.type === 'GAVE' ? entry.amount : -entry.amount;
      return { ...entry, runningBalance: running };
    });

    // Display newest first in table, matching the design
    return withBalance.reverse();
  });

  readonly totalToReceive = computed(() =>
    this.partiesWithBalance()
      .filter((p) => p.netBalance > 0)
      .reduce((sum, p) => sum + p.netBalance, 0)
  );

  readonly totalToPay = computed(() =>
    this.partiesWithBalance()
      .filter((p) => p.netBalance < 0)
      .reduce((sum, p) => sum + Math.abs(p.netBalance), 0)
  );

  readonly netBalance = computed(() => this.totalToReceive() - this.totalToPay());

  readonly receivableAccountCount = computed(
    () => this.partiesWithBalance().filter((p) => p.netBalance > 0).length
  );

  readonly payableAccountCount = computed(
    () => this.partiesWithBalance().filter((p) => p.netBalance < 0).length
  );

  readonly customerCount = computed(
    () => this.parties().filter((p) => p.type === 'CUSTOMER').length
  );

  readonly supplierCount = computed(
    () => this.parties().filter((p) => p.type === 'SUPPLIER').length
  );

  constructor() {
    effect(() => {
      const snapshot: PersistedKhataState = {
        profile: this.profile(),
        preferences: this.preferences(),
        parties: this.parties(),
        entries: this.entries(),
        selectedPartyId: this.selectedPartyId(),
      };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
      } catch {
        // Ignore storage quota errors
      }
    });
  }

  selectParty(partyId: string): void {
    this.selectedPartyId.set(partyId);
  }

  addParty(payload: {
    name: string;
    type: PartyType;
    phoneNumber: string;
    location: string;
    openingBalance?: number;
    openingType?: EntryType;
  }): Party {
    const newParty: Party = {
      id: `p-${Date.now()}`,
      name: payload.name.trim(),
      type: payload.type,
      phoneNumber: payload.phoneNumber.trim(),
      location: payload.location.trim() || 'Kathmandu, Nepal',
      lastActivityLabel: 'Just now',
      createdAt: new Date().toISOString(),
    };

    this.parties.update((list) => [newParty, ...list]);
    this.selectedPartyId.set(newParty.id);

    if (payload.openingBalance && payload.openingBalance > 0) {
      this.addEntry({
        partyId: newParty.id,
        type: payload.openingType ?? 'GAVE',
        amount: payload.openingBalance,
        note: 'Opening balance',
        date: new Date().toISOString().slice(0, 10),
      });
    }

    return newParty;
  }

  updateParty(
    partyId: string,
    updates: Partial<Pick<Party, 'name' | 'type' | 'phoneNumber' | 'location'>>
  ): void {
    this.parties.update((list) =>
      list.map((p) => (p.id === partyId ? { ...p, ...updates } : p))
    );
  }

  addEntry(payload: {
    partyId: string;
    type: EntryType;
    amount: number;
    note: string;
    date: string;
  }): void {
    const entry: LedgerEntry = {
      id: `e-${Date.now()}`,
      partyId: payload.partyId,
      type: payload.type,
      amount: Math.round(Number(payload.amount)),
      note: payload.note.trim() || (payload.type === 'GAVE' ? 'Credit given' : 'Payment received'),
      date: payload.date,
      createdAt: new Date().toISOString(),
    };

    this.entries.update((list) => [entry, ...list]);
    this.parties.update((list) =>
      list.map((p) => (p.id === payload.partyId ? { ...p, lastActivityLabel: 'Just now' } : p))
    );
  }

  deleteEntry(entryId: string): void {
    this.entries.update((list) => list.filter((e) => e.id !== entryId));
  }

  updateProfile(profile: BusinessProfile): void {
    this.profile.set({ ...profile });
  }

  updatePreferences(preferences: KhataPreferences): void {
    this.preferences.set({ ...preferences });
  }

  resetLedgerData(): void {
    this.parties.set(DEFAULT_PARTIES);
    this.entries.set(DEFAULT_ENTRIES);
    this.selectedPartyId.set(DEFAULT_PARTIES[0].id);
  }

  exportBackupJson(): void {
    const data = {
      exportedAt: new Date().toISOString(),
      profile: this.profile(),
      preferences: this.preferences(),
      parties: this.parties(),
      entries: this.entries(),
    };
    this.triggerDownload(
      JSON.stringify(data, null, 2),
      `udharobook-backup-${new Date().toISOString().slice(0, 10)}.json`,
      'application/json'
    );
  }

  exportStatementCsv(entriesToExport?: LedgerEntry[]): void {
    const partyMap = new Map(this.parties().map((p) => [p.id, p.name]));
    const rows = (entriesToExport ?? this.entries())
      .slice()
      .sort((a, b) => b.date.localeCompare(a.date))
      .map((e) => [
        e.date,
        `"${(partyMap.get(e.partyId) ?? 'Unknown').replace(/"/g, '""')}"`,
        `"${e.note.replace(/"/g, '""')}"`,
        e.type === 'GAVE' ? String(e.amount) : '',
        e.type === 'GOT' ? String(e.amount) : '',
      ]);

    const csv = [
      'Date,Party,Description / Note,You Gave (Udharo),You Got (Payment)',
      ...rows.map((r) => r.join(',')),
    ].join('\n');

    this.triggerDownload(
      csv,
      `udharobook-statement-${new Date().toISOString().slice(0, 10)}.csv`,
      'text/csv;charset=utf-8;'
    );
  }

  exportPartyListCsv(): void {
    const rows = this.partiesWithBalance().map((p) => [
      `"${p.name.replace(/"/g, '""')}"`,
      p.type,
      `"${p.phoneNumber}"`,
      `"${p.location.replace(/"/g, '""')}"`,
      p.lastActivityLabel,
      String(p.netBalance),
    ]);

    const csv = [
      'Party Name,Type,Phone Number,Location,Last Activity,Net Balance (Rs.)',
      ...rows.map((r) => r.join(',')),
    ].join('\n');

    this.triggerDownload(
      csv,
      `udharobook-parties-${new Date().toISOString().slice(0, 10)}.csv`,
      'text/csv;charset=utf-8;'
    );
  }

  formatRs(amount: number, showPlus = false): string {
    const abs = Math.abs(Math.round(amount));
    const formatted = abs.toLocaleString('en-IN');
    if (amount < 0) return `-Rs. ${formatted}`;
    if (showPlus && amount > 0) return `+Rs. ${formatted}`;
    return `Rs. ${formatted}`;
  }

  formatDate(isoDate: string): string {
    const parsed = new Date(`${isoDate}T00:00:00`);
    if (Number.isNaN(parsed.getTime())) return isoDate;
    return parsed.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  }

  getInitials(name: string): string {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return 'UB';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  }

  private triggerDownload(content: string, filename: string, mimeType: string): void {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = filename;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  private loadInitialState(): PersistedKhataState {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as PersistedKhataState;
        if (parsed && Array.isArray(parsed.parties) && Array.isArray(parsed.entries)) {
          return {
            profile: { ...DEFAULT_PROFILE, ...parsed.profile },
            preferences: { ...DEFAULT_PREFERENCES, ...parsed.preferences },
            parties: parsed.parties,
            entries: parsed.entries,
            selectedPartyId: parsed.selectedPartyId ?? parsed.parties[0]?.id ?? null,
          };
        }
      }
    } catch {
      // Fallback to default seed data
    }

    return {
      profile: DEFAULT_PROFILE,
      preferences: DEFAULT_PREFERENCES,
      parties: DEFAULT_PARTIES,
      entries: DEFAULT_ENTRIES,
      selectedPartyId: DEFAULT_PARTIES[0].id,
    };
  }
}
