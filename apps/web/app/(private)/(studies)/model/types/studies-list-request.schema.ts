import { z } from "zod/v4"
import {
  ZOD_INVALID_CUID_FORMAT,
  ZOD_INVALID_DATETIME_TYPE,
  ZOD_INVALID_OBJECT_TYPE,
  ZOD_INVALID_STRING_TYPE,
} from "@/lib/zod/commonErrors"
import { stripTimezone } from "@/lib/date/utils"
import { ProtocolStudyLocation } from "@workspace/database/prisma/.generated/enums"

export const StudiesListRequestSchema = z
  .object(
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
      noProtocol: z.coerce.boolean().default(false),
      number: z
        .string({
          error: (issue) => {
            switch (issue.code) {
              case "invalid_type":
                return ZOD_INVALID_STRING_TYPE
            }
          },
        })
        .nullish(),
      date: z.coerce
        .date({
          error: (issue) => {
            switch (issue.code) {
              case "invalid_type":
                return ZOD_INVALID_DATETIME_TYPE
            }
          },
        })
        .transform((val) => stripTimezone(val))
        .nullish(),
      studyLocation: z
        .enum([
          ProtocolStudyLocation.AT_COMPANY,
          ProtocolStudyLocation.AT_STUDY_ORGANIZATION,
        ])
        .default("AT_COMPANY"),
      studyOrganization: z
        .object(
          {
            id: z.cuid2({
              error: (issue) => {
                switch (issue.code) {
                  case "invalid_type":
                    return "Укажите учебный центр"
                  case "invalid_format":
                    return ZOD_INVALID_CUID_FORMAT(issue.input)
                }
              },
            }),
          },
          { error: "Укажите учебный центр" }
        )
        .nullish(),
      studies: z
        .array(
          z.object({
            specialization: z.object(
              {
                id: z.cuid2({
                  error: (issue) => {
                    switch (issue.code) {
                      case "invalid_type":
                        return ZOD_INVALID_STRING_TYPE
                      case "invalid_format":
                        return ZOD_INVALID_CUID_FORMAT(issue.input)
                    }
                  },
                }),
              },
              { error: "Укажите специализацию" }
            ),
            items: z
              .array(
                z
                  .object({
                    employee: z.object(
                      {
                        id: z.cuid2({
                          error: (issue) => {
                            switch (issue.code) {
                              case "invalid_type":
                                return ZOD_INVALID_STRING_TYPE
                              case "invalid_format":
                                return ZOD_INVALID_CUID_FORMAT(issue.input)
                            }
                          },
                        }),
                      },
                      { error: "Укажите сотрудника" }
                    ),
                    hasCertificate: z.coerce.boolean().default(false),
                    certificate: z
                      .object({
                        number: z.string({
                          error: (issue) => {
                            switch (issue.code) {
                              case "invalid_type":
                                return ZOD_INVALID_STRING_TYPE
                            }
                          },
                        }),
                        date: z.coerce
                          .date({
                            error: (issue) => {
                              switch (issue.code) {
                                case "invalid_type":
                                  return ZOD_INVALID_DATETIME_TYPE
                              }
                            },
                          })
                          .transform((val) => stripTimezone(val)),
                      })
                      .nullish(),
                  })
                  .refine(
                    (item) => {
                      if (!item.hasCertificate) {
                        return true
                      } else {
                        // hasCertificate

                        if (
                          !item.certificate?.number ||
                          item.certificate?.number.length === 0 ||
                          !item.certificate?.date
                        ) {
                          return false
                        }

                        return true
                      }
                    },
                    {
                      error: `Укажите номер и дату удостоверения`,
                    }
                  )
              )
              .min(1, { error: "Добавьте хотя бы одного сотрудника" }),
          })
        )
        .min(1, { error: "Добавьте хотя бы одно обучение" }),
      workspace:
        // Для устранения ошибок с циклическими зависимостями
        z.lazy(() => {
          const { WorkspaceSchema } = require("@/Workspaces")
          return WorkspaceSchema
        }),
    },
    /**
     * Параметры объекта
     */
    {
      error: (issue) =>
        issue.input === undefined
          ? "Протокол не указан"
          : ZOD_INVALID_OBJECT_TYPE,
    }
  )
  .superRefine((data, ctx) => {
    // Проверка, что указана организация для обучения, если выбрано обучение в учебном центре
    if (
      data.studyLocation === ProtocolStudyLocation.AT_STUDY_ORGANIZATION &&
      !data.studyOrganization
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["studyOrganization"],
        message: "Укажите организацию для обучения", // Ваше сообщение об ошибке
      })
    }

    // Если протокол есть
    if (!data.noProtocol && (!data.number || data.number.length === 0)) {
      ctx.addIssue({
        code: "custom",
        path: ["number"],
        message: "Укажите номер протокола",
      })
    }

    if (!data.noProtocol && !data.date) {
      ctx.addIssue({
        code: "custom",
        path: ["date"],
        message: "Укажите дату протокола",
      })
    }
  })

export type StudiesListRequest = z.infer<typeof StudiesListRequestSchema>
