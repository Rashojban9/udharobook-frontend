export type PartyType = 'CUSTOMER' | 'SUPPLIER';
export type EntryType = 'GAVE' | 'GOT';

export interface Party {
  id: string;
  name: string;
  type: PartyType;
  phoneNumber: string;
  location: string;
  lastActivityLabel: string;
  createdAt: string;
}

export interface LedgerEntry {
  id: string;
  partyId: string;
  type: EntryType;
  amount: number;
  note: string;
  date: string; // YYYY-MM-DD
  createdAt: string;
}

export interface BusinessProfile {
  shopName: string;
  ownerName: string;
  phoneNumber: string;
  email: string;
  location: string;
  verified: boolean;
}

export interface KhataPreferences {
  currencyFormat: 'NPR' | 'INR';
  calendarSystem: 'AD' | 'BS';
  includePaymentQr: boolean;
  weeklyOverdueDigest: boolean;
}

export interface PartyWithBalance extends Party {
  netBalance: number;
  totalGave: number;
  totalGot: number;
  entryCount: number;
  initials: string;
}

export interface LedgerEntryWithBalance extends LedgerEntry {
  runningBalance: number;
  partyName?: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface SignupPayload {
  shopName: string;
  ownerName: string;
  phoneNumber: string;
  email: string;
  password: string;
  location: string;
}
