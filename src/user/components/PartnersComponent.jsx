import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import "./PartnersComponent.css";
import { useAuth } from "@/context/AuthContext";

// Separate PartnerCard component to handle individual card state
const PartnerCard = ({ partner, index }) => {
  const [imageError, setImageError] = useState(false);

  return (
    <div className="partner-card">
      <div className="partner-logo-container">
        {partner.type === "logo" && partner.logo && !imageError ? (
          <>
            <img
              src={partner.logo}
              alt={partner.name}
              className="partner-logo-image"
              onError={() => setImageError(true)}
              loading="lazy"
            />
            <span className="partner-name">{partner.name}</span>
          </>
        ) : (
          <>
            <div className="partner-logo-fallback">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="40"
                height="40"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#666"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                <circle cx="8.5" cy="8.5" r="1.5" />
                <polyline points="21 15 16 10 5 21" />
              </svg>
            </div>
            <span className="partner-name">{partner.name}</span>
          </>
        )}
      </div>
    </div>
  );
};

// Skeleton loading component
const SkeletonCard = () => (
  <div className="partner-card skeleton">
    <div className="partner-logo-container">
      <div className="skeleton-logo"></div>
      <div className="skeleton-text"></div>
    </div>
  </div>
);

const PartnersComponent = () => {
  const [logos, setLogos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { getLogos } = useAuth();

  useEffect(() => {
    const fetchLogos = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await getLogos();

        // Filter only active logos and map to required format
        const activeLogos = response.data.logos
          .filter((logo) => logo.status === "active")
          .map((logo) => ({
            id: logo._id,
            name: logo.companyName,
            logo: logo.logo,
            type: "logo",
          }));

        setLogos(activeLogos);
      } catch (error) {
        console.error("Error fetching logos:", error);
        setError("Failed to load partner logos");
      } finally {
        setLoading(false);
      }
    };

    fetchLogos();
  }, [getLogos]);

  // Fallback/default partners in case API fails
  const fallbackPartners = [
    { id: "fallback-1", name: "Partner 1", type: "text" },
    { id: "fallback-2", name: "Partner 2", type: "text" },
    { id: "fallback-3", name: "Partner 3", type: "text" },
  ];

  const partnersToDisplay = logos.length > 0 ? logos : fallbackPartners;

  if (loading) {
    return (
      <div className="flex justify-center items-center p-4">
        <div className="partners-container">
          <div className="partners-content">
            <div className="partners-header">
              <p className="partners-text">
                We worked with brands across the globe
              </p>
            </div>
            <div className="partners-wrapper">
              <div className="partners-track-static">
                <div className="partners-row">
                  {[...Array(6)].map((_, index) => (
                    <SkeletonCard key={`skeleton-${index}`} />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex justify-center items-center p-4">
      <div className="partners-container">
        <div className="partners-content">
          <div className="partners-header">
            <p className="partners-text">
              We worked with brands across the globe
            </p>
          </div>

          {error && (
            <div className="partners-error">
              <p className="error-text">{error}</p>
            </div>
          )}

          <div className="partners-wrapper">
            <motion.div
              className="partners-track"
              animate={{
                x: ["0%", "-50%"],
              }}
              transition={{
                duration: partnersToDisplay.length * 5,
                repeat: Infinity,
                ease: "linear",
                repeatType: "loop",
              }}
            >
              {/* First set */}
              <div className="partners-row">
                {partnersToDisplay.map((partner, index) => (
                  <PartnerCard
                    key={`first-${partner.id}-${index}`}
                    partner={partner}
                    index={index}
                  />
                ))}
              </div>
              {/* Duplicate set for seamless loop */}
              <div className="partners-row">
                {partnersToDisplay.map((partner, index) => (
                  <PartnerCard
                    key={`duplicate-${partner.id}-${index}`}
                    partner={partner}
                    index={index}
                  />
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PartnersComponent;
