import Navbar from "@/components/navbar"
import Footer from "@/components/footer"
import { PageShell } from "@/components/page-shell"
import Image from "next/image"
import Link from "next/link"
import { BookOpen, Users, Heart, Shield, Eye, ExternalLink } from "lucide-react"
import { FadeInSection } from "@/components/fade-in-section"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { GoogleReviewHighlights } from "@/components/reviews/google-review-highlights"
import { googleReviewSummary, googleReviews } from "@/components/reviews/google-review-data"
import { buildMetadata } from "@/lib/seo"
import { EducationalVideos } from "@/components/educational-videos"
import { AppointmentCta } from "@/components/appointment-cta"
import { PageSchema } from "@/components/page-schema"

export const metadata = buildMetadata({
  title: "Dr. Craig Anderson, Endodontist in Santa Rosa, CA",
  description:
    "Meet Dr. Craig Wm. Anderson, DDS, a USC-trained endodontist in Santa Rosa, CA. In dentistry since 1997 and endodontics-only since 2005.",
  path: "/about",
})

const drAndersonSchema = {
  "@context": "https://schema.org",
  "@type": "Person",
  "@id": "https://www.winecountryrootcanal.com/about#dr-anderson",
  name: "Dr. Craig Wm. Anderson",
  givenName: "Craig",
  familyName: "Anderson",
  honorificPrefix: "Dr.",
  honorificSuffix: "DDS",
  jobTitle: "Endodontist",
  description:
    "Santa Rosa endodontist practicing dentistry since 1997 and specializing solely in endodontics since 2005.",
  image: "https://res.cloudinary.com/dhqpqfw6w/image/upload/v1772122565/Dr.%20Anderson/dr-anderson-headshot.webp",
  url: "https://www.winecountryrootcanal.com/about",
  telephone: "+1-707-523-3636",
  email: "winecountryrootcanal@gmail.com",
  alumniOf: [
    {
      "@type": "CollegeOrUniversity",
      name: "University of Southern California",
      department: "Herman Ostrow School of Dentistry",
    },
  ],
  memberOf: [
    { "@type": "Organization", name: "American Dental Association", url: "https://www.ada.org/" },
    { "@type": "Organization", name: "American Association of Endodontists", url: "https://www.aae.org/" },
    { "@type": "Organization", name: "California Dental Association", url: "https://www.cda.org/" },
    { "@type": "Organization", name: "California State Association of Endodontists", url: "https://csaendo.org/" },
    { "@type": "Organization", name: "Redwood Dental Society", url: "https://www.redwoodempiredentalsociety.org/" },
  ],
  worksFor: { "@id": "https://www.winecountryrootcanal.com/#localbusiness" },
  address: {
    "@type": "PostalAddress",
    streetAddress: "4655 Hoen Ave Ste 2",
    addressLocality: "Santa Rosa",
    addressRegion: "CA",
    postalCode: "95405",
    addressCountry: "US",
  },
  knowsAbout: [
    "Root Canal Therapy",
    "Endodontic Retreatment",
    "Apicoectomy",
    "Dental Emergency Care",
    "Cracked Tooth Diagnosis",
  ],
}

