import Container from "@/components/Container";
import { cn } from "@/lib/utils";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/context/AuthContext";

gsap.registerPlugin(ScrollTrigger);

const FALLBACK_LOGOS = [
  {
    id: "fallback-1",
    name: "Facebook",
    logo: "https://upload.wikimedia.org/wikipedia/commons/5/51/Facebook_f_logo_%282019%29.svg",
  },
  {
    id: "fallback-2",
    name: "LinkedIn",
    logo: "https://upload.wikimedia.org/wikipedia/commons/c/ca/LinkedIn_logo_initials.png",
  },
  {
    id: "fallback-3",
    name: "Instagram",
    logo: "https://upload.wikimedia.org/wikipedia/commons/a/a5/Instagram_icon.png",
  },
  {
    id: "fallback-4",
    name: "Twitter",
    logo: "https://upload.wikimedia.org/wikipedia/commons/6/6f/Logo_of_Twitter.svg",
  },
  {
    id: "fallback-5",
    name: "Dribbble",
    logo: "https://upload.wikimedia.org/wikipedia/commons/f/f3/Dribbble_icon.svg",
  },
  {
    id: "fallback-6",
    name: "Behance",
    logo: "https://upload.wikimedia.org/wikipedia/commons/c/c5/Behance_logo.svg",
  },
  {
    id: "fallback-7",
    name: "GitHub",
    logo: "https://upload.wikimedia.org/wikipedia/commons/9/91/Octicons-mark-github.svg",
  },
];

const FALLBACK_PROJECTS = [
  {
    id: "1",
    title: "Artisan",
    location: "New York, USA",
    category: "Site of the Month",
    year: 2021,
  },
  {
    id: "2",
    title: "Connect",
    location: "London, UK",
    category: "Webby Winner",
    year: 2022,
  },
  {
    id: "3",
    title: "Nova",
    location: "Tokyo, Japan",
    category: "Developer Award",
    year: 2023,
  },
  {
    id: "4",
    title: "Scape",
    location: "Berlin, Germany",
    category: "Best UI Design",
    year: 2024,
  },
  {
    id: "5",
    title: "Cube",
    location: "San Francisco, USA",
    category: "Site of the Day",
    year: 2024,
  },
];

// Logo Card Component
const LogoCard = ({ logo }) => {
  const [imageError, setImageError] = useState(false);

  return (
    <div className="scrollAnimation min-h-16 border border-neutral-800 flex flex-col justify-center items-center rounded-3xl p-6 hover:bg-neutral-900 transition-all duration-300 group mt-12">
      {!imageError && logo?.logo ? (
        <>
          <div className="w-full h-20 flex items-center justify-center mb-2">
            <img
              src={logo.logo}
              alt={logo.name}
              className="max-w-full max-h-full w-auto h-auto object-contain transition-transform duration-300 group-hover:scale-110"
              style={{
                maxWidth: "80px",
                maxHeight: "80px",
                minWidth: "60px",
                minHeight: "60px",
              }}
              onError={() => setImageError(true)}
              loading="lazy"
            />
          </div>
          <span className="text-white font-medium text-sm text-center w-full truncate px-2">
            {logo.name}
          </span>
        </>
      ) : (
        <>
          <div className="w-16 h-16 bg-neutral-700 rounded flex items-center justify-center mb-2">
            <span className="text-2xl font-bold text-neutral-400">
              {logo?.name?.charAt(0) || "?"}
            </span>
          </div>
          <span className="text-white font-medium text-sm text-center">
            {logo?.name || "Partner"}
          </span>
        </>
      )}
    </div>
  );
};

// Loading Skeleton Component
const LoadingSkeleton = () => (
  <div className="scrollAnimation min-h-16 border border-neutral-800 rounded-3xl p-6 animate-pulse bg-neutral-900">
    <div className="flex flex-col items-center justify-center">
      <div className="w-16 h-16 bg-neutral-700 rounded mb-2"></div>
      <div className="w-20 h-3 bg-neutral-700 rounded"></div>
    </div>
  </div>
);

// Project Loading Skeleton
const ProjectLoadingSkeleton = () => (
  <div className="animate-pulse border-b border-white py-5 md:py-8">
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-y-2 max-md:justify-items-center">
      <div className="h-5 bg-neutral-700 rounded w-24"></div>
      <div className="h-5 bg-neutral-700 rounded w-32"></div>
      <div className="h-5 bg-neutral-700 rounded w-28"></div>
      <div className="h-5 bg-neutral-700 rounded w-16"></div>
    </div>
  </div>
);

