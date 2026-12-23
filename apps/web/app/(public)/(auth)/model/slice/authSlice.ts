import { createSlice, PayloadAction } from "@reduxjs/toolkit"
import { loginThunk } from "../thunks/loginThunk"
import { IAuthData } from "../types/IAuthData"
import { DetailsReduxSchema } from "@/lib/redux/model/types/DetailsReduxSchema"
import { refreshThunk } from "../thunks/refreshThunk"
import { logoutThunk } from "../thunks/logoutThunk"
import { updateProfileThunk } from "@/Users"
import { updateWorkspaceThunk } from "@/Workspaces"
import { toast } from "sonner"
import { createWorkspaceThunk } from "@/Workspaces/model/thunks/create-workspace.thunk"

const initialState: DetailsReduxSchema<IAuthData> = {
  entityData: {
    user: {
      email: "",
      hashedPassword: "",
      emailConfirmed: false,
      phoneNumberConfirmed: false,
      teamMembers: [],
    },
    activeWorkspaceId: undefined,
  },
  error: undefined,
  isFetching: false,
  isSaving: false,
  _isInitialized: false,
}

export const authSlice = createSlice({
  name: "authSlice",
  initialState,
  reducers: {
    setData: (
      state: DetailsReduxSchema<IAuthData>,
      action: PayloadAction<IAuthData>
    ) => {
      state.entityData = action.payload
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginThunk.pending, (state: DetailsReduxSchema<IAuthData>) => {
        state.entityData = {
          user: {
            email: "",
            hashedPassword: "",
            emailConfirmed: false,
            phoneNumberConfirmed: false,
          },
          activeWorkspaceId: undefined,
        }
        state.error = undefined
        state.isFetching = true
        state.isSaving = false
        state._isInitialized = false
      })
      .addCase(
        loginThunk.fulfilled,
        (
          state: DetailsReduxSchema<IAuthData>,
          action: PayloadAction<IAuthData>
        ) => {
          state.entityData = action.payload
          // state.entityFormData = action.payload
          state.error = undefined
          state.isFetching = false
          state.isSaving = false
          state._isInitialized = true
        }
      )
      .addCase(
        loginThunk.rejected,
        (
          state: DetailsReduxSchema<IAuthData>,
          action: PayloadAction<unknown>
        ) => {
          state.entityData = {
            user: {
              email: "",
              hashedPassword: "",
              emailConfirmed: false,
              phoneNumberConfirmed: false,
            },
          }
          state.error =
            typeof action.payload === "string" ? action.payload : undefined
          state.isFetching = false
          state.isSaving = false
          state._isInitialized = true
        }
      )
      .addCase(
        refreshThunk.fulfilled,
        (
          state: DetailsReduxSchema<IAuthData>,
          action: PayloadAction<IAuthData | undefined>
        ) => {
          const userData = action.payload
          if (userData) {
            state.entityData = userData
            // state.entityFormData = userData
            state.error = undefined
            state.isFetching = false
            state.isSaving = false
            state._isInitialized = true
          }
        }
      )
      .addCase(
        refreshThunk.rejected,
        (
          state: DetailsReduxSchema<IAuthData>,
          action: PayloadAction<unknown>
        ) => {
          state.entityData = {
            user: {
              email: "",
              hashedPassword: "",
              emailConfirmed: false,
              phoneNumberConfirmed: false,
            },
          }
          state.error =
            typeof action.payload === "string" ? action.payload : undefined
          state.isFetching = false
          state.isSaving = false
          state._isInitialized = true
        }
      )
      .addCase(
        logoutThunk.fulfilled,
        (state: DetailsReduxSchema<IAuthData>) => {
          state.entityData = {
            user: {
              email: "",
              hashedPassword: "",
              emailConfirmed: false,
              phoneNumberConfirmed: false,
            },
          }
          state.error = ""
          state.isFetching = false
          state.isSaving = false
          state._isInitialized = false
        }
      )
      .addCase(updateProfileThunk.fulfilled, (state, action) => {
        if (state.entityData?.user) {
          state.entityData.user = { ...action.payload.data! }
        }

        state.error = undefined
        state.isFetching = false
        state.isSaving = false
        state._isInitialized = true
      })
      .addCase(createWorkspaceThunk.fulfilled, (state, action) => {
        if (!state.entityData?.user) {
          toast.message("Пользователь неизвестен")
          return
        }

        if (!state.entityData?.user?.teamMembers) {
          state.entityData.user.teamMembers = []
        }

        if (
          action.payload.data?.id &&
          action.payload?.data?.teamMembers &&
          action.payload?.data?.teamMembers?.length > 0
        ) {
          state.entityData.user.teamMembers = [
            ...state.entityData.user.teamMembers,
            ...action.payload?.data?.teamMembers,
          ]
        }
      })
      .addCase(updateWorkspaceThunk.fulfilled, (state, action) => {
        toast.message("ОБНОВЛЕНИЕ В ИНТЕРФЕЙСЕ НЕ РЕАЛИЗОВАНО")
        // if (!state?.entityData?.user) {
        //   toast.message("Пользователь неизвестен")
        //   return
        // }
        //
        // if (!state.entityData?.user?.teamMembers) {
        //   state.entityData.user.teamMembers = []
        // }
        //
        // if (
        //   action.payload.data?.teamMembers &&
        //   action.payload.data?.teamMembers?.length > 0
        // ) {
        //
        // }
      })
  },
})

export const { actions: authActions } = authSlice
export const { reducer: authReducer } = authSlice
