export type SavedAddress = {
  id: string;
  title: string;
  firstName: string;
  lastName: string;
  street: string;
  unit: string;
  city: string;
  postalCode: string;
  state: string;
  country: string;
  phone: string;
  isDefault: boolean;
};

export type SavedCard = {
  id: string;
  brand: string;
  last4: string;
  expiry: string;
  name: string;
};

export type AccountProfile = {
  firstName: string;
  lastName: string;
  notify: boolean;
};

const NS = "vanna_acct_";

function read<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown) {
  localStorage.setItem(key, JSON.stringify(value));
}

export function splitName(fullName: string) {
  const parts = fullName.trim().split(/\s+/);
  return {
    firstName: parts[0] || "",
    lastName: parts.slice(1).join(" "),
  };
}

export function loadAddresses(userId: number): SavedAddress[] {
  return read<SavedAddress[]>(`${NS}addr_${userId}`, []);
}

export function saveAddresses(userId: number, list: SavedAddress[]) {
  write(`${NS}addr_${userId}`, list);
}

export function loadCards(userId: number): SavedCard[] {
  return read<SavedCard[]>(`${NS}cards_${userId}`, []);
}

export function saveCards(userId: number, list: SavedCard[]) {
  write(`${NS}cards_${userId}`, list);
}

export function loadProfile(userId: number, fullName: string): AccountProfile {
  const split = splitName(fullName);
  return read<AccountProfile>(`${NS}profile_${userId}`, {
    firstName: split.firstName,
    lastName: split.lastName,
    notify: true,
  });
}

export function saveProfile(userId: number, profile: AccountProfile) {
  write(`${NS}profile_${userId}`, profile);
}

export const COUNTRIES = ["Cambodia", "Thailand", "Vietnam", "Singapore", "United States"];

export const KH_PROVINCES = [
  "Phnom Penh",
  "Siem Reap",
  "Battambang",
  "Sihanoukville",
  "Kampong Cham",
  "Kandal",
  "Prey Veng",
  "Takeo",
  "Kampot",
  "Kep",
  "Koh Kong",
  "Pursat",
  "Banteay Meanchey",
  "Oddar Meanchey",
  "Preah Vihear",
  "Stung Treng",
  "Ratanakiri",
  "Mondulkiri",
  "Kratie",
  "Svay Rieng",
  "Kampong Thom",
  "Kampong Speu",
  "Kampong Chhnang",
  "Pailin",
  "Tbong Khmum",
];
