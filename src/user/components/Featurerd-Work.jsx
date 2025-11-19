"use client";
import {
  useScroll,
  useTransform,
  motion,
  useMotionValueEvent,
  animate,
} from "framer-motion";
import { useEffect, useState, useRef, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useIsMobile } from "@/hooks/use-mobile";
import { useAuth } from "@/context/AuthContext";

// Fallback images
import threeBags from "../../assets/6899f66ced2610f6911fafcf_Glossy_20Tote_20Bags_20on_20Vibrant_20Background.jpg";
import toyCar from "../../assets/6899f669754b169a3dbd5c7f_Mini_20Car_20Flower_20Vase.jpg";
import controller from "../../assets/6899f66a260387e191729798_Modern_20Gaming_20Controller.jpg";
import controlPanel from "../../assets/6899f66ba0856be611f01282_Modern_20Control_20Panel_20(1).jpg";
import { InteractiveTravelCard } from "./3D-Card";

// Unique instance counter for component isolation
let instanceCounter = 0;

// Fallback data
const fallbackCards = [
  {
    _id: "fallback-1",
    title: "Design",
    category: "Website",
    year: "2024",
    images: [{ url: threeBags }],
  },
  {
    _id: "fallback-2",
    title: "Marketing",
    category: "SEO",
    year: "2024",
    images: [{ url: toyCar }],
  },
  {
    _id: "fallback-3",
    title: "Prototype",
    category: "Front-end",
    year: "2024",
    images: [{ url: controller }],
  },
  {
    _id: "fallback-4",
    title: "Branding",
    category: "Business",
    year: "2024",
    images: [{ url: controlPanel }],
  },
];

export default function Index() {
  const { getProjects } = useAuth();
  const [isMounted, setIsMounted] = useState(false);
  const screenXl = useIsMobile(1220);

  // Fetch projects with React Query
  const { data, isLoading, isError } = useQuery({
    queryKey: ["featuredProjects"],
    queryFn: getProjects,
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
  });

  // Mount state
  useEffect(() => {
    setIsMounted(true);
    return () => setIsMounted(false);
  }, []);

  // Process and filter featured projects
  const projects = useMemo(() => {
    try {
      if (isLoading || isError || !data?.data?.projects) {
        return fallbackCards;
      }

      const allProjects = data.data.projects;
      const featuredProjects = allProjects.filter(
        (project) => project.featured
      );

      return featuredProjects.length > 0 ? featuredProjects : fallbackCards;
    } catch (error) {
      console.error("Error processing projects:", error);
      return fallbackCards;
    }
  }, [data, isLoading, isError]);

  // Don't render until mounted
  if (!isMounted) {
    return null;
  }

  // Loading state
  if (isLoading) {
    return <LoadingSkeleton />;
  }

  // Mobile/Tablet view
  if (screenXl) {
    return <MobileView projects={projects} />;
  }

  // Desktop animated view
  return <AnimatedFeaturedWork projects={projects} />;
}

// Loading Skeleton Component
function LoadingSkeleton() {
  return (
    <div className="mx-auto my-[50px] px-4 animate-pulse">
      <div className="h-16 bg-gray-200 rounded w-3/4 mb-8"></div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
        {[1, 2, 3, 4].map((i) => (
          <div key={i}>
            <div className="h-64 bg-gray-200 rounded-2xl mb-4"></div>
            <div className="h-4 bg-gray-200 rounded w-1/3 mb-2"></div>
            <div className="h-6 bg-gray-200 rounded w-2/3"></div>
          </div>
        ))}
      </div>
    </div>
  );
}

// Mobile View Component
function MobileView({ projects }) {
  return (
    <div className="mx-auto my-[50px] px-4">
      <h2
        style={{ lineHeight: "1.2" }}
        className="text-3xl xs:text-4xl sm:text-5xl font-semibold max-w-screen-sm"
      >
        Featured Works for Our Incredible Clients.
      </h2>
      <div className="mt-5 flex flex-col gap-8 sm:grid sm:grid-cols-2">
        {projects.map((project) => (
          <SimpleCard key={project._id} card={project} />
        ))}
      </div>
    </div>
  );
}

// Simple Card Component (Mobile)
function SimpleCard({ card }) {
  const imageUrl = card?.images?.[0]?.url || fallbackCards[0].images[0].url;

  return (
    <div className="">
      <img
        src={imageUrl}
        alt={card.title || "Project"}
        className="w-full h-auto max-h-[350px] object-cover rounded-2xl"
        loading="lazy"
        onError={(e) => {
          e.target.src = fallbackCards[0].images[0].url;
        }}
      />
      <div className="py-1 px-1">
        <h3 className="text-xs text-gray-500">
          {card.title || "Project"} • {card.year || "2024"}
        </h3>
        <p className="text-2xl mt-1 font-semibold">
          {card.category || "Category"}
        </p>
      </div>
    </div>
  );
}

