// src/components/CardCarousel.jsx
import { useState, useEffect } from "react";
import "./CardCarousel.css";
import { useAuth } from "@/context/AuthContext";

export default function CardCarousel() {
  const [current, setCurrent] = useState(0);
  const [images, setImages] = useState([
    "https://cdn.prod.website-files.com/689989c2270f878736e77521/6899f66bbac017f6a400b614_Stylized%20Graffiti-Inspired%20Robot.webp",
    "https://cdn.prod.website-files.com/689989c2270f878736e77521/6899f66bdd829a2fb5a6dc35_Fashion%20Portrait%20with%20Vibrant%20Hat.webp",
    "https://cdn.prod.website-files.com/689989c2270f878736e77521/6899f66a24a7a04635323b86_Cheerful%20Young%20Woman%20with%20Colorful%20Attire.webp",
  ]);

  const { getHeroThree } = useAuth();

  useEffect(() => {
    const fetchImages = async () => {
      try {
        const response = await getHeroThree();
        console.log("Fetched hero images:", response.data.cards);

        if (response.data?.success && Array.isArray(response.data.cards)) {
          // ✅ Extract imageUrl and trim whitespace
          const cleanImages = response.data.cards
            .map((card) => card.imageUrl?.trim())
            .filter((url) => url); // Remove null/empty

          if (cleanImages.length > 0) {
            setImages(cleanImages);
          }
        }
      } catch (error) {
        console.error("Failed to fetch hero images:", error);
        // Fallback to default images remains
      }
    };

    fetchImages();
  }, [getHeroThree]);

  // Auto-rotate every 3 seconds
  useEffect(() => {
    if (images.length <= 1) return;

    const interval = setInterval(() => {
      setCurrent((prev) => (prev + 1) % images.length);
    }, 3000);

    return () => clearInterval(interval);
  }, [images.length]);

  return (
    <div className="carousel-container">
      {images.map((img, index) => {
        let position = "card";
        if (index === current) {
          position = "card center";
        } else if (
          images.length > 1 &&
          index === (current + 1) % images.length
        ) {
          position = "card right";
        } else if (
          images.length > 2 &&
          index === (current + 2) % images.length
        ) {
          position = "card left";
        }

        return (
          <div key={index} className={position}>
            <img
              src={img}
              alt={`Slide ${index + 1}`}
              onError={(e) => {
                e.target.style.display = "none";
              }}
            />
          </div>
        );
      })}
    </div>
  );
}
