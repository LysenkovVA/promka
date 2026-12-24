import { z } from "zod/v4"
import {
  ZOD_INVALID_CUID_FORMAT,
  ZOD_INVALID_OBJECT_TYPE,
  ZOD_INVALID_STRING_TYPE,
} from "@/lib/zod/commonErrors"
import { CompanySchema } from "@/Companies"

/**
 * Схема валидации WorkspaceRequestSchema
 */
export const WorkspaceRequestSchema = z.object(
  {
    id: z
      .cuid2({
        error: (issue) => {
          switch (issue.code) {
            case "invalid_type":
              return ZOD_INVALID_STRING_TYPE
            case "invalid_format":
              return ZOD_INVALID_CUID_FORMAT(issue.input)
          }
        },
      })
      .nullish(),
    company:
      // Для устранения ошибок с циклическими зависимостями
      z
        .lazy<typeof CompanySchema>(() => {
          const { CompanySchema } = require("@/Companies")
          return CompanySchema
        })
        .nonoptional({
          error: (issue) => {
            switch (issue.code) {
              case "invalid_type":
                return "Поле 'company' является обязательным"
            }
          },
        }),
  },
  /**
   * Параметры объекта
   */
  {
    error: (issue) =>
      issue.input === undefined
        ? "Организация (workspace) не указана"
        : ZOD_INVALID_OBJECT_TYPE,
  }
)
