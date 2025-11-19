"use client";
import { useRef, useEffect, useState, memo } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/context/AuthContext";
import { useIsMobile } from "@/hooks/use-mobile";

gsap.registerPlugin(ScrollTrigger);

// Fallback images
const fallbackImages = [
  "https://cdn.prod.website-files.com/689989c2270f878736e77521/6899f66baf162b757a39b091_Tennis%20Net%20Close-Up.webp",
  "https://cdn.prod.website-files.com/689989c2270f878736e77521/6899f66b1594a697a2ef4c3e_Modern%20Digital%20Alarm%20Clock.webp",
  "https://cdn.prod.website-files.com/689989c2270f878736e77521/6899f66bd60d48c5c5315745_Matte%20Black%20Circular%20Object%20on%20Red.webp",
  "https://cdn.prod.website-files.com/689989c2270f878736e77521/68a061f4c6476b52f101c546_Tennis%20Court%20Smiley-p-800.webp",
];

export default function ParallaxServicesSection() {
  const { getServices } = useAuth();
  const { data, isLoading, isError } = useQuery({
    queryKey: ["getServices"],
    queryFn: getServices,
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
  });

  const [services, setServices] = useState([]);
  const [isMounted, setIsMounted] = useState(false);
  const screenXl = useIsMobile(1220);

  const LearnMoreButton = memo(() => (
  <button className="text-xs md:text-base fly-animation-container mt-3 sm:mt-0 flex w-fit items-center gap-2 p-[.125rem_2rem_.125rem_.25rem] bg-black text-white rounded-full font-medium hover:bg-gray-800 transition-all duration-300">
    <span className="h-8 w-8 md:h-[48px] md:w-[48px] flex justify-center items-center rounded-full overflow-hidden bg-white">
      <svg
        className="fly-animation"
        width="16"
        height="16"
        viewBox="0 0 16 20"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M1 19.5L0 18.5L8 0.5L16 18.5L15 19.5L8 16.5L1 19.5Z"
          fill="#1D2025"
        />
      </svg>
    </span>
    <span>LEARN MORE</span>
  </button>
));
LearnMoreButton.displayName = "LearnMoreButton";

  useEffect(() => {
    setIsMounted(true);
    return () => setIsMounted(false);
  }, []);

  useEffect(() => {
    if (!data?.data?.success) {
      setServices([]);
      return;
    }

    const fetched = data?.data?.services || [];

    const transformed = fetched.map((service, i) => ({
      _id: service._id || `fallback-${i}`,
      image:
        service.mainService?.image?.url ||
        service.coverPhoto?.url ||
        fallbackImages[i % fallbackImages.length],
      title: service.mainService?.title || "Premium Service",
      category: service.mainService?.category || "Excellence",
      description:
        service.mainService?.description ||
        "Experience world-class service tailored for you.",
      duration: service.mainService?.duration || "Flexible Duration",
      year: new Date(service.createdAt).getFullYear(),
      features:
        service.serviceFeatures?.map((f) => f.title) || [
          "High Quality",
          "Trusted Experts",
          "Proven Results",
        ],
    }));

    if (transformed.length === 1) {
      // fallback services if no data
      const fallbackData = fallbackImages.map((img, i) => ({
        _id: `fallback-${i}`,
        image: img,
        title: `Service ${i + 1}`,
        category: "Featured",
        description:
          "Delivering excellence with precision and performance at every step.",
        duration: "Custom Duration",
        features: ["Expert Staff", "Reliable Support", "Modern Standards"],
      }));
      setServices(fallbackData);
    } else {
      setServices(transformed?.slice(0, 4)); // limit to 4 for animation
    }
  }, [data, isLoading, isError]);

  if (!isMounted) return null;
  if (isLoading)
    return (
      <div className="mx-auto mt-[50px] my-[50px] px-4 text-center">
        <p>Loading services...</p>
      </div>
    );

  if (isError)
    return (
      <div className="mx-auto mt-[50px] my-[50px] px-4 text-center text-red-600">
        Error loading services.
      </div>
    );

  if (!services || services.length === 0)
    return (
      <div className="mx-auto mt-[50px] my-[50px] px-4 text-center text-gray-600">
        No services available.
      </div>
    );

  if (screenXl || screenXl === undefined)
    return <MobileView services={services} />;
   return (
   <div className="m-12">
    <h2
      className="text-8xl font-bold mb-12 w-1/2"
      
    >
      Services We're Passionate About.
    </h2>
    <DesktopParallax services={services} />
  </div>
  );
}

