import { MotionConfig } from "motion/react";
import { useCallback, useState } from "react";
import { Cursor } from "../components/Cursor";
import { Nav } from "../components/Nav";
import { Preloader } from "../components/Preloader";
import { ReelProvider } from "../components/ReelPlayer";
import { SmoothScroll } from "../components/SmoothScroll";
import { Contact } from "../sections/Contact";
import { Credits } from "../sections/Credits";
import { Frames } from "../sections/Frames";
import { Hero } from "../sections/Hero";
import { Manifesto } from "../sections/Manifesto";
import { ReelSection } from "../sections/ReelSection";
import { Works } from "../sections/Works";

export default function Home() {
  const [ready, setReady] = useState(false);
  const onDone = useCallback(() => setReady(true), []);

  return (
    <MotionConfig reducedMotion="user">
      <SmoothScroll>
        <ReelProvider>
          {!ready && <Preloader onDone={onDone} />}
          <Cursor />
          <Nav ready={ready} />
          <main>
            <Hero ready={ready} />
            <ReelSection />
            <Manifesto />
            <Works />
            <Frames />
            <Credits />
            <Contact />
          </main>
          <div aria-hidden className="grain" />
        </ReelProvider>
      </SmoothScroll>
    </MotionConfig>
  );
}
