import { useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "./CircularGallery.css";
import { useAuth } from "@/context/AuthContext";

gsap.registerPlugin(ScrollTrigger);

const FALLBACK_IMAGES = [
  "https://cdn.prod.website-files.com/689989c2270f878736e77521/6899f66bbac017f6a400b614_Stylized%20Graffiti-Inspired%20Robot.webp",
  "https://cdn.prod.website-files.com/689989c2270f878736e77521/6899f66bdd829a2fb5a6dc35_Fashion%20Portrait%20with%20Vibrant%20Hat.webp",
  "https://cdn.prod.website-files.com/689989c2270f878736e77521/6899f66a24a7a04635323b86_Cheerful%20Young%20Woman%20with%20Colorful%20Attire.webp",
];

const REQUIRED_IMAGES = 18;

const CircularGallery = () => {
  const containerRef = useRef(null);
  const sliderRef = useRef(null);
  const [fullscreenImage, setFullscreenImage] = useState(null);
  const { getCurveImages } = useAuth();
  const [images, setImages] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isError, setIsError] = useState(false);

  useEffect(() => {
    const fetchAndProcessImages = async () => {
      try {
        setIsLoading(true);
        setIsError(false);

        const response = await getCurveImages();
        console.log("📸 Fetched data:", response);
        
        let fetchedImages = [];
        if (response?.data?.data) {
          fetchedImages = response?.data?.data;
        } else if (Array.isArray(response?.data)) {
          fetchedImages = response.data;
        } else {
          fetchedImages = [];
        }

        console.log("📸 Fetched data:", fetchedImages);

        const imageUrls = fetchedImages
          .filter((img) => img && img.imageUrl)
          .map((img) => img.imageUrl);

        console.log("🔗 Extracted URLs:", imageUrls);

        const finalImages = fillImageArray(imageUrls, REQUIRED_IMAGES);
        setImages(finalImages);

        console.log("✅ Final images count:", finalImages.length);
      } catch (error) {
        console.error("❌ Error:", error);
        setIsError(true);
        setImages(fillImageArray(FALLBACK_IMAGES, REQUIRED_IMAGES));
      } finally {
        setIsLoading(false);
      }
    };

    fetchAndProcessImages();
  }, [getCurveImages]);

  const fillImageArray = (sourceImages, targetCount) => {
    if (sourceImages.length === 0) {
      return fillImageArray(FALLBACK_IMAGES, targetCount);
    }

    if (sourceImages.length >= targetCount) {
      return sourceImages.slice(0, targetCount);
    }

    const result = [];
    for (let i = 0; i < targetCount; i++) {
      result.push(sourceImages[i % sourceImages.length]);
    }
    return result;
  };

  useLayoutEffect(() => {
    if (images.length === 0 || !sliderRef.current) return;

    const ctx = gsap.context(() => {
      const slider = sliderRef.current;
      const items = gsap.utils.toArray(".img", slider);

      if (!slider || items.length === 0) return;

       const setupCircle = () => {
        const total = items.length;
        const viewportWidth = window.innerWidth;
        
        // Responsive slider sizing
        let sliderSize;
        if (viewportWidth < 640) {
          sliderSize = viewportWidth * 2; // Larger circle for more gap on mobile
        } else if (viewportWidth < 1024) {
          sliderSize = viewportWidth * 0.8; // Medium gap for tablet
        } else {
          sliderSize = viewportWidth * 0.6; // Smaller circle for less gap on desktop
        }

        const radius = sliderSize / 2;
        const center = sliderSize / 2;
        const totalArc = Math.PI / 0.5;
        const slice = totalArc / (total - 1);

        // Set slider size dynamically
        gsap.set(slider, {
          width: sliderSize,
          height: sliderSize,
        });

        // Position items in circular arc
        items.forEach((item, i) => {
          const radian = slice * i - totalArc / 2;
          const x = radius * Math.sin(radian) + center;
          const y = -radius * Math.cos(radian) + center;

          gsap.set(item, {
            rotation: `${radian}rad`,
            xPercent: -50,
            yPercent: -50,
            x: x,
            y: y,
          });
        });

        const rotationPerImage = ((totalArc / (total - 1)) * 180) / Math.PI;
        
        let scrollDistance;
        if (viewportWidth < 640) {
          scrollDistance = total * 80;
        } else if (viewportWidth < 1024) {
          scrollDistance = total * 100;
        } else {
          scrollDistance = total * 150;
        }

        // Kill only this component's ScrollTriggers
        ScrollTrigger.getAll().forEach(st => {
          if (st.vars.id && st.vars.id.startsWith("circular-gallery")) {
            st.kill();
          }
        });

        const visibleImages = 12; 
        const partialRotation = (visibleImages - 1) * rotationPerImage;
        const scrollFactor = visibleImages / total;

        // Create animation that runs AFTER the Landing pin ends
        gsap.to(slider, {
          rotate: -partialRotation,
          ease: "none",
          scrollTrigger: {
            id: "circular-gallery-rotation",
            trigger: containerRef.current,
            start: "top bottom-=100", // Start when container comes into view
            end: `+=${scrollDistance * scrollFactor}`,
            scrub: 1,
            invalidateOnRefresh: true,
            // markers: true, // Uncomment for debugging
          },
        });
      };

      setupCircle();

      // Debounced resize handler
      let resizeTimer;
      const handleResize = () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
          setupCircle();
        }, 250);
      };

      window.addEventListener("resize", handleResize);

      return () => {
        window.removeEventListener("resize", handleResize);
        clearTimeout(resizeTimer);
      };
    }, sliderRef);

    return () => ctx.revert();
  }, [images]);

  if (isLoading) {
    return (
      <div
        className="circular-container flex items-center justify-center"
        ref={containerRef}
        style={{ 
          height: 'clamp(60px, 8vh, 120px)', 
          position: 'relative',
          width: '100%',
        }}
      >
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 sm:h-12 sm:w-12 border-t-2 border-b-2 border-gray-900 mx-auto mb-2"></div>
          <p className="text-gray-600 text-sm sm:text-base px-4">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="circular-container" ref={containerRef}>
        <div className="slider" ref={sliderRef}>
          {images.map((imageUrl, i) => (
            <div
              className="img"
              key={`gallery-${i}-${imageUrl.slice(-10)}`}
              onMouseEnter={() => setFullscreenImage(imageUrl)}
              onMouseLeave={() => setFullscreenImage(null)}
              onTouchStart={() => setFullscreenImage(imageUrl)}
              onTouchEnd={() => setFullscreenImage(null)}
            >
              <img src={imageUrl} alt={`Gallery ${i + 1}`} loading="lazy" />
            </div>
          ))}
        </div>
      </div>

      <div
        className="hover-background-viewer"
        style={{
          opacity: fullscreenImage ? 1 : 0,
          pointerEvents: fullscreenImage ? "auto" : "none",
        }}
      >
        {fullscreenImage && <img src={fullscreenImage} alt="Fullscreen view" />}
      </div>

      {isError && (
        <div className="fixed bottom-4 right-4 p-3 sm:p-4 bg-yellow-900/90 border border-yellow-600 rounded-lg shadow-lg z-50 max-w-xs sm:max-w-sm mx-4">
          <p className="text-yellow-200 text-xs sm:text-sm">
            ⚠️ Using default gallery images
          </p>
        </div>
      )}
    </>
  );
};

export default CircularGallery;