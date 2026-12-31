import { createAsyncThunk } from "@reduxjs/toolkit";
import apiClient from "../apiClient";
import { appendPaginationQuery, DEFAULT_PAGE_SIZE } from "../../utils/pagination";

export const fetchScreenshots = createAsyncThunk(
  "screenshots/fetchScreenshots",
  async (params = {}, { rejectWithValue }) => {
    try {
      if (params?.all) {
        const batchSize = 100;
        const firstParams = new URLSearchParams({
          page: "1",
          page_size: String(batchSize),
          limit: String(batchSize),
        });
        const firstData = await apiClient.get(
          `/api/screenshots/?${firstParams.toString()}`
        );
        const firstItems = Array.isArray(firstData)
          ? firstData
          : Array.isArray(firstData?.items)
          ? firstData.items
          : Array.isArray(firstData?.results)
          ? firstData.results
          : [];
        const meta = firstData?.pagination || {};
        const serverPageSize = Math.max(
          1,
          Number(meta.page_size || firstItems.length || batchSize)
        );
        const total = Math.max(
          firstItems.length,
          Number(meta.total ?? meta.count ?? firstData?.total ?? firstItems.length)
        );
        const totalPages = Math.max(
          1,
          Number(meta.total_pages ?? Math.ceil(total / serverPageSize))
        );

        let allItems = [...firstItems];
        if (totalPages > 1) {
          const restPages = Array.from(
            { length: Math.min(totalPages - 1, 25) },
            (_, idx) => idx + 2
          );
          const restResponses = await Promise.all(
            restPages.map((p) => {
              const sp = new URLSearchParams({
                page: String(p),
                page_size: String(serverPageSize),
                limit: String(serverPageSize),
              });
              return apiClient.get(`/api/screenshots/?${sp.toString()}`);
            })
          );
          restResponses.forEach((resp) => {
            const pageItems = Array.isArray(resp)
              ? resp
              : Array.isArray(resp?.items)
              ? resp.items
              : Array.isArray(resp?.results)
              ? resp.results
              : [];
            allItems.push(...pageItems);
          });
        }

        // Deduplicate by id while preserving newest-first server order
        const seen = new Set();
        const uniqueItems = [];
        allItems.forEach((item) => {
          const key = item?.id;
          if (key === undefined || key === null) {
            uniqueItems.push(item);
            return;
          }
          if (!seen.has(key)) {
            seen.add(key);
            uniqueItems.push(item);
          }
        });

        return {
          ...(firstData && typeof firstData === "object" && !Array.isArray(firstData)
            ? firstData
            : {}),
          items: uniqueItems,
          pagination: {
            total: uniqueItems.length,
            page: 1,
            page_size: uniqueItems.length || batchSize,
            total_pages: 1,
            has_next: false,
            has_prev: false,
          },
        };
      }

      const searchParams = appendPaginationQuery(
        new URLSearchParams(),
        params,
        DEFAULT_PAGE_SIZE
      );
      const data = await apiClient.get(`/api/screenshots/?${searchParams.toString()}`);
      return data;
    } catch (err) {
      return rejectWithValue(err.message || "Failed to fetch screenshots");
    }
  }
);

export const uploadScreenshots = createAsyncThunk(
  "screenshots/uploadScreenshots",
  async ({ files, combine = false }, { rejectWithValue }) => {
    try {
      const formData = new FormData();
      const fileList = Array.from(files || []);
      fileList.forEach((file) => {
        formData.append("files", file);
      });
      if (combine) {
        formData.append("combine", "true");
      }

      const combineQuery = combine ? "true" : "false";
      const data = await apiClient.post(
        `/api/screenshots/?combine=${combineQuery}`,
        formData
      );
      return data;
    } catch (err) {
      return rejectWithValue(err.message || "Failed to upload screenshots");
    }
  }
);

export const deleteScreenshot = createAsyncThunk(
  "screenshots/deleteScreenshot",
  async (id, { rejectWithValue }) => {
    try {
      await apiClient.delete(`/api/screenshots/${id}/`);
      return id;
    } catch (err) {
      return rejectWithValue(err.message || "Failed to delete screenshot");
    }
  }
);

export const retryScreenshot = createAsyncThunk(
  "screenshots/retryScreenshot",
  async (id, { rejectWithValue }) => {
    try {
      const data = await apiClient.post(`/api/screenshots/${id}/retry/`);
      return { id, data };
    } catch (err) {
      return rejectWithValue(err.message || "Failed to retry screenshot");
    }
  }
);

export const fetchScreenshotJobDetail = createAsyncThunk(
  "screenshots/fetchJobDetail",
  async (jobId, { rejectWithValue }) => {
    try {
      const data = await apiClient.get(`/api/jobs/${jobId}/`);
      return data;
    } catch (err) {
      return rejectWithValue(err.message || "Failed to load job details");
    }
  }
);
