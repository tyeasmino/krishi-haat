import {
  CropsInSeason,
  FinalCta,
  HowItWorks,
  OpenHarvests,
  Testimonials,
  WhyChooseUs,
} from "@/components/home/home-sections"
import { Hero } from "@/components/home/hero"

export default function HomePage() {
  return (
    <>
      <Hero />
      <OpenHarvests />
      <HowItWorks />
      <CropsInSeason />
      <WhyChooseUs />
      <Testimonials />
      <FinalCta />
    </>
  )
}