// ------------------ Mobile View ------------------
const MobileView = memo(({ services }) => (
  <div className="mx-auto mt-[50px] my-[50px] px-4">
    <h2
      style={{ lineHeight: "1.2" }}
      className="text-3xl xs:text-4xl font-bold sm:text-5xl md:font-semibold max-w-screen-sm"
    >
      Services We're Passionate About.
    </h2>
    <div className="mt-5 flex flex-col gap-8 sm:grid sm:grid-cols-2">
      {services.map((card, idx) => (
        <SimpleCard key={card._id || `card-${idx}`} card={card} />
      ))}
    </div>
  </div>
));
MobileView.displayName = "MobileView";

const SimpleCard = memo(({ card }) => (
  <div className="relative h-full">
    <img
      src={card.image}
      alt={card.title}
      className="w-full h-auto max-h-[350px] object-cover rounded-2xl"
      loading="lazy"
    />
    <div className="flex flex-col gap-2 py-2">
      <h3 className="text-sm text-gray-600">
        {card.category} • {card.year}
      </h3>
      <p className="text-2xl font-semibold">{card.title}</p>
      <p className="text-sm text-gray-700">{card.description}</p>
    </div>
  </div>
));
SimpleCard.displayName = "SimpleCard";
// ------------------ Desktop Parallax View ------------------
const DesktopParallax = memo(({ services }) => {
  const containerRef = useRef(null);
  const imgRefs = useRef([]);
  const textRefs = useRef([]);
  const [ready, setReady] = useState(false);

  const LearnMoreButton = memo(() => (
  <button className="text-xs md:text-base fly-animation-container mt-3 sm:mt-0 flex w-fit items-center  gap-2 p-[.125rem_2rem_.125rem_.25rem] bg-black text-white rounded-full font-medium hover:bg-gray-800 transition-all duration-300">
    <span className="h-8 w-8 md:h-[48px] md:w-[48px] flex justify-center items-center rounded-full overflow-hidden bg-white">
      <svg
        className="fly-animation"
        width="16"
        height="16"
        viewBox="0 0 16 20"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M1 19.5L0 18.5L8 0.5L16 18.5L15 19.5L8 16.5L1 19.5Z"
          fill="#1D2025"
        />
      </svg>
    </span>
    <span>LEARN MORE</span>
  </button>
));
LearnMoreButton.displayName = "LearnMoreButton";

  useEffect(() => {
    // Ensure refs are correctly sized
    imgRefs.current = imgRefs.current.slice(0, services.length);
    textRefs.current = textRefs.current.slice(0, services.length);
    const t = setTimeout(() => setReady(true), 300);
    return () => clearTimeout(t);
  }, [services]);

  useGSAP(
    () => {
       if (!ready || services.length === 0) return;

      // Kill all existing ScrollTriggers to prevent conflicts
      // ScrollTrigger.getAll().forEach(trigger => trigger.kill());

      const images = imgRefs.current;
      const texts = textRefs.current;
      const total = images.length;

      // 1. Initial State Setup
      // Set all images off-screen (y: '100%') and blurred, except the first one.
      images.forEach((img, i) => {
        gsap.set(img, {
          y: i === 0 ? 0 : "100%", // First image starts on screen
          filter: i === 0 ? "blur(0px)" : "blur(8px)",
          opacity: 1,
          zIndex: total - i, // Z-index stack from back to front
        });
      });
      // Set all text off-screen and invisible, except the first one.
      gsap.set(texts, { opacity: 0, y: 50, position: "absolute" });
      gsap.set(texts[0], { opacity: 1, y: 0, position: "absolute" });
      
      // Calculate scroll distance for all transitions
      // We need a scroll window height for each image transition
      const scrollWindowHeight = window.innerHeight;
      const totalScrollDistance = scrollWindowHeight * (total); // total-1 if we want to stop after last slide, but total gives a final pause

      // 2. Create Scroll-Driven Timeline
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: containerRef.current,
          start: "top top",
          end: `+=${totalScrollDistance}`,
          scrub: 0.5, // The key for smooth scrubbing!
          pin: true,
          pinSpacing: true, // Keep it pinned for the entire duration
          anticipatePin: 1,
        },
      });

      for (let i = 0; i < total; i++) {
        const nextImg = images[i + 1];
        const currentText = texts[i];
        const nextText = texts[i + 1];

        // Only animate if there is a next image/text pair to transition to
        if (nextImg && nextText) {
          // Add a label to synchronize text and image animation starts
          const label = `section-${i}`;
          tl.add(label);

          // Animate the CURRENT image up and blur slightly (if you want the previous one to stay visible/faded)
          tl.to(images[i], {
            y: i === 0 ? "-100%" : "-200%", // Push the previous image up and out
            // opacity: 0.7,
            filter: "blur(0px)",
            ease: "none",
          }, label);
          
       
          tl.to(nextImg, {
            y: 0,
            filter: "blur(0px)",
            zIndex: total, 
            ease: "none",
          }, label);
          
        
          tl.to(currentText, {
            opacity: 0,
            y: -50,
            ease: "power2.inOut",
          }, label); 

          
          tl.fromTo(nextText, {
              y: 50,
              opacity: 0,
            }, {
              y: 0,
              opacity: 1,
              ease: "power2.inOut",
            }, 
           
            `${label}-=0.1`); 
        }
      }

      ScrollTrigger.refresh();
    },
    { dependencies: [ready, services] }
  );
 
  return (
    <div
      ref={containerRef}
      className="relative w-full min-h-screen overflow-hidden grid grid-cols-2 items-center gap-24"
      style={{ position: "relative" }}
    >
      {/* Image Section */}
      <div className="relative h-[80vh] overflow-hidden rounded-3xl shadow-xl">
        {services.map((srv, i) => (
          <img
            key={srv._id}
            ref={(el) => (imgRefs.current[i] = el)}
            src={srv.image}
            alt={srv.title}
            className="absolute top-0 left-0 w-full h-full object-cover rounded-3xl"
            // Removed the inline transition-all because GSAP will control it
            style={{ willChange: "transform, filter, opacity", transition: 'none' }} 
          />
        ))}
      </div>

    
      <div className="relative px-8 h-[500px]"> 
        {services.map((srv, i) => (
          <div
            key={srv._id}
            ref={(el) => (textRefs.current[i] = el)}
            // Use absolute positioning to stack text blocks on top of each other
            className="absolute top-0 left-0 w-full"
            style={{ willChange: "transform, opacity", transition: 'none' }}
          >
            <h3 className="text-sm text-gray-600">{srv.category}</h3>
            <h2 className="text-5xl font-bold mb-4">{srv.title}</h2>
            <p className="text-lg text-gray-700 mb-4">{srv.description}</p>
            <ul className="text-sm text-gray-600 list-disc pl-5">
              {srv.features.slice(0, 3).map((f, idx) => (
                <li key={idx}>{f}</li>
              ))}
            </ul>
            <div className="md:mt-4">
            <LearnMoreButton />

            </div>
          </div>
        ))}
      </div>
    </div>
  );
});
DesktopParallax.displayName = "DesktopParallax";

