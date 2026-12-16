import { Header, Loader, SmoothScroll } from "@/components/Chrome";
import { InquiryProvider } from "@/components/Inquiry";
import { RevealObserver } from "@/components/Media";
import { Hero } from "@/components/Hero";
import { Editorial } from "@/components/Editorial";
import { Stays } from "@/components/Stays";
import { Day } from "@/components/Day";
import { Packages } from "@/components/Packages";
import { Assurance, Members } from "@/components/Assurance";
import { Arrival, Closing, Footer } from "@/components/Closing";

export default function Home() {
  return (
    <InquiryProvider>
      <SmoothScroll />
      <Loader />
      <Header />
      <main id="main" tabIndex={-1}>
        <Hero />
        <Editorial />
        <Stays />
        <Day />
        <Assurance />
        <Packages />
        <Members />
        <Arrival />
        <Closing />
      </main>
      <Footer />
      <RevealObserver />
    </InquiryProvider>
  );
}
