"use client"

import { createAsyncThunk } from "@reduxjs/toolkit"
import { Study } from "../types/study.schema"
import { ResponseData } from "@/lib/responses/ResponseData"
import { ThunkConfig } from "@/lib/redux"
import apiClient from "@/lib/axios/apiClient"
import { QueryParamsGenerator } from "@/lib/url/searchParams"

export interface GetStudyByIdThunkProps {
  studyId: string
  specializationId: string
  employeeId?: string
  certificateId?: string
}

export const getStudyByIdThunk = createAsyncThunk<
  ResponseData<Study | undefined>,
  GetStudyByIdThunkProps,
  ThunkConfig<string>
>("getStudyByIdThunk", async (props, thunkApi) => {
  const { rejectWithValue, getState } = thunkApi

  try {
    // БРАТЬ ЗНАЧЕНИЯ ИЗ СТЕЙТА НУЖНО ТОЛЬКО ТАК
    // useSelector будет выдавать ошибку
    const state = getState()

    const activeWorkspaceId = state.authSchema?.entityData?.activeWorkspaceId

    if (!activeWorkspaceId) {
      rejectWithValue("No active workspace id found")
    }

    if (!props.specializationId) {
      return rejectWithValue("Не задана специализация")
    }

    if (!props.employeeId && !props.certificateId) {
      return rejectWithValue("Не задан работник или удостоверение")
    }

    const params = new QueryParamsGenerator()

    params.setOne("specializationId", props.specializationId)

    if (props.employeeId) {
      params.setOne("employeeId", props.employeeId)
    }
    if (props.certificateId) {
      params.setOne("certificateId", props.certificateId)
    }

    // Отправляем запрос
    const response = await apiClient(
      `/workspaces/${activeWorkspaceId}/studies/${props.studyId}${params.toString()}`,
      {
        method: "GET",
      }
    )

    const data = response.data as ResponseData<Study | undefined>

    if (!data.isOk) {
      return rejectWithValue(ResponseData.getAllErrors(data))
    }

    return data
  } catch (error) {
    return rejectWithValue(
      ResponseData.InternalServerError(error).getAllErrors()
    )
  }
})
