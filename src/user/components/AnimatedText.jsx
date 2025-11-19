import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useAuth } from "@/context/AuthContext";

gsap.registerPlugin(ScrollTrigger);

const FALLBACK_IMAGES = [
  "https://cdn.prod.website-files.com/689989c2270f878736e77521/6899f66bbac017f6a400b614_Stylized%20Graffiti-Inspired%20Robot.webp",
  "https://cdn.prod.website-files.com/689989c2270f878736e77521/6899f66bdd829a2fb5a6dc35_Fashion%20Portrait%20with%20Vibrant%20Hat.webp",
  "https://cdn.prod.website-files.com/689989c2270f878736e77521/6899f66a24a7a04635323b86_Cheerful%20Young%20Woman%20with%20Colorful%20Attire.webp",
];

// Image component with error handling
const AnimatedImage = ({ src, alt, className }) => {
  const [imgSrc, setImgSrc] = useState(src);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setImgSrc(src);
    setHasError(false);
  }, [src]);

  const handleError = () => {
    if (!hasError) {
      setHasError(true);
      // Find matching fallback based on alt text
      const fallbackIndex =
        alt === "creativity" ? 0 : alt === "technology" ? 1 : 2;
      setImgSrc(FALLBACK_IMAGES[fallbackIndex]);
    }
  };

  return (
    <img
      src={imgSrc}
      alt={alt}
      className={className}
      onError={handleError}
      loading="lazy"
    />
  );
};

const AnimatedText = () => {
  const containerRef = useRef(null);
  const { getHeroThree } = useAuth();
  const [images, setImages] = useState(FALLBACK_IMAGES);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchImages = async () => {
      try {
        setIsLoading(true);
        const response = await getHeroThree();

        console.log("📸 API Response:", response);

        // Extract images based on response structure
        let imageUrls = [];

        if (response?.data?.cards && Array.isArray(response.data.cards)) {
          imageUrls = response.data.cards
            .map((card) => card?.imageUrl?.trim())
            .filter((url) => url && url.length > 0);
        } else if (response?.data?.data && Array.isArray(response.data.data)) {
          imageUrls = response.data.data
            .map((item) => item?.imageUrl?.trim())
            .filter((url) => url && url.length > 0);
        }

        console.log("🔗 Extracted URLs:", imageUrls);

        // Use API images if we have at least 3, otherwise use fallback
        if (imageUrls.length >= 3) {
          setImages(imageUrls.slice(0, 3));
        } else if (imageUrls.length > 0) {
          // Mix API images with fallback
          const combined = [...imageUrls];
          while (combined.length < 3) {
            combined.push(FALLBACK_IMAGES[combined.length]);
          }
          setImages(combined);
        } else {
          setImages(FALLBACK_IMAGES);
        }
      } catch (error) {
        console.error("❌ Error:", error);
        setImages(FALLBACK_IMAGES);
      } finally {
        setIsLoading(false);
      }
    };

    fetchImages();
  }, [getHeroThree]);

  // GSAP Animation
  useEffect(() => {
    if (!containerRef.current || isLoading) return;

    const ctx = gsap.context(() => {
      const elements = containerRef.current.querySelectorAll(".anim-item");

      gsap.fromTo(
        elements,
        {
          y: 40,
          opacity: 0,
          scale: (i, el) => (el.querySelector("img") ? 0 : 1),
        },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 0.3,
          ease: "power3.out",
          stagger: 0.12,
          scrollTrigger: {
            trigger: containerRef.current,
            start: "top 80%",
            once: true,
          },
        }
      );
    }, containerRef);

    return () => ctx.revert();
  }, [isLoading, images]);

  const textLines = [
    [
      { type: "word", content: "We" },
      { type: "word", content: "blend" },
      { type: "image", content: images[0], alt: "creativity" },
      { type: "word", content: "creativity" },
    ],
    [
      { type: "word", content: "with" },
      { type: "word", content: "technology" },
      { type: "word", content: "to" },
      { type: "image", content: images[1], alt: "technology" },
    ],
    [
      { type: "word", content: "revolutionize" },
      { type: "word", content: "how" },
      { type: "word", content: "design" },
    ],
    [
      { type: "image", content: images[2], alt: "design" },
      { type: "word", content: "meets" },
      { type: "word", content: "reality." },
    ],
  ];

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-gray-900 mx-auto mb-4"></div>
          <p className="text-gray-600 text-lg">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-white text-black px-4 sm:px-6 lg:px-8">
      <div className="text-center max-w-6xl" ref={containerRef}>
        <div className="text-5xl md:text-6xl lg:text-7xl font-semibold space-y-4 leading-tight">
          {textLines.map((line, lineIndex) => (
            <div
              key={lineIndex}
              className="flex items-center justify-center gap-3 sm:gap-4 md:gap-6 flex-wrap"
            >
              {line.map((element, idx) => (
                <span key={idx} className="inline-flex items-center anim-item">
                  {element.type === "word" ? (
                    element.content
                  ) : (
                    <AnimatedImage
                      src={element.content}
                      alt={element.alt}
                      className="inline-block w-16 h-10 sm:w-20 sm:h-12 md:w-24 md:h-14 lg:w-28 lg:h-16 object-cover rounded-2xl md:rounded-3xl"
                    />
                  )}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AnimatedText;
