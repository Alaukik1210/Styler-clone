import Landing from "./Landing";
import AnimatedText from "./AnimatedText";
import InfiniteImageGrid from "./InfiniteImageGrid";
import Footer from "./Footer";
import ImagesSection from "./ImagesSection";
import DynamicStatsComponent from "./DynamicStatsComponent";
import ContactUs from "./ContactUs";
import PartnersComponent from "./PartnersComponent";
import ParallaxServicesSection from "./ParallaxServicesSection";
import FeaturerdWork from "./Featurerd-Work";

const LandingPage = () => {
  return (
    <>
      {" "}
      <Landing />
      <AnimatedText />
      <InfiniteImageGrid />
      <FeaturerdWork/>
      <ParallaxServicesSection />
      <DynamicStatsComponent/>
      <PartnersComponent />
      <ImagesSection />
    </>
  );
};

export default LandingPage;
