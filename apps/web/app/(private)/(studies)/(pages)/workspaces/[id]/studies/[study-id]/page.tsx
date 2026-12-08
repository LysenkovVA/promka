import { Metadata } from "next"
import { StudyDetails } from "@/Studies/ui/study-details/study-details"

export const metadata: Metadata = {
  title: "Обучение",
}

export default async function StudyDetailsPage({
  params,
  searchParams,
}: {
  params: Promise<{ "study-id": string }>
  searchParams?: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  const { "study-id": studyId } = await params
  const specializationId = (await searchParams)?.specializationId
  const employeeId = (await searchParams)?.employeeId
  const certificateId = (await searchParams)?.certificateId

  return (
    <StudyDetails
      studyId={studyId}
      specializationId={specializationId as string}
      employeeId={employeeId ? (employeeId as string) : undefined}
      certificateId={certificateId ? (certificateId as string) : undefined}
    />
  )
}
