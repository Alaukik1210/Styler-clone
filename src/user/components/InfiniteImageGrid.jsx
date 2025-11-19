"use client";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useAuth } from "@/context/AuthContext";

// Fallback images
import lifestyle1 from "../../assets/6899f66a0d1bd4d5f7d23f0f_Dynamic_20Basketball_20Action.jpg";
import lifestyle2 from "../../assets/6899f66a24a7a04635323b86_Cheerful_20Young_20Woman_20with_20Colorful_20Attire.jpg";
import lifestyle3 from "../../assets/6899f66a70c7da6d8e84b00d_Modern_20Pastel_20Chair.jpg";
import lifestyle4 from "../../assets/6899f66a260387e191729798_Modern_20Gaming_20Controller.jpg";
import lifestyle5 from "../../assets/6899f66ab75d6d51921c4cd4_Blue_20Stadium_20Seats.jpg";
import lifestyle6 from "../../assets/6899f66b1580d9ca27b80500_Dapper_20Young_20Man_20with_20Stylish_20Attire_20and_20Joyful_20Smile.jpg";
import lifestyle7 from "../../assets/6899f66b1594a697a2ef4c3e_Modern_20Digital_20Alarm_20Clock.jpg";
import lifestyle8 from "../../assets/6899f66b1594a697a2ef4c3e_Modern_20Digital_20Alarm_20Clock.jpg";
import lifestyle9 from "../../assets/6899f66ba0856be611f01282_Modern_20Control_20Panel_20(1).jpg";
import lifestyle10 from "../../assets/6899f66d6417165e842c0883_Portrait_20of_20a_20Young_20Woman.jpg";

gsap.registerPlugin(ScrollTrigger);

let instanceCounter = 0;

