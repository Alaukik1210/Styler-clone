import React, { useEffect, useState } from "react";
import ExpandingImageSection from "./ExpandingImageSection";
import GridZoomAnimation from "./GridZoomAnimation";
import ImagesSection from "./ImagesSection";
import PartnersComponent from "./PartnersComponent";
import OurTeam from "./OurTeam";
import OurPartners from "./OurPartners";
import { useAuth } from "@/context/AuthContext";
import DynamicStatsComponent from "./DynamicStatsComponent";

// Fallback images configuration
const FALLBACK_IMAGES = [
  "https://cdn.prod.website-files.com/689989c2270f878736e77521/6899f66bbac017f6a400b614_Stylized%20Graffiti-Inspired%20Robot.webp",
  "https://cdn.prod.website-files.com/689989c2270f878736e77521/6899f66bdd829a2fb5a6dc35_Fashion%20Portrait%20with%20Vibrant%20Hat.webp",
  "https://cdn.prod.website-files.com/689989c2270f878736e77521/6899f66a24a7a04635323b86_Cheerful%20Young%20Woman%20with%20Colorful%20Attire.webp",
];

const REQUIRED_IMAGES_COUNT = 9;

const About = () => {
  const { getMultiImages } = useAuth();
  const [images, setImages] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isError, setIsError] = useState(false);

  useEffect(() => {
    const fetchAndProcessImages = async () => {
      try {
        setIsLoading(true);
        setIsError(false);

        const response = await getMultiImages();
        const fetchedImages = response?.data?.images || [];

        console.log("📸 Fetched images from API:", fetchedImages);

        // Extract image URLs from API response
        const apiImageUrls = fetchedImages
          .filter((img) => img?.imageUrl) // Filter out invalid entries
          .map((img) => img.imageUrl);

        console.log("🔗 Extracted URLs:", apiImageUrls);

        // Process images based on count
        const processedImages = processImageArray(apiImageUrls);
        setImages(processedImages);
      } catch (error) {
        console.error("❌ Error fetching images:", error);
        setIsError(true);

        // Use fallback images on error
        const fallbackProcessed = processImageArray(FALLBACK_IMAGES);
        setImages(fallbackProcessed);
      } finally {
        setIsLoading(false);
      }
    };

    fetchAndProcessImages();
  }, [getMultiImages]);

  // Helper function to process image array
  const processImageArray = (imageArray) => {
    if (imageArray.length === 0) {
      // No images, use fallback
      return repeatToFill(FALLBACK_IMAGES, REQUIRED_IMAGES_COUNT);
    }

    if (imageArray.length >= REQUIRED_IMAGES_COUNT) {
      // Enough images, use first 9
      return imageArray.slice(0, REQUIRED_IMAGES_COUNT);
    }

    // Not enough images, repeat to fill
    return repeatToFill(imageArray, REQUIRED_IMAGES_COUNT);
  };

  // Helper function to repeat images to fill required count
  const repeatToFill = (sourceArray, targetCount) => {
    const result = [];
    let index = 0;

    for (let i = 0; i < targetCount; i++) {
      result.push(sourceArray[index % sourceArray.length]);
      index++;
    }

    return result;
  };

  return (
    <div className="min-h-screen ">
      {/* Expanding Image Section */}
      <ExpandingImageSection />

      {/* Grid Zoom Animation with Loading State */}
      {isLoading ? (
        <LoadingState />
      ) : (
        <>
          <GridZoomAnimation imageUrls={images} />
          {isError && <ErrorBanner />}
        </>
      )}

      {/* Other Components */}
      <OurPartners />
      <DynamicStatsComponent/>
      <OurTeam />
      <ImagesSection />
    </div>
  );
};

// Loading Component
const LoadingState = () => (
  <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100">
    <div className="text-center">
      <div className="relative">
        <div className="animate-spin rounded-full h-20 w-20 border-t-4 border-b-4 border-blue-500 mx-auto"></div>
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="h-12 w-12 rounded-full bg-blue-100"></div>
        </div>
      </div>
      <p className="mt-6 text-gray-700 text-lg font-medium">
        Loading Gallery...
      </p>
      <p className="mt-2 text-gray-500 text-sm">Fetching amazing images</p>
    </div>
  </div>
);

// Error Banner Component
const ErrorBanner = () => (
  <div className="mx-4 my-4 bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded-r-lg shadow-sm">
    <div className="flex items-center">
      <div className="flex-shrink-0">
        <svg
          className="h-6 w-6 text-yellow-400"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
          />
        </svg>
      </div>
      <div className="ml-3">
        <p className="text-sm font-medium text-yellow-800">
          Images loaded from fallback source
        </p>
        <p className="text-xs text-yellow-700 mt-1">
          API images could not be loaded. Displaying default gallery.
        </p>
      </div>
    </div>
  </div>
);

export default About;
