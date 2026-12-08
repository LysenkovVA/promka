import { createSelector } from "@reduxjs/toolkit"
import { GlobalStateSchema } from "@/lib/redux"

const getStudyDetails = (state: GlobalStateSchema) => {
  return state.studyDetailsSchema ?? undefined
}

export const getStudyDetailsData = createSelector(
  getStudyDetails,
  (schema) => schema?.entityData ?? undefined
)

export const getStudyDetailsIsFetching = createSelector(
  getStudyDetails,
  (schema) => schema?.isFetching ?? false
)

export const getStudyDetailsIsSaving = createSelector(
  getStudyDetails,
  (schema) => schema?.isSaving ?? false
)

export const getStudyDetailsError = createSelector(
  getStudyDetails,
  (schema) => schema?.error ?? undefined
)

export const getStudyDetailsIsInitialized = createSelector(
  getStudyDetails,
  (schema) => schema?._isInitialized ?? false
)
