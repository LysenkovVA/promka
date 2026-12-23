import { Metadata } from "next"
import { StudyDetails } from "../../../../../ui/study-details/study-details"

export const metadata: Metadata = {
  title: "Обучение",
}

export default async function StudyDetailsPage({
  params,
  // searchParams,
}: {
  params: Promise<{ "study-id": string }>
  // searchParams?: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  const { "study-id": studyId } = await params

  return <StudyDetails studyId={studyId} />
}