let partnerInstanceCounter = 0;

export default function OurPartners() {
  const sectionRef = useRef(null);
  const { getLogos, getProjects } = useAuth();
  const [instanceId] = useState(() => `partners-${++partnerInstanceCounter}`);

  // State management for logos
  const [logos, setLogos] = useState([]);
  const [isLoadingLogos, setIsLoadingLogos] = useState(true);
  const [isErrorLogos, setIsErrorLogos] = useState(false);

  // State management for projects
  const [projects, setProjects] = useState([]);
  const [isLoadingProjects, setIsLoadingProjects] = useState(true);
  const [isErrorProjects, setIsErrorProjects] = useState(false);

  // Fetch logos from API
  useEffect(() => {
    const fetchLogos = async () => {
      try {
        setIsLoadingLogos(true);
        setIsErrorLogos(false);

        const response = await getLogos();
        const fetchedLogos = response?.data?.logos || [];

        console.log("🎨 Fetched logos from API:", fetchedLogos);

        const activeLogos = fetchedLogos
          .filter((logo) => logo.status === "active")
          .map((logo) => ({
            id: logo._id,
            name: logo.companyName,
            logo: logo.logo,
          }));

        const needed = 7 - activeLogos.length;
        const finalLogos =
          activeLogos.length >= 7
            ? activeLogos.slice(0, 7)
            : [...activeLogos, ...FALLBACK_LOGOS.slice(0, Math.max(0, needed))];

        setLogos(finalLogos);
      } catch (error) {
        console.error("❌ Error fetching logos:", error);
        setIsErrorLogos(true);
        setLogos(FALLBACK_LOGOS);
      } finally {
        setIsLoadingLogos(false);
      }
    };

    fetchLogos();
  }, [getLogos]);

  // Fetch projects from API
  useEffect(() => {
    const fetchProjects = async () => {
      try {
        setIsLoadingProjects(true);
        setIsErrorProjects(false);

        const response = await getProjects();
        console.log("📁 Fetched projects from API:", response);

        const mappedProjects =
          response?.data?.projects?.map((project) => ({
            id: project.id,
            title: project.title,
            location: project.location,
            category: project.category,
            year: project.year,
            description: project.description,
            scope: project.scope,
            value: project.value,
          })) || [];

        console.log("✅ Mapped projects:", mappedProjects);

        setProjects(
          mappedProjects.length > 0 ? mappedProjects : FALLBACK_PROJECTS
        );
      } catch (error) {
        console.error("❌ Error fetching projects:", error);
        setIsErrorProjects(true);
        setProjects(FALLBACK_PROJECTS);
      } finally {
        setIsLoadingProjects(false);
      }
    };

    fetchProjects();
  }, [getProjects]);

  // GSAP Animations - Scoped and isolated
  useGSAP(
    () => {
      if (!sectionRef.current) return;

      // Kill only this component's ScrollTriggers
      ScrollTrigger.getAll().forEach((st) => {
        if (st.vars.id && st.vars.id.startsWith(instanceId)) {
          st.kill();
        }
      });

      const items = gsap.utils.toArray(".scrollAnimation", sectionRef.current);

      if (items.length === 0) return;

      items.forEach((item) => {
        gsap.set(item, { yPercent: 100, opacity: 0 });
      });

      items.forEach((item, index) => {
        gsap.to(item, {
          yPercent: 0,
          opacity: 1,
          duration: 1.2,
          ease: "power2.out",
          scrollTrigger: {
            id: `${instanceId}-item-${index}`,
            trigger: item,
            start: "top 85%",
            end: "top 50%",
            toggleActions: "play none none none",
            once: true, // Animation plays only once
          },
        });
      });
    },
    { 
      scope: sectionRef, 
      dependencies: [logos, projects, instanceId],
      revertOnUpdate: true // Cleanup on re-render
    }
  );

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      ScrollTrigger.getAll().forEach((st) => {
        if (st.vars.id && st.vars.id.startsWith(instanceId)) {
          st.kill();
        }
      });
    };
  }, [instanceId]);

  return (
    <Container>
      <section
        ref={sectionRef}
        className="bg-black text-white rounded-[2rem] py-[60px] px-8 md:px-[4.5rem] md:py-[120px] relative z-10"
        style={{ 
          isolation: 'isolate', // Creates new stacking context
          position: 'relative'
        }}
      >
        {/* Partners Section */}
        <div className="grid md:grid-cols-[25%_1fr]">
          <div className="flex flex-col gap-3 bg-inherit">
            <h5 className="scrollAnimation text-sm md:text-xl font-normal">
              Global Brands
            </h5>
            <h4 className="scrollAnimation text-3xl md:text-5xl font-medium">
              Our <br /> Partners
            </h4>
            <p className="scrollAnimation text-xs md:text-base">
              We collaborate with bold thinkers, ambitious startups, and
              industry leaders who value design that delivers. Together, we
              build what's next.
            </p>
          </div>

          {/* Logo Grid */}
          <div className="grid grid-cols-1 xs:grid-cols-2 md:grid-cols-4 gap-3 mt-10 grid-rows-[auto] md:grid-rows-[repeat(3,_150px)]">
            {isLoadingLogos ? (
              <>
                <LoadingSkeleton />
                <div className=""></div>
                <LoadingSkeleton />
                <LoadingSkeleton />
                <div className=""></div>
                <LoadingSkeleton />
                <div className=""></div>
                <LoadingSkeleton />
                <LoadingSkeleton />
                <div className=""></div>
                <LoadingSkeleton />
                <div className=""></div>
              </>
            ) : (
              <>
                <LogoCard logo={logos[0]} />
                <div className=""></div>
                <LogoCard logo={logos[1]} />
                <LogoCard logo={logos[2]} />
                <div className=""></div>
                <LogoCard logo={logos[3]} />
                <div className=""></div>
                <LogoCard logo={logos[4]} />
                <LogoCard logo={logos[5]} />
                <div className=""></div>
                <LogoCard logo={logos[6]} />
                <div className=""></div>
              </>
            )}
          </div>
        </div>

        {/* Logo Error Banner */}
        {isErrorLogos && (
          <div className="mt-4 p-3 bg-yellow-900/30 border border-yellow-600/50 rounded-lg">
            <p className="text-yellow-300 text-sm">
              ⚠️ Unable to load custom logos. Displaying default partners.
            </p>
          </div>
        )}

        {/* Projects Section */}
        <div className="mt-[150px] grid md:grid-cols-[25%_1fr]">
          <h5 className="scrollAnimation text-sm md:text-xl">Our Projects</h5>
          <h4 className="scrollAnimation text-2xl mt-4 md:mt-0 md:[text-indent:8rem] [line-height:1.3] md:[line-height:1.1] md:text-5xl max-w-screen-md capitalize font-medium">
            We shape powerful brand narratives that connect meaningfully with
            audiences in every environment.
          </h4>
        </div>

        {/* Projects List */}
        <div className="mt-8 md:mt-12">
          {isLoadingProjects ? (
            <>
              <ProjectLoadingSkeleton />
              <ProjectLoadingSkeleton />
              <ProjectLoadingSkeleton />
              <ProjectLoadingSkeleton />
              <ProjectLoadingSkeleton />
            </>
          ) : (
            projects.map((project, index) => (
              <div
                key={project.id || index}
                className={cn(
                  "scrollAnimation relative px-0 py-5 md:py-8 text-[18px] border-b border-white",
                  "transition-all duration-[500ms] ease-in-out",
                  "hover:text-black md:hover:pl-8",
                  "before:content-[''] before:z-[1] before:absolute before:bg-white before:left-0 before:top-1/2 before:h-full before:w-full before:-translate-y-1/2",
                  "before:scale-y-[0] hover:before:scale-y-[1]",
                  "before:transition-transform before:duration-[500ms] before:ease-in-out"
                )}
              >
                <div className="relative z-[5] text-sm sm:text-base gap-y-2 font-normal grid grid-cols-2 sm:grid-cols-4 max-md:justify-items-center">
                  <h4 className="font-semibold">{project.title}</h4>
                  <h4 className="text-neutral-300">{project.location}</h4>
                  <h4 className="text-neutral-300">{project.category}</h4>
                  <h4 className="font-semibold">{project.year}</h4>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Projects Error Banner */}
        {isErrorProjects && (
          <div className="mt-4 p-3 bg-yellow-900/30 border border-yellow-600/50 rounded-lg">
            <p className="text-yellow-300 text-sm">
              ⚠️ Unable to load projects from API. Displaying sample projects.
            </p>
          </div>
        )}
      </section>
    </Container>
  );
}