import React, { useRef, useLayoutEffect, useEffect, useState } from "react";

// --- Helper Hook (No changes needed) ---
const useMediaQuery = (query) => {
  const [matches, setMatches] = useState(false);
  useEffect(() => {
    if (typeof window !== "undefined") {
      const media = window.matchMedia(query);
      if (media.matches !== matches) {
        setMatches(media.matches);
      }
      const listener = () => setMatches(media.matches);
      media.addEventListener("change", listener);
      return () => media.removeEventListener("change", listener);
    }
  }, [matches, query]);
  return matches;
};

// --- Helper Function for Opacity Logic ---
// Moved outside the component because it no longer depends on its state
const calculateItemOpacity = (index, progress, isDesktop) => {
  const animationDuration = 0.4;
  if (isDesktop) {
    const isCenter = index === 4;
    const isNeighbor = [1, 3, 5, 7].includes(index);
    let startProgress = 0;
    if (isCenter) startProgress = 0;
    else if (isNeighbor) startProgress = 0.1;
    else startProgress = 0.2;
    const itemProgress = Math.max(0, progress - startProgress) / animationDuration;
    return Math.min(itemProgress, 1);
  } else {
    const startProgress = index * 0.08;
    const itemProgress = Math.max(0, progress - startProgress) / animationDuration;
    return Math.min(itemProgress, 1);
  }
};


const GridZoomAnimation = ({ imageUrls, borderRadius = "30px" }) => {
  // Refs to directly manipulate DOM nodes, avoiding re-renders
  const sectionRef = useRef(null);
  const gridRef = useRef(null);
  const itemRefs = useRef([]); // An array of refs for the image containers
  
  const isDesktop = useMediaQuery("(min-width: 768px)");

  // Use useLayoutEffect for DOM mutations to avoid visual flicker
  useLayoutEffect(() => {
    const section = sectionRef.current;
    const grid = gridRef.current;
    const items = itemRefs.current;
    if (!section || !grid || items.length === 0) return;
    
    let ticking = false;

    const onScroll = () => {
      if (ticking) return;

      ticking = true;
      window.requestAnimationFrame(() => {
        const rect = section.getBoundingClientRect();
        const sectionTop = window.scrollY + rect.top;
        const sectionHeight = section.offsetHeight;
        const pinDuration = Math.max(1, sectionHeight - window.innerHeight);
        const scrollY = window.scrollY;

        // Calculate progress (0 to 1)
        const raw = (scrollY - sectionTop) / pinDuration;
        const progress = Math.min(1, Math.max(0, raw));

        // --- DIRECT DOM MANIPULATION (The Performance Fix) ---
        
        // 1. Animate the scale of the entire grid
        const initialScale = 3.1;
        const finalScale = 1;
        const scale = initialScale - (initialScale - finalScale) * progress;
        grid.style.transform = `scale(${scale})`;

        // 2. Animate the opacity of each item
        items.forEach((item, index) => {
          if (item) {
            const opacity = calculateItemOpacity(index, progress, isDesktop);
            item.style.opacity = opacity;
          }
        });

        ticking = false;
      });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    onScroll(); // Call once to set initial state

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [isDesktop]); // Re-run the effect if the viewport crosses the breakpoint

  if (!imageUrls || imageUrls.length !== 9) {
    return <div className="text-red-500">Error: Provide exactly 9 images</div>;
  }

  return (
    <section ref={sectionRef} className="relative h-[200vh] w-full">
      <div className="h-screen w-full sticky top-0 flex items-center justify-center overflow-hidden p-4 md:p-8">
        <div
          ref={gridRef}
          className="grid grid-cols-1 md:grid-cols-3 gap-4 w-full h-full"
          style={{
            // Set initial styles here, transform/opacity will be controlled by the effect
            willChange: "transform, opacity",
            transform: `scale(3.1)`, // Start at the initial scale
            gridTemplateRows: isDesktop ? "1.4fr 1.4fr 1.4fr" : "auto",
          }}
        >
          {imageUrls.map((url, index) => (
            <div
              key={index}
              // This function populates our itemRefs array
              ref={(el) => (itemRefs.current[index] = el)}
              className="w-full h-full overflow-hidden bg-gray-800 shadow-lg"
              style={{
                borderRadius: borderRadius,
                opacity: 0, // Start with opacity 0
              }}
            >
              <img
                src={url}
                alt={`Grid item ${index + 1}`}
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src =
                    "https://placehold.co/600x400/cccccc/FFFFFF?text=Error";
                }}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default GridZoomAnimation;