export default function AboutPage() {
  const professionalMembershipsWithUrls = [
    {
      name: "American Dental Association",
      url: "https://www.ada.org/",
    },
    {
      name: "American Association Of Endodontists",
      url: "https://www.aae.org/",
    },
    {
      name: "CDA California Dental Association",
      url: "https://www.cda.org/",
    },
    {
      name: "California State Association Of Endodontists",
      url: "https://csaendo.org/",
    },
    {
      name: "Board Member for Redwood Dental Society",
      url: "https://www.redwoodempiredentalsociety.org/",
    },
  ]

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(drAndersonSchema) }} />
      <PageSchema path="/about" />
      <Navbar />
      <PageShell
        title="Meet Dr. Craig Anderson"
        headerWidth="wide"
        description="Your experienced and compassionate endodontist in Santa Rosa."
      >
        <div className="container mx-auto px-4 md:px-6 space-y-16 md:space-y-24">
          {/* Introduction Section */}
          <FadeInSection className="grid md:grid-cols-3 gap-8 lg:gap-12 items-start">
            <div className="md:col-span-1 rounded-sm overflow-hidden shadow-lg md:sticky md:top-28">
              <Image
                // Ask Cloudinary for an 800px-wide derivative instead of the 3024x4032 original so the
                // Next image optimizer fetches (and re-encodes) a small source on a cold cache.
                src="https://res.cloudinary.com/dhqpqfw6w/image/upload/c_limit,f_auto,q_auto,w_800/v1772122565/Dr.%20Anderson/dr-anderson-headshot.webp"
                alt="Dr. Craig Anderson, Endodontist"
                width={400}
                height={500}
                sizes="(max-width: 768px) 100vw, 33vw"
                className="w-full h-auto object-cover object-top"
                priority
              />
            </div>
            <div className="md:col-span-2 space-y-8">
              <div>
                <h2 className="font-serif text-3xl text-brand-merlot mb-6">A Philosophy of Care</h2>
                <div className="text-lg text-brand-dark-text/80 space-y-4">
                  <p>
                    A standard of excellence in personalized dental care enables us to provide the quality dental
                    services our patients deserve. Excellence in dentistry begins with a careful diagnosis and
                    comprehensive treatment planning to establish the goals we will achieve together. Communication and
                    long-term relationships are important to us. Let us know what is on your mind and ask questions. We
                    will help you realize an investment in yourself pays dividends for a lifetime.
                  </p>
                  <p>
                    We are caring, skilled professionals, dedicated to simplifying what is often a very complicated and
                    confusing area of health care. Should a dental emergency occur, we make every effort to see and care
                    for you as soon as possible.
                  </p>
                  <p>
                    We want all our patients to be informed and knowledgeable about their dental health care, from
                    treatment plans and services, to insurance coverage.
                  </p>
                </div>
              </div>
              <div>
                <h2 className="font-serif text-3xl text-brand-merlot mb-6">My Journey to Endodontics</h2>
                <div className="text-lg text-brand-dark-text/80 space-y-4">
                  <p>
                    I decided to become a dentist because I enjoy working with people, I love science and the results
                    are immediate and gratifying. I have been practicing dentistry since 1997. In 2003, I went back to
                    school to specialize in endodontics. I have been specializing solely in endodontics since 2005. This
                    practice is truly my life’s work and is the culmination of decades of hard work and a distinct
                    vision. It is a privilege to be practicing as an endodontist and I challenge myself every day to
                    improve my services and patient care any way I can.
                  </p>
                  <p>
                    Curious how an endodontist’s training differs from a general dentist’s? Read{" "}
                    <Link
                      href="/resources/what-is-an-endodontist"
                      className="font-semibold text-brand-merlot underline underline-offset-2"
                    >
                      what an endodontist is and when you might see one
                    </Link>
                    .
                  </p>
                </div>
              </div>
            </div>
          </FadeInSection>

          {/* Practice Values Section */}
          <FadeInSection>
            <h2 className="font-serif text-3xl text-brand-merlot mb-8">Our Practice Values</h2>
            <div className="grid gap-8 lg:grid-cols-3">
              {/* Safety Standards */}
              <Card className="bg-white shadow-xl border-t-4 border-brand-rose-beige">
                <CardHeader className="flex-row items-center gap-4 space-y-0">
                  <Shield aria-hidden="true" className="w-10 h-10 text-brand-merlot shrink-0" />
                  <h3 className="font-serif text-xl text-brand-merlot">Uncompromising Safety</h3>
                </CardHeader>
                <CardContent className="text-brand-dark-text/80 space-y-3">
                  <p>
                    Infection control in our office is very important to us. To protect our patients and ourselves, we
                    strictly maintain sterilization and cross contamination processes using standards recommended by the
                    American Dental Association (ADA), the Occupational Safety and Health Administration (OSHA), and the
                    Center for Disease Control (CDC).
                  </p>
                  <Link href="/resources/root-canal-safety" className="inline-block font-semibold text-brand-merlot underline underline-offset-2">
                    Read the evidence about root canal safety
                  </Link>
                </CardContent>
              </Card>

              {/* Patient Experience */}
              <Card className="bg-white shadow-xl border-t-4 border-brand-rose-beige">
                <CardHeader className="flex-row items-center gap-4 space-y-0">
                  <Heart aria-hidden="true" className="w-10 h-10 text-brand-merlot shrink-0" />
                  <h3 className="font-serif text-xl text-brand-merlot">Patient-Centered Experience</h3>
                </CardHeader>
                <CardContent className="text-brand-dark-text/80 space-y-3">
                  <p>
                    Building a foundation of trust by treating our patients as special individuals is vital to our
                    success. We understand how uneasy some patients may feel about their dental visits, and how we can
                    make a difference in providing a relaxing and positive experience.
                  </p>
                  <p>
                    Our entire team is dedicated to providing you with excellent, personalized care and service to make
                    your visits as comfortable and pleasant as possible.
                  </p>
                </CardContent>
              </Card>

              {/* Comprehensive Care */}
              <Card className="bg-white shadow-xl border-t-4 border-brand-rose-beige">
                <CardHeader className="flex-row items-center gap-4 space-y-0">
                  <Eye aria-hidden="true" className="w-10 h-10 text-brand-merlot shrink-0" />
                  <h3 className="font-serif text-xl text-brand-merlot">Focused Endodontic Care</h3>
                </CardHeader>
                <CardContent className="text-brand-dark-text/80 space-y-3">
                  <p>
                    Our practice focuses on diagnosing tooth pain and treating the inside of the tooth. An endodontic
                    evaluation helps determine whether root canal treatment, retreatment, or another approach may help
                    preserve your natural tooth.
                  </p>
                  <p>
                    We review your medical and dental history and coordinate with your general dentist for the final
                    restoration and ongoing dental care. Learn about our{" "}
                    <Link href="/endodontic-procedures" className="font-semibold text-brand-merlot underline">
                      endodontic treatments
                    </Link>
                    .
                  </p>
                </CardContent>
              </Card>
            </div>
          </FadeInSection>

          {/* Patient Reviews Section */}
          <FadeInSection>
            <GoogleReviewHighlights
              title="Patient Google Reviews"
              subtitle="From our patients and local community members."
              reviews={googleReviews}
              averageRating={googleReviewSummary.rating}
              totalReviews={googleReviewSummary.totalReviews}
              analyticsLocation="about_reviews"
              compact
              maxVisible={6}
              showAllHref="/testimonials"
              showAllLabel="Read Google reviews"
            />
          </FadeInSection>

          {/* Education & Memberships Grid */}
          <div className="grid lg:grid-cols-2 gap-12">
            {/* Education Section */}
            <FadeInSection>
              <Card className="h-full bg-white shadow-xl border-t-4 border-brand-rose-beige">
                <CardHeader className="flex-row items-center gap-4 space-y-0">
                  <BookOpen aria-hidden="true" className="w-10 h-10 text-brand-merlot shrink-0" />
                  <h2 className="font-serif text-2xl text-brand-merlot">
                    Education & Continuing Education
                  </h2>
                </CardHeader>
                <CardContent className="text-brand-dark-text/80 space-y-4">
                  <p>
                    Before becoming an endodontist, I attended University of Southern California for my undergraduate
                    education as well as for dental school. After graduation, I completed my General Practice Residency
                    at Rancho Los Amigos Medical Center. I practiced general dentistry for five years before
                    specializing in endodontics at University of Southern California.
                  </p>
                  <p>
                    I am always searching for better, higher quality endodontic treatments for my patients. I love
                    learning about new technologies and approaches to my work, and how these may benefit those who come
                    see me. I enjoy lecturing on endodontics to ensure emerging dentists have the most comprehensive
                    education.
                  </p>
                  <p>
                    I believe in having well-rounded knowledge of all aspects of dentistry, and not just an
                    understanding of root canals. To give you the best possible service and results, I am committed to
                    continual education and learning. I attend dental lectures, meetings, and dental conventions to stay
                    informed of new techniques, the latest products, and the newest equipment that a modern dental
                    office can utilize to provide state-of-the-art dental care.
                  </p>
                  <p>
                    Being a member of various professional dental associations helps me stay abreast of the changes and
                    recommendations for our profession. I have found that this comprehensive approach is of paramount
                    importance when it comes to my patients’ dental health, diagnoses, and treatment of complex cases.
                  </p>
                </CardContent>
              </Card>
            </FadeInSection>

            <div className="min-w-0 space-y-12">
              {/* Professional Memberships Section */}
              <FadeInSection>
                <Card className="min-w-0 bg-white shadow-xl border-t-4 border-brand-rose-beige">
                  <CardHeader className="flex-row items-center gap-4 space-y-0">
                    <Users aria-hidden="true" className="w-10 h-10 text-brand-merlot shrink-0" />
                    <h2 className="font-serif text-2xl text-brand-merlot">Professional Memberships</h2>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {professionalMembershipsWithUrls.map((membership) => (
                        <Button
                          key={membership.name}
                          variant="outline"
                          className="h-auto w-full min-w-0 justify-between whitespace-normal border-brand-rose-beige bg-transparent p-4 text-left hover:border-brand-merlot hover:bg-brand-rose-beige/10"
                          asChild
                        >
                          <a
                            href={membership.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex min-w-0 items-center justify-between gap-3"
                          >
                            <span className="min-w-0 text-brand-dark-text font-medium">{membership.name}</span>
                            <ExternalLink aria-hidden="true" className="w-4 h-4 text-brand-merlot" />
                          </a>
                        </Button>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </FadeInSection>

              {/* Outside the Office Section */}
              <FadeInSection>
                <Card className="bg-white shadow-xl border-t-4 border-brand-rose-beige">
                  <CardHeader className="flex-row items-center gap-4 space-y-0">
                    <Heart aria-hidden="true" className="w-10 h-10 text-brand-merlot shrink-0" />
                    <h2 className="font-serif text-2xl text-brand-merlot">Outside the Office</h2>
                  </CardHeader>
                  <CardContent>
                    <p className="text-brand-dark-text/80">
                      My twin boys make for a very busy family life. If there is an unusual free moment then I enjoy
                      listening to music, reading, and going to museums.
                    </p>
                  </CardContent>
                </Card>
              </FadeInSection>
            </div>
          </div>
          {/* Video Introductions */}
          <FadeInSection>
            <EducationalVideos
              videos={[
                {
                  vimeoId: "1095465278",
                  title: "Understanding Root Canal Treatment",
                  description:
                    "Get a clear explanation of what a root canal procedure involves, why it’s necessary, and how modern endodontic techniques make the process comfortable and effective.",
                },
                {
                  vimeoId: "1095465301",
                  title: "What to Expect After Your Root Canal",
                  description:
                    "Dr. Anderson explains the normal symptoms and recovery process following root canal treatment, including what’s normal to experience and when to contact our office for follow-up care.",
                },
              ]}
            />
          </FadeInSection>

          <FadeInSection>
            <AppointmentCta
              title="Schedule a Visit With Dr. Anderson"
              description="Request an appointment online or call our Santa Rosa office. Our team will follow up to confirm an available time."
              analyticsLocation="about_final_cta"
            />
          </FadeInSection>
        </div>
      </PageShell>
      <Footer />
    </>
  )
}
