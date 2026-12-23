import { z } from "zod/v4"
import {
  ZOD_INVALID_BOOLEAN_TYPE,
  ZOD_INVALID_CUID_FORMAT,
  ZOD_INVALID_DATETIME_TYPE,
  ZOD_INVALID_NUMBER_TYPE,
  ZOD_INVALID_OBJECT_TYPE,
  ZOD_INVALID_STRING_TYPE,
} from "@/lib/zod/commonErrors"
import { stripTimezone } from "@/lib/date/utils"
import { ProtocolStudyLocation } from "@workspace/database/prisma/.generated/enums"
import { StudyOrganizationSchema } from "@/StudyOrganizations"

export const StudyRequestSchema = z
  .object(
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
      studyLocation: z
        .enum([
          ProtocolStudyLocation.AT_COMPANY,
          ProtocolStudyLocation.AT_STUDY_ORGANIZATION,
        ])
        .default("AT_COMPANY"),
      studyOrganization:
        // Для устранения ошибок с циклическими зависимостями
        z
          .lazy(() => {
            const { StudyOrganizationSchema } = require("@/StudyOrganizations")
            return StudyOrganizationSchema
          })
          .nullish(),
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
          specializationDirection:
            // Для устранения ошибок с циклическими зависимостями
            z.lazy(() => {
              const {
                SpecializationDirectionSchema,
              } = require("@/SpecializationDirections")
              return SpecializationDirectionSchema
            }),
          hasParameter: z
            .boolean({
              error: (issue) => {
                switch (issue.code) {
                  case "invalid_type":
                    return ZOD_INVALID_BOOLEAN_TYPE
                }
              },
            })
            .default(false),
          specializationParameter:
            // Для устранения ошибок с циклическими зависимостями
            z
              .lazy(() => {
                const {
                  SpecializationParameterSchema,
                } = require("@/SpecializationParameters")
                return SpecializationParameterSchema
              })
              .nullish(),
          specializationParameterValue: z
            .string({
              error: (issue) => {
                switch (issue.code) {
                  case "invalid_type":
                    return ZOD_INVALID_STRING_TYPE
                }
              },
            })
            .nullish(),
          durationAtMonths: z
            .number({
              error: (issue) => {
                switch (issue.code) {
                  case "invalid_type":
                    return ZOD_INVALID_NUMBER_TYPE
                }
              },
            })
            .default(0),
          validAtOrganizationOnly: z.coerce
            .boolean({
              error: (issue) => {
                switch (issue.code) {
                  case "invalid_type":
                    return ZOD_INVALID_BOOLEAN_TYPE
                }
              },
            })
            .default(false),
        },
        { error: "Укажите специализацию" }
      ),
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
        { error: "Укажите работника" }
      ),
      hasCertificate: z.coerce.boolean().default(false),
      certificate: z
        .object({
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
        })
        .nullish(),
      noProtocol: z.coerce.boolean().default(false),
      protocol: z
        .object({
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
        })
        .nullish(),
    },
    /**
     * Параметры объекта
     */
    {
      error: (issue) =>
        issue.input === undefined
          ? "Обучение не указано"
          : ZOD_INVALID_OBJECT_TYPE,
    }
  )
  .superRefine((data, ctx) => {
    // Если протокол есть
    if (!data.noProtocol && !data.protocol?.id) {
      ctx.addIssue({
        code: "custom",
        path: ["protocol"],
        message: "Укажите протокол",
      })
    }

    if (data.hasCertificate && !data.certificate?.number) {
      ctx.addIssue({
        code: "custom",
        path: ["certificate.number"],
        message: "Укажите номер удостоверения",
      })
    }

    if (data.hasCertificate && !data.certificate?.date) {
      ctx.addIssue({
        code: "custom",
        path: ["certificate.date"],
        message: "Укажите дату удостоверения",
      })
    }
  })

export type UpdateStudyRequest = z.infer<typeof StudyRequestSchema>
