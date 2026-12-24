import { z } from "zod/v4"
import {
  ZOD_INVALID_CUID_FORMAT,
  ZOD_INVALID_OBJECT_TYPE,
  ZOD_INVALID_STRING_TYPE,
  ZOD_VALUE_REQUIRED,
} from "@/lib/zod/commonErrors"
import { CompanyType } from "@workspace/database/prisma/.generated/enums"

/**
 * Схема валидации CompanySchema
 */
export const CompanySchema = z.object(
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
    companyType: z
      .enum([CompanyType.ORGANIZATION, CompanyType.STUDY_CENTER])
      .default("ORGANIZATION"),
    fullName: z.string().min(1, "Полное название не указано"),
    shortName: z.string().min(1, "Сокращенное название не указано"),
    inn: z.string().nullish(),
    kpp: z.string().nullish(),
    ogrn: z.string().nullish(),
    actualAddress: z.string().nullish(),
    registeredAddress: z.string().nullish(),
    mailingAddress: z.string().nullish(),
    bankName: z.string().nullish(),
    bik: z.string().nullish(),
    currentAccount: z.string().nullish(),
    correspondentAccount: z.string().nullish(),
  },
  /**
   * Параметры объекта
   */
  {
    error: (issue) =>
      issue.input === undefined ? ZOD_VALUE_REQUIRED : ZOD_INVALID_OBJECT_TYPE,
  }
)

export type Company = z.infer<typeof CompanySchema>
