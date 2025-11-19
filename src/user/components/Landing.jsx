// src/Landing.js
import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import CardCarousel from "./CardCarousel";
import ResponsiveGallery from "./ResponsiveGallery";

gsap.registerPlugin(ScrollTrigger);

const Landing = () => {
  const containerRef = useRef(null);
  const tl = useRef();

 useLayoutEffect(() => {
  const ctx = gsap.context(() => {
    tl.current = gsap.timeline({
      scrollTrigger: {
        trigger: containerRef.current,
        pin: true,              // pins the container
        start: "top top",
        end: "+=1500",          // total scroll distance
        scrub: 1,
      },
    });

    // Pause scroll effect for 50% of the scroll
    tl.current.to({}, { 
      duration: 0.5,   // holds for half of the scroll duration
      onStart: () => console.log("Scroll paused!") 
    });
  }, containerRef);

  return () => ctx.revert();
}, []);


  return (
    <div
      ref={containerRef}
      className="relative flex flex-col items-center justify-center h-screen bg-white overflow-hidden"
    >
      {/* Main Text */}
       <h1
        className="
          font-inter font-bold text-[#191919] z-10 text-center
          text-[125px] sm:text-[100px] md:text-[200px] lg:text-[280px] xl:text-[450px]
          md:mb-0 xl:pb-56 lg:pb-60
           sm:mb-0
        "
      >
        Styler
      </h1>

      {/* Card Carousel */}
      <div
        className="
          relative w-full flex justify-center 
          md:absolute md:top-[10%] md:left-1/2 md:-translate-x-1/2
          z-50 
          h-[200px] sm:h-[250px] md:h-[50vh] md:max-h-[400px]
          px-4 mb-[150px]
        "
      >
        <CardCarousel timeline={tl} />
      </div>

      {/* Circular/Responsive Gallery */}
      <div className="w-full mt-12 scale-101 pt-12 sm:mt-8 ">
        <ResponsiveGallery timeline={tl} />
      </div>
    </div>
  );
};

export default Landing;
