import React, { useEffect, useState, useRef } from "react";
import { useAuth } from "@/context/AuthContext";

// Fallback images array remains the same
const fallbackImages = [
  "https://cdn.prod.website-files.com/689989c2270f878736e77521/6899f66baf162b757a39b091_Tennis%20Net%20Close-Up.webp",
  "https://cdn.prod.website-files.com/689989c2270f878736e77521/6899f66b1594a697a2ef4c3e_Modern%20Digital%20Alarm%20Clock.webp",
  "https://cdn.prod.website-files.com/689989c2270f878736e77521/6899f66bd60d48c5c5315745_Matte%20Black%20Circular%20Object%20on%20Red.webp",
  "https://cdn.prod.website-files.com/689989c2270f878736e77521/68a061f4c6476b52f101c546_Tennis%20Court%20Smiley-p-800.webp",
  "https://cdn.prod.website-files.com/689989c2270f878736e77521/6899f66d6417165e842c0883_Portrait%20of%20a%20Young%20Woman.webp",
  "https://cdn.prod.website-files.com/689989c2270f878736e77521/6899f66ced2610f6911fafcf_Glossy%20Tote%20Bags%20on%20Vibrant%20Background.webp",
];

const ImagesSection = () => {
  const sectionRef = useRef(null);
  const { getMultiImages } = useAuth();
  const [progress, setProgress] = useState(0);
  const [images, setImages] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isError, setIsError] = useState(false);

  // Fetch images (no changes needed here)
  useEffect(() => {
    const fetchImages = async () => {
      try {
        setIsLoading(true);
        const response = await getMultiImages();
        const fetchedImages = response?.data?.images || [];
        if (fetchedImages.length >= 6) {
          setImages(fetchedImages.slice(0, 6).map((img) => img.imageUrl));
        } else if (fetchedImages.length > 0) {
          const mapped = fetchedImages.map((img) => img.imageUrl);
          setImages([...mapped, ...fallbackImages.slice(fetchedImages.length)].slice(0, 6));
        } else {
          setImages(fallbackImages);
        }
      } catch (err) {
        console.error("Image fetch failed:", err);
        setIsError(true);
        setImages(fallbackImages);
      } finally {
        setIsLoading(false);
      }
    };
    fetchImages();
  }, [getMultiImages]);

  // Scroll progress calculation
  useEffect(() => {
    const handleScroll = () => {
      if (!sectionRef.current) return;

      const section = sectionRef.current;
      const { top: sectionTop, height: sectionHeight } = section.getBoundingClientRect();
      const viewportHeight = window.innerHeight;
      
      // The total distance over which the animation should occur.
      // We subtract viewportHeight because the animation is complete when the bottom of the section reaches the bottom of the viewport.
      const animationRange = sectionHeight - viewportHeight;

      // Calculate progress from 0 (when section top hits viewport top) to 1 (when section bottom hits viewport bottom)
      const rawProgress = -sectionTop / animationRange;
      const clampedProgress = Math.max(0, Math.min(1, rawProgress));

      setProgress(clampedProgress);
    };

    window.addEventListener("scroll", handleScroll);
    handleScroll(); // Initial calculation

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const displayImages = images.length >= 6 ? images : fallbackImages;
  
  // Easing function for smoother animation curves
  const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
  const easedProgress = easeOutCubic(progress);

  // Positions for side images
  const getImagePosition = (index) => {
    const positions = {
      0: { start: { x: -33, y: 0 }, end: { x: -50, y: 0 } },
      1: { start: { x: -22, y: -12 }, end: { x: -40, y: -30 } },
      2: { start: { x: -22, y: 9 }, end: { x: -40, y: 25 } },
      4: { start: { x: 24, y: 4 }, end: { x: 50, y: 0 } },
      5: { start: { x: 35, y: -10 }, end: { x: 45, y: -35 } },
    };

    const pos = positions[index];
    if (!pos) return { x: 0, y: 0 };

    return {
      x: pos.start.x + (pos.end.x - pos.start.x) * easedProgress,
      y: pos.start.y + (pos.end.y - pos.start.y) * easedProgress,
    };
  };

  // --- Animation Value Calculations ---
  // Center image expands to fill the screen
  const centerWidth = 35 + (100 - 35) * easedProgress;
  const centerHeight = 45 + (100 - 45) * easedProgress;
  // Side images fade out as the center image expands
  const sideOpacity = 1 - easedProgress;
  // Text overlay fades in towards the end of the animation
  const textOpacity = Math.max(0, Math.min(1, (easedProgress - 0.7) / 0.3));
  // Border radius animates from 24px down to 0
  const borderRadius = 24 * (1 - easedProgress);

  if (isLoading) {
    return (
      <div className="h-screen w-full grid place-items-center bg-gray-100">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-gray-900 mx-auto mb-4"></div>
          <p className="text-gray-600 text-lg">Loading images...</p>
        </div>
      </div>
    );
  }

  return (
    <section ref={sectionRef} className="relative w-full bg-gray-100" style={{ height: "300vh" }}>
      <div className="sticky top-0 left-0 w-full h-screen overflow-hidden">
        <div className="relative w-full h-full flex items-center justify-center">

          {/* Map side images */}
          {[0, 1, 2, 4, 5].map((i) => (
            <div
              key={i}
              className="absolute"
              style={{
                left: '50%',
                top: '50%',
                transform: `translate(calc(-50% + ${getImagePosition(i).x}vw), calc(-50% + ${getImagePosition(i).y}vh))`,
                opacity: sideOpacity,
                pointerEvents: "none",
              }}
            >
              <img
                src={displayImages[i]}
                alt={`Gallery ${i + 1}`}
                className={`object-cover rounded-2xl sm:rounded-3xl
                  ${i === 0 ? "w-28 h-36 sm:w-36 sm:h-44 md:w-44 md:h-56 lg:w-52 lg:h-64" :
                    i === 1 ? "w-20 h-20 sm:w-24 sm:h-24 md:w-32 md:h-32 lg:w-40 lg:h-40" :
                    i === 2 ? "w-20 h-28 sm:w-24 sm:h-32 md:w-32 md:h-44 lg:w-40 lg:h-52" :
                    i === 4 ? "w-24 h-36 sm:w-28 sm:h-44 md:w-36 md:h-56 lg:w-44 lg:h-72" :
                    "w-20 h-20 sm:w-28 sm:h-28 md:w-36 md:h-36 lg:w-48 lg:h-48"}`}
                loading="lazy"
              />
            </div>
          ))}

          {/* Center expanding image */}
          <div
            className="absolute top-1/2 left-1/2 overflow-hidden shadow-2xl"
            style={{
              transform: "translate(-50%, -50%)",
              width: `${centerWidth}vw`,
              height: `${centerHeight}vh`,
              borderRadius: `${borderRadius}px`,
            }}
          >
            <img
              src={displayImages[3]}
              alt="Gallery 4"
              className="absolute inset-0 w-full h-full object-cover"
              loading="lazy"
            />

            {/* Text overlay */}
            <div
              className="absolute inset-0 flex flex-col items-center justify-center text-white bg-black/50 px-4 text-center"
              style={{ opacity: textOpacity }}
            >
              <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-bold mb-2">
                Let's Work
              </h2>
              <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-bold mb-6">
                Together!
              </h2>
              <button className="bg-white text-black px-6 py-3 sm:px-8 sm:py-4 rounded-full font-semibold hover:bg-gray-200 transition-all duration-300 text-base sm:text-lg">
                Contact Us
              </button>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
};

export default ImagesSection;