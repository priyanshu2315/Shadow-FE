import { createAsyncThunk } from "@reduxjs/toolkit";

// Wraps createAsyncThunk once, so no thunk or component needs its own try/catch.
// `payload` of a rejected action is { status, code, message }, or { canceled: true }.
export const createAppThunk = (type, fn) =>
  createAsyncThunk(type, async (arg, thunkAPI) => {
    try {
      return await fn(arg, thunkAPI);
    } catch (error) {
      if (error.code === "ERR_CANCELED") return thunkAPI.rejectWithValue({ canceled: true });
      return thunkAPI.rejectWithValue(error);
    }
  });

// For thunks used with useFetch: `background` means a quiet reload after a live update.
export const createFetchThunk = (type, fn) =>
  createAppThunk(type, ({ background = false, ...arg }, { signal }) => fn(arg, { signal, silent: background }));
