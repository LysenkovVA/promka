"use client"

import { createSlice, PayloadAction } from "@reduxjs/toolkit"
import { DetailsReduxSchema } from "@/lib/redux/model/types/DetailsReduxSchema"
import { Study } from "../types/study.schema"
import { getStudyByIdThunk } from "../thunks/get-study-by-id.thunk"
import { updateStudyThunk } from "../thunks/update-study.thunk"

const initialState: DetailsReduxSchema<Study> = {
  entityData: { studyLocation: "AT_COMPANY" },
  error: "",
  isFetching: false,
  isSaving: false,
  _isInitialized: false,
}

export const studyDetailsSlice = createSlice({
  name: "studyDetailsSlice",
  initialState,
  reducers: {
    setInitialized: (
      state,
      action: PayloadAction<{ isInitialized: boolean }>
    ) => {
      state._isInitialized = action.payload.isInitialized
    },
  },
  extraReducers: (builder) => {
    builder
      // Получение по id
      .addCase(getStudyByIdThunk.pending, (state, action) => {
        state.isFetching = true
        state.isSaving = false
        state.error = ""
        state.entityData = { studyLocation: "AT_COMPANY" }
        state._isInitialized = false
      })
      .addCase(getStudyByIdThunk.fulfilled, (state, action) => {
        state.isFetching = false
        state.isSaving = false
        state.error = ""
        state.entityData = action.payload.data!
        state._isInitialized = true
      })
      .addCase(getStudyByIdThunk.rejected, (state, action) => {
        state.isFetching = false
        state.isSaving = false
        state.error = action.payload
        state.entityData = { studyLocation: "AT_COMPANY" }
        state._isInitialized = true
      })
      .addCase(updateStudyThunk.fulfilled, (state, action) => {
        state.isFetching = false
        state.isSaving = false
        state.error = ""
        state.entityData = action.payload.data
      })
  },
})

export const { actions: studyDetailsActions, reducer: studyDetailsReducer } =
  studyDetailsSlice