// Desktop Animated Featured Work Component
function AnimatedFeaturedWork({ projects }) {
  const containerRef = useRef(null);
  const [instanceId] = useState(() => `featured-work-${++instanceCounter}`);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"],
  });

  // Transform values for parallax effect
  const leftY = useTransform(scrollYProgress, [0, 0.85], ["12%", "0%"]);
  const rightY = useTransform(scrollYProgress, [0, 0.85], ["55%", "0%"]);

  // Split projects into two columns
  const leftColumn = projects.slice(0, Math.ceil(projects.length / 2));
  const rightColumn = projects.slice(Math.ceil(projects.length / 2));

  return (
    <div
      ref={containerRef}
      className="pl-[4.5rem] pr-[4.5rem] mx-auto mb-[200px] mt-[100px] px-4"
      id={instanceId}
    >
      <h2
        style={{ lineHeight: "1" }}
        className="text-[84px] font-semibold mb-[4rem] max-w-screen-md"
      >
        Featured Works for Our Incredible Clients.
      </h2>

      <div className="grid grid-cols-2 gap-8">
        {/* Left Column */}
        <motion.div
          style={{ y: leftY, willChange: "transform" }}
          className="space-y-8"
        >
          {leftColumn.map((project) => (
            <Card key={project._id} card={project} instanceId={instanceId} />
          ))}
        </motion.div>

        {/* Right Column */}
        <motion.div
          style={{ y: rightY, willChange: "transform" }}
          className="space-y-8"
        >
          {rightColumn.map((project) => (
            <Card key={project._id} card={project} instanceId={instanceId} />
          ))}
        </motion.div>
      </div>
    </div>
  );
}

// Blur straps for hover effect
const blurStraps = Array.from({ length: 10 }).fill(1);

// Animation variants
const blurStrapVars = {
  init: { opacity: 0 },
  animate: { opacity: 1 },
  end: { opacity: 0 },
};

const cardVars = {
  init: { opacity: 0, pointerEvents: "none" },
  animate: { opacity: 1, pointerEvents: "auto" },
  end: { opacity: 0, pointerEvents: "none" },
};

const imageVars = {
  init: { scale: 1 },
  animate: { scale: 1.1 },
  end: { scale: 1 },
};

// Card Component (Desktop)
function Card({ card, instanceId }) {
  const cardRef = useRef();
  const imageUrl = card?.images?.[0]?.url || fallbackCards[0].images[0].url;

  return (
    <div className="overflow-hidden">
      <motion.div
        initial="init"
        whileHover="animate"
        exit="end"
        className="relative overflow-hidden rounded-[32px] h-[440px] flex justify-center items-center"
        data-instance={instanceId}
      >
        {/* Background Image */}
        <motion.img
          variants={imageVars}
          src={imageUrl}
          alt={card.title || "Project"}
          transition={{ duration: 0.5, ease: "easeInOut" }}
          className="absolute top-0 left-0 w-full h-full object-cover"
          loading="lazy"
          onError={(e) => {
            e.target.src = fallbackCards[0].images[0].url;
          }}
        />

        {/* Blur Overlay Grid */}
        <div className="grid grid-cols-10 absolute h-full w-full">
          {blurStraps.map((_, idx) => (
            <motion.div
              variants={blurStrapVars}
              transition={{ duration: 0.3, delay: 0.2, ease: "easeInOut" }}
              key={`${instanceId}-blur-${idx}`}
              style={{
                willChange: "backdrop-filter",
                backdropFilter: "blur(16px)",
              }}
              className="h-full w-full bg-black/5"
            />
          ))}
        </div>

        {/* 3D Interactive Card */}
        <motion.div
          variants={cardVars}
          transition={{ duration: 0.6, delay: 0.1, ease: "easeInOut" }}
          className="w-1/2 h-1/2 relative z-10"
        >
          <InteractiveTravelCard ref={cardRef}>
            <img
              src={imageUrl}
              alt={card.title || "Project"}
              className="h-full w-full object-cover rounded-xl"
              loading="lazy"
              onError={(e) => {
                e.target.src = fallbackCards[0].images[0].url;
              }}
            />
          </InteractiveTravelCard>
        </motion.div>
      </motion.div>

      {/* Card Info */}
      <div className="p-4">
        <h3 className="text-xl font-semibold">{card.title || "Project"}</h3>
        <p className="text-sm text-gray-500">
          {card.category || "Category"} • {card.year || "2024"}
        </p>
        {card.location && (
          <p className="text-xs text-gray-400 mt-1">📍 {card.location}</p>
        )}
      </div>
    </div>
  );
}