const InfiniteImageGrid = () => {
  const { getMultiImages } = useAuth();

  const [images, setImages] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isError, setIsError] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  const row1Ref = useRef(null);
  const row2Ref = useRef(null);
  const row1TimelineRef = useRef(null);
  const row2TimelineRef = useRef(null);
  const scrollTriggerRef = useRef(null);
  const [instanceId] = useState(() => `infinite-grid-${++instanceCounter}`);

  const fallbackImages = [
    lifestyle1,
    lifestyle2,
    lifestyle3,
    lifestyle4,
    lifestyle5,
    lifestyle6,
    lifestyle7,
    lifestyle8,
    lifestyle9,
    lifestyle10,
  ];

  // Fetch images
  useEffect(() => {
    setIsMounted(true);

    const fetchImages = async () => {
      try {
        setIsLoading(true);
        setIsError(false);

        const response = await getMultiImages();
        const fetchedImages = response?.data?.images || [];

        if (fetchedImages.length > 0) {
          setImages(fetchedImages);
        } else {
          setImages(
            fallbackImages.map((img, idx) => ({
              _id: `fallback-${idx}`,
              imageUrl: img,
              title: `Image ${idx + 1}`,
            }))
          );
        }
      } catch (error) {
        console.error("Error fetching images:", error);
        setIsError(true);
        setImages(
          fallbackImages.map((img, idx) => ({
            _id: `fallback-${idx}`,
            imageUrl: img,
            title: `Image ${idx + 1}`,
          }))
        );
      } finally {
        setIsLoading(false);
      }
    };

    fetchImages();

    return () => setIsMounted(false);
  }, [getMultiImages]);

  // GSAP Animations
  useEffect(() => {
    if (!isMounted || isLoading || images.length === 0) return;
    if (!row1Ref.current || !row2Ref.current) return;

    // Kill only THIS component's timelines and ScrollTriggers
    if (row1TimelineRef.current) {
      row1TimelineRef.current.kill();
      row1TimelineRef.current = null;
    }
    if (row2TimelineRef.current) {
      row2TimelineRef.current.kill();
      row2TimelineRef.current = null;
    }
    if (scrollTriggerRef.current) {
      scrollTriggerRef.current.kill();
      scrollTriggerRef.current = null;
    }

    // Kill only ScrollTriggers with this component's ID
    ScrollTrigger.getAll().forEach((st) => {
      if (st.vars.id && st.vars.id.startsWith(instanceId)) {
        st.kill();
      }
    });

    const animationTimeout = setTimeout(() => {
      // Infinite horizontal scroll
      row1TimelineRef.current = gsap.timeline({ 
        repeat: -1, 
        id: `${instanceId}-row1-loop` 
      });
      row1TimelineRef.current.to(row1Ref.current, { 
        x: "-50%", 
        duration: 35, 
        ease: "none" 
      });

      row2TimelineRef.current = gsap.timeline({ 
        repeat: -1, 
        id: `${instanceId}-row2-loop` 
      });
      row2TimelineRef.current.fromTo(
        row2Ref.current,
        { x: "-50%" },
        { x: "0%", duration: 40, ease: "none" }
      );

      // Scroll-triggered rotation & scale
      const triggerStart = window.innerHeight * 0.002;

      scrollTriggerRef.current = ScrollTrigger.create({
        id: `${instanceId}-scroll-transform`,
        trigger: row1Ref.current,
        start: `top+=${triggerStart}px top`,
        end: "bottom+=50% bottom",
        scrub: 2,
        animation: gsap.to([row1Ref.current, row2Ref.current], {
          rotate: -5,
          scale: 1.4,
          transformOrigin: "center center",
          ease: "power1.inOut",
        }),
      });
    }, 100);

    return () => {
      clearTimeout(animationTimeout);
      
      // Cleanup only this component's animations
      if (row1TimelineRef.current) {
        row1TimelineRef.current.kill();
        row1TimelineRef.current = null;
      }
      if (row2TimelineRef.current) {
        row2TimelineRef.current.kill();
        row2TimelineRef.current = null;
      }
      if (scrollTriggerRef.current) {
        scrollTriggerRef.current.kill();
        scrollTriggerRef.current = null;
      }

      // Kill only this component's ScrollTriggers
      ScrollTrigger.getAll().forEach((st) => {
        if (st.vars.id && st.vars.id.startsWith(instanceId)) {
          st.kill();
        }
      });
    };
  }, [isMounted, isLoading, images, instanceId]);

  const splitImagesIntoRows = () => {
    if (images.length === 0) return { row1: [], row2: [] };
    const midpoint = Math.ceil(images.length / 2);
    return { row1: images.slice(0, midpoint), row2: images.slice(midpoint) };
  };

  const { row1, row2 } = splitImagesIntoRows();

  const renderImageRow = (imageList, direction, rowId) => {
    if (!imageList || imageList.length === 0) return null;
    const duplicatedImages = [...imageList, ...imageList];

    return (
      <div className="flex gap-3 sm:gap-4 md:gap-6 w-fit">
        {duplicatedImages.map((img, index) => (
          <div
            key={`${instanceId}-${direction}-${img._id}-${index}`}
            className="relative overflow-hidden rounded-lg sm:rounded-xl md:rounded-2xl shadow-md md:shadow-lg hover:shadow-xl transition-shadow duration-300 flex-shrink-0 w-32 h-32 sm:w-40 sm:h-40 md:w-56 md:h-56 lg:w-96 lg:h-96"
          >
            <img
              src={img.imageUrl}
              alt={img.title || `Image ${index + 1}`}
              className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
              loading="lazy"
              onError={(e) => {
                e.target.src = fallbackImages[index % fallbackImages.length];
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 hover:opacity-100 transition-opacity duration-300" />
            {img.title && (
              <div className="absolute bottom-0 left-0 right-0 p-2 bg-black/60 text-white text-xs sm:text-sm opacity-0 hover:opacity-100 transition-opacity duration-300 text-center">
                {img.title}
              </div>
            )}
          </div>
        ))}
      </div>
    );
  };

  // Loading state
  if (isLoading) {
    return (
      <div className="pb-6 sm:pb-8 md:pb-10 bg-background overflow-hidden">
        <div className="space-y-4 sm:space-y-6 md:space-y-8">
          {[1, 2].map((row) => (
            <div key={row} className="overflow-hidden">
              <div className="flex gap-3 sm:gap-4 md:gap-6 animate-pulse">
                {[1, 2, 3, 4, 5].map((i) => (
                  <div
                    key={i}
                    className="w-32 h-32 sm:w-40 sm:h-40 md:w-56 md:h-56 lg:w-72 lg:h-72 bg-gray-200 rounded-lg sm:rounded-xl md:rounded-2xl flex-shrink-0"
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Error state
  if (isError && images.length === 0) {
    return (
      <div className="pb-6 sm:pb-8 md:pb-10 bg-background overflow-hidden">
        <div className="text-center py-10">
          <p className="text-gray-500">Unable to load images. Please try again later.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="pb-6 sm:pb-8 md:pb-10 bg-background overflow-hidden flex flex-col justify-center">
      <div className="space-y-4 sm:space-y-6 md:space-y-8">
        {/* Row 1 - Scroll Left */}
        {row1.length > 0 && (
          <div className="overflow-hidden">
            <div ref={row1Ref} className="flex gap-3 sm:gap-4 md:gap-6 w-fit" style={{ willChange: "transform" }}>
              {renderImageRow(row1, "left", "row1")}
            </div>
          </div>
        )}

        {/* Row 2 - Scroll Right */}
        {row2.length > 0 && (
          <div className="overflow-hidden">
            <div ref={row2Ref} className="flex gap-3 sm:gap-4 md:gap-6 w-fit" style={{ willChange: "transform" }}>
              {renderImageRow(row2, "right", "row2")}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default InfiniteImageGrid;