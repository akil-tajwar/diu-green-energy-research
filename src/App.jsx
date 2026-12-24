import React, { Suspense, lazy } from "react";
import Header from "./components/Header";
import Hero from "./components/Hero";
import EnergyFlow from "./components/EnergyFlow";
import Stats from "./components/Stats";
import About from "./components/About";
import Research from "./components/Research";
import Projects from "./components/Projects";
import Leadership from "./components/Leadership";
import People from "./components/People";
import Publications from "./components/Publications";
import Partners from "./components/Partners";
import Gallery from "./components/Gallery";
import Media from "./components/Media";
import Collaborate from "./components/Collaborate";
import Footer from "./components/Footer";

// shared transparent canvas that draws the small 3D icons + the globe
const IconsCanvas = lazy(() => import("./three/IconsCanvas"));

export default function App() {
  return (
    <>
      <a href="#about" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:bg-white focus:px-4 focus:py-2 focus:rounded-lg">Skip to content</a>
      <Header />
      <main>
        <Hero />
        <EnergyFlow />
        <Stats />
        <About />
        <Leadership />
        <People />
        <Research />
        <Projects />
        <Publications />
        <Partners />
        <Gallery />
        <Media />
        <Collaborate />
      </main>
      <Footer />
      <Suspense fallback={null}><IconsCanvas /></Suspense>
    </>
  );
}
