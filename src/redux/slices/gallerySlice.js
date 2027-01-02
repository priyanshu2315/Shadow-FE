import { createSlice } from "@reduxjs/toolkit";
import { fetchGalleries } from "../actions/galleryActions.js";
import { addItemCases, itemState } from "../sliceHelpers.js";

// `data` is the whole list, newest first. The API has no pages here: an account has at most 20 galleries.
const gallerySlice = createSlice({
  name: "galleries",
  initialState: itemState,
  reducers: {},
  extraReducers: (builder) => addItemCases(builder, fetchGalleries),
});

export default gallerySlice.reducer;
