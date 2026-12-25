import { createSlice } from "@reduxjs/toolkit";
import {
  fetchSettings,
  fetchIntegrations,
  saveVaultRules,
  testVaultRule,
  saveSheetColumns,
  saveAiSettings,
  saveAiPrompt,
  revertLatestAiPrompt,
  resetAiPrompt,
} from "../thunks/settingsThunks";

function applyPromptPayload(state, data) {
  if (!data || typeof data !== "object") return;
  if (typeof data.prompt === "string") state.prompt = data.prompt;
  if (typeof data.basePrompt === "string") state.basePrompt = data.basePrompt;
  if (typeof data.defaultPrompt === "string") state.defaultPrompt = data.defaultPrompt;
  if (typeof data.isCustomPrompt === "boolean") {
    state.isCustomPrompt = data.isCustomPrompt;
  }
  if (typeof data.isBaseLocked === "boolean") {
    state.isBaseLocked = data.isBaseLocked;
  }
  if (data.promptHistoryCount !== undefined && data.promptHistoryCount !== null) {
    state.promptHistoryCount = Number(data.promptHistoryCount) || 0;
  }
  if (Array.isArray(data.promptChangeLogs)) {
    state.promptChangeLogs = data.promptChangeLogs;
  }
  if (data.ai && typeof data.ai === "object") {
    state.ai = data.ai;
  } else if (
    data.extraInstructions !== undefined ||
    data.customPrompt !== undefined
  ) {
    state.ai = {
      ...(state.ai || {}),
      ...(data.provider !== undefined ? { provider: data.provider } : {}),
      ...(data.extraInstructions !== undefined
        ? { extraInstructions: data.extraInstructions }
        : {}),
      ...(data.customPrompt !== undefined
        ? { customPrompt: data.customPrompt }
        : {}),
    };
  }
}

function parseVaultsList(data) {
  if (Array.isArray(data?.vaults) && data.vaults.length > 0) {
    return data.vaults;
  }
  if (typeof data?.vault === "string" && data.vault.trim()) {
    return data.vault
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
  }
  return null;
}

const initialState = {
  rules: {
    homeCountry: "",
    remoteVault: "",
    globalVault: "",
    tiers: [],
  },
  ai: null,
  columns: [],
  providers: null,
  vaults: [],
  prompt: "",
  basePrompt: "",
  defaultPrompt: "",
  isCustomPrompt: false,
  isBaseLocked: true,
  promptHistoryCount: 0,
  promptChangeLogs: [],
  integrations: null,
  loading: false,
  loaded: false,
  loadingIntegrations: false,
  loadedIntegrations: false,
  savingRules: false,
  savingColumns: false,
  savingAi: false,
  testingRule: false,
  testResultVaults: null,
  testRuleError: null,
  error: null,
  integrationsError: null,
};

