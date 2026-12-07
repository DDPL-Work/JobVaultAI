export const INITIAL_VAULT_CONFIGS = [
  {
    id: "v-early-career",
    name: "Early Career Access Vault",
    type: "tier",
    tier_index: 0,
    min_exp: 0,
    max_exp: 5,
    desc: "India · 0–5 yrs (Freshers & 0 to 5 yrs)",
    description: "India · 0–5 yrs (Freshers & 0 to 5 yrs)",
    is_active: true,
  },
  {
    id: "v-management",
    name: "Management Access Vault",
    type: "tier",
    tier_index: 1,
    min_exp: 5,
    max_exp: 10,
    desc: "India · 5–10 yrs (5 to 10 yrs)",
    description: "India · 5–10 yrs (5 to 10 yrs)",
    is_active: true,
  },
  {
    id: "v-leadership",
    name: "Leadership Access Vault",
    type: "tier",
    tier_index: 2,
    min_exp: 10,
    max_exp: 15,
    desc: "India · 10–15 yrs (10 to 15 yrs)",
    description: "India · 10–15 yrs (10 to 15 yrs)",
    is_active: true,
  },
  {
    id: "v-executive",
    name: "Executive Access Vault",
    type: "tier",
    tier_index: 3,
    min_exp: 15,
    max_exp: null,
    desc: "India · 15+ yrs (CXO, VP, Director & Executives)",
    description: "India · 15+ yrs (CXO, VP, Director & Executives)",
    is_active: true,
  },
  {
    id: "v-remote",
    name: "Remote Access Vault",
    type: "remote",
    tier_index: null,
    min_exp: null,
    max_exp: null,
    desc: "Remote / work from anywhere",
    description: "Remote / work from anywhere",
    is_active: true,
  },
  {
    id: "v-global",
    name: "UAE & Global Access Vault",
    type: "global",
    tier_index: null,
    min_exp: null,
    max_exp: null,
    desc: "Outside India / International & UAE roles",
    description: "Outside India / International & UAE roles",
    is_active: true,
  },
];

export const VAULT_STORAGE_KEY = "jobvault_vault_configs";

const LEGACY_VAULT_NAMES = new Set([
  "India · Fresher",
  "India · Junior",
  "India · Mid-level",
  "India · Senior",
]);

/**
 * Loads vault configurations from sessionStorage or returns defaults
 */
export function loadVaultConfigs() {
  try {
    const raw = sessionStorage.getItem(VAULT_STORAGE_KEY);
    if (!raw) return INITIAL_VAULT_CONFIGS;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      const hasOnlyLegacyDefaults = parsed.some((v) =>
        LEGACY_VAULT_NAMES.has(v?.name)
      );
      if (!hasOnlyLegacyDefaults) {
        return parsed;
      }
    }
  } catch (err) {
    console.error("Error loading vault configs:", err);
  }
  return INITIAL_VAULT_CONFIGS;
}

/**
 * Persists vault configurations to sessionStorage
 */
export function saveVaultConfigs(configs) {
  try {
    sessionStorage.setItem(VAULT_STORAGE_KEY, JSON.stringify(configs));
  } catch (err) {
    console.error("Error saving vault configs:", err);
  }
}

export const VAULT_CONFIGS = INITIAL_VAULT_CONFIGS;
