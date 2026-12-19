import { Hero } from "@/components/home/hero";
import { FeaturedPackages } from "@/components/home/featured-packages";
import { PopularCategories } from "@/components/home/popular-categories";
import { HowItWorks } from "@/components/home/how-it-works";
import { WhyUs } from "@/components/home/why-us";
import { Testimonials } from "@/components/home/testimonials";
import { Cta } from "@/components/home/cta";

export default function HomePage() {
  return (
    <>
      <Hero />
      <FeaturedPackages />
      <PopularCategories />
      <HowItWorks />
      <WhyUs />
      <Testimonials />
      <Cta />
    </>
  );
}