const settingsSlice = createSlice({
  name: "settings",
  initialState,
  reducers: {
    clearTestResult: (state) => {
      state.testResultVaults = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // fetchSettings
      .addCase(fetchSettings.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchSettings.fulfilled, (state, action) => {
        state.loading = false;
        state.loaded = true;
        state.error = null;
        const data = action.payload || {};
        if (data.rules) {
          state.rules = {
            homeCountry: data.rules.homeCountry || "",
            remoteVault: data.rules.remoteVault || "",
            globalVault: data.rules.globalVault || "",
            tiers: Array.isArray(data.rules.tiers) ? data.rules.tiers : [],
          };
        }
        if (data.ai) state.ai = data.ai;
        if (Array.isArray(data.columns)) state.columns = data.columns;
        if (data.providers) state.providers = data.providers;
        if (Array.isArray(data.vaults)) state.vaults = data.vaults;
        applyPromptPayload(state, data);
      })
      .addCase(fetchSettings.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // saveVaultRules
      .addCase(saveVaultRules.pending, (state) => {
        state.savingRules = true;
        state.error = null;
      })
      .addCase(saveVaultRules.fulfilled, (state, action) => {
        state.savingRules = false;
        const { payload, data } = action.payload || {};
        if (data?.rules) {
          state.rules = data.rules;
        } else if (payload) {
          state.rules = payload;
        }
      })
      .addCase(saveVaultRules.rejected, (state, action) => {
        state.savingRules = false;
        state.error = action.payload;
      })
      // testVaultRule
      .addCase(testVaultRule.pending, (state) => {
        state.testingRule = true;
        state.testRuleError = null;
      })
      .addCase(testVaultRule.fulfilled, (state, action) => {
        state.testingRule = false;
        state.testRuleError = null;
        const parsed = parseVaultsList(action.payload);
        state.testResultVaults = parsed || [];
      })
      .addCase(testVaultRule.rejected, (state, action) => {
        state.testingRule = false;
        state.testResultVaults = [];
        state.testRuleError = action.payload || "Failed to test rule";
      })
      // saveSheetColumns
      .addCase(saveSheetColumns.pending, (state) => {
        state.savingColumns = true;
        state.error = null;
      })
      .addCase(saveSheetColumns.fulfilled, (state, action) => {
        state.savingColumns = false;
        const { columns, data } = action.payload || {};
        if (Array.isArray(data?.columns)) {
          state.columns = data.columns;
        } else if (Array.isArray(columns)) {
          state.columns = columns;
        }
      })
      .addCase(saveSheetColumns.rejected, (state, action) => {
        state.savingColumns = false;
        state.error = action.payload;
      })
      // saveAiSettings
      .addCase(saveAiSettings.pending, (state) => {
        state.savingAi = true;
        state.error = null;
      })
      .addCase(saveAiSettings.fulfilled, (state, action) => {
        state.savingAi = false;
        const { payload, data } = action.payload || {};
        if (data && typeof data === "object" && data.provider) {
          state.ai = data;
        } else if (data?.ai) {
          state.ai = data.ai;
        } else if (payload) {
          state.ai = payload;
        }
        applyPromptPayload(state, data);
      })
      .addCase(saveAiSettings.rejected, (state, action) => {
        state.savingAi = false;
        state.error = action.payload;
      })
      // saveAiPrompt
      .addCase(saveAiPrompt.pending, (state) => {
        state.savingAi = true;
        state.error = null;
      })
      .addCase(saveAiPrompt.fulfilled, (state, action) => {
        state.savingAi = false;
        const { payload, data } = action.payload || {};
        if (payload && !data?.ai && data?.extraInstructions === undefined) {
          state.ai = { ...(state.ai || {}), ...payload };
        }
        applyPromptPayload(state, data);
      })
      .addCase(saveAiPrompt.rejected, (state, action) => {
        state.savingAi = false;
        state.error = action.payload;
      })
      // revertLatestAiPrompt
      .addCase(revertLatestAiPrompt.pending, (state) => {
        state.savingAi = true;
        state.error = null;
      })
      .addCase(revertLatestAiPrompt.fulfilled, (state, action) => {
        state.savingAi = false;
        applyPromptPayload(state, action.payload?.data);
      })
      .addCase(revertLatestAiPrompt.rejected, (state, action) => {
        state.savingAi = false;
        state.error = action.payload;
      })
      // resetAiPrompt
      .addCase(resetAiPrompt.pending, (state) => {
        state.savingAi = true;
        state.error = null;
      })
      .addCase(resetAiPrompt.fulfilled, (state, action) => {
        state.savingAi = false;
        applyPromptPayload(state, action.payload?.data);
      })
      .addCase(resetAiPrompt.rejected, (state, action) => {
        state.savingAi = false;
        state.error = action.payload;
      })
      // fetchIntegrations
      .addCase(fetchIntegrations.pending, (state) => {
        state.loadingIntegrations = true;
        state.integrationsError = null;
      })
      .addCase(fetchIntegrations.fulfilled, (state, action) => {
        state.loadingIntegrations = false;
        state.loadedIntegrations = true;
        state.integrationsError = null;
        state.integrations = action.payload || null;
      })
      .addCase(fetchIntegrations.rejected, (state, action) => {
        state.loadingIntegrations = false;
        state.integrationsError = action.payload;
      });
  },
});

export const { clearTestResult } = settingsSlice.actions;
export default settingsSlice.reducer;
