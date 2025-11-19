import React, { useState, useEffect, useRef } from "react";
import { gsap } from "gsap";

// Simulated backend API - Replace with your actual API calls
const fetchStatsData = async () => {
  await new Promise((resolve) => setTimeout(resolve, 500));
  return {
    stats: [
      { id: 1, value: 57, label: "Clients" },
      { id: 2, value: 96, label: "Projects" },
      { id: 3, value: 23, label: "Developers" },
      { id: 4, value: 12, label: "AI Engineers" },
    ],
    images: [
      "https://images.unsplash.com/photo-1552664730-d307ca884978?w=600&h=400&fit=crop",
      "https://images.unsplash.com/photo-1600880292203-757bb62b4baf?w=600&h=400&fit=crop",
      "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=600&h=400&fit=crop",
      "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=600&h=400&fit=crop",
      "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=600&h=400&fit=crop",
      "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=600&h=400&fit=crop",
      "https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=600&h=400&fit=crop",
      "https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=600&h=400&fit=crop",
      "https://images.unsplash.com/photo-1531482615713-2afd69097998?w=600&h=400&fit=crop",
      "https://images.unsplash.com/photo-1677442136019-21780ecad995?w=600&h=400&fit=crop",
    ],
  };
};

const StatItem = ({ stat, index, triggerAnimation }) => {
  const numberRef = useRef(null);
  const hasAnimated = useRef(false);

  useEffect(() => {
    if (numberRef.current && triggerAnimation && !hasAnimated.current) {
      hasAnimated.current = true;
      gsap.fromTo(
        numberRef.current,
        { innerText: 0 },
        {
          innerText: stat.value,
          duration: 2,
          delay: index * 0.2,
          ease: "power2.out",
          snap: { innerText: 1 },
          onUpdate: function () {
            if (numberRef.current) {
              numberRef.current.textContent = Math.floor(this.targets()[0].innerText);
            }
          },
        }
      );
    }
  }, [stat.value, index, triggerAnimation]);

  return (
    <div className="inline-flex flex-col items-center mx-8 md:mx-12 lg:mx-16 px-2 min-w-0">
      <div
        ref={numberRef}
        className="text-6xl sm:text-7xl md:text-8xl lg:text-9xl scale-110 font-bold text-gray-900 mb-2"
      >
        0
      </div>
      <div className="text-lg sm:text-xl md:text-2xl text-gray-700 border-b-2 border-gray-900 pb-1">
        {stat.label}
      </div>
    </div>
  );
};

export default function DynamicStatsComponent() {
  const [statsData, setStatsData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isHovered, setIsHovered] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const containerRef = useRef(null);
  const [triggerAnimation, setTriggerAnimation] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const data = await fetchStatsData();
        setStatsData(data);
        setError(null);
      } catch (err) {
        setError("Failed to load statistics");
        console.error("Error fetching stats:", err);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  // Intersection Observer to trigger animation when component is in view
  useEffect(() => {
    if (!containerRef.current) return;

    // Always trigger animation on mobile (no intersection observer)
    if (window.innerWidth < 640) {
      setTriggerAnimation(true);
      return;
    }

    const observer = new window.IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setTriggerAnimation(true);
          observer.disconnect();
        }
      },
      { threshold: 0.3 }
    );
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, [containerRef.current]);

  useEffect(() => {
    let interval;
    if (isHovered && statsData?.images && statsData.images.length > 0) {
      interval = setInterval(() => {
        setCurrentImageIndex((prev) => (prev + 1) % statsData.images.length);
      }, 800);
    }
    return () => clearInterval(interval);
  }, [isHovered, statsData?.images]);

  const handleMouseMove = (e) => {
    if (containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      setMousePosition({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mb-4"></div>
          <p className="text-gray-600 text-lg">Loading statistics...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center text-red-600">
          <p className="text-xl">{error}</p>
        </div>
      </div>
    );
  }

  const hasImages = statsData?.images && statsData.images.length > 0;

  return (
    <div className="bg-gray-50 py-12 my-12 px-4 sm:px-6 lg:px-8 overflow-hidden">
      <div className="max-w-8xl mx-auto">
        {/* Header */}
        <div className="mb-16 md:ml-12 text-left max-w-3xl">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-gray-900 leading-tight">
            We are always striving to bring cutting-edge ideas to life.
          </h1>
        </div>

        {/* Stats Container with Hover Effect */}
        <div
          ref={containerRef}
          className="relative py-12 my-12 text-6xl"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          onMouseMove={handleMouseMove}
        >
          <div className="flex flex-wrap justify-center sm:justify-end items-center my-12 text-6xl gap-4 relative z-10">
            {statsData?.stats.map((stat, index) => (
              <StatItem
                key={stat.id}
                stat={stat}
                index={index}
                triggerAnimation={triggerAnimation}
              />
            ))}
          </div>

          {/* Floating Image that follows cursor */}
          {isHovered && hasImages && (
            <div
              className="absolute pointer-events-none z-50 transition-opacity duration-300"
              style={{
                left: `${mousePosition.x}px`,
                top: `${mousePosition.y}px`,
                transform: "translate(-50%, -50%)",
                opacity: isHovered ? 1 : 0,
                position: "absolute",
              }}
            >
              <div className="relative">
                <img
                  src={statsData.images[currentImageIndex]}
                  alt="Portfolio showcase"
                  className="w-48 h-36 md:w-64 md:h-48 object-cover rounded-2xl shadow-2xl"
                  style={{
                    animation: "popIn 0.3s ease-out",
                  }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent rounded-2xl" />
              </div>
            </div>
          )}
        </div>
      </div>

      <style jsx>{`
        @keyframes popIn {
          0% {
            transform: scale(0.8);
            opacity: 0;
          }
          100% {
            transform: scale(1);
            opacity: 1;
          }
        }
      `}</style>
    </div>
  );
}