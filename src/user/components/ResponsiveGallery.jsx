import CircularGallery from "./CircularGallery";
import MobileGallery from "./MobileGallery";
import { useIsMobile } from "@/hooks/use-mobile";
// import MobileGallery from "./MobileGallery"; // <-- You’ll add this later

const ResponsiveGallery = () => {
  const isMobile = useIsMobile(768);

  return (
    <>
      {isMobile ? (
        <div className="mobile-gallery-wrapper">
          {/* Place your MobileGallery component here */}
          <CircularGallery />
        </div>
      ) : (
        <div className="desktop-gallery-wrapper">
          <CircularGallery />
        </div>
      )}
    </>
  );
};

export default ResponsiveGallery;
