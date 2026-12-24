import HomePageClient from "./HomePageClient"
import { buildMetadata } from "@/lib/seo"
import { PageSchema } from "@/components/page-schema"

export const metadata = buildMetadata({
  title: "Santa Rosa Endodontist & Root Canals | Wine Country Root Canal",
  description:
    "Root canals in Santa Rosa, CA by Dr. Craig Anderson, endodontics-only since 2005. Most patients can be seen within 1 to 3 days. Call (707) 523-3636.",
  path: "/",
})

export default function HomePage() {
  return (
    <>
      <PageSchema path="/" />
      <HomePageClient />
    </>
  )
}
