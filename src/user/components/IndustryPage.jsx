import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import ImagesSection from "./ImagesSection";

const IndustryPage = () => {
  const [industry, setIndustry] = useState(null);
  const [loading, setLoading] = useState(true);
  const { id } = useParams();
  const { getIndustryById } = useAuth();

  useEffect(() => {
    const fetchIndustry = async () => {
      try {
        const response = await getIndustryById(id);
        setIndustry(response.data.industry);
      } catch (error) {
        console.error("Error fetching industry:", error);
        setIndustry(null);
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchIndustry();
  }, [id, getIndustryById]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-blue-50">
        <div className="text-center">
          <div className="relative">
            <div className="w-16 h-16 border-4 border-blue-500 rounded-full animate-spin"></div>
            <div className="absolute inset-0 w-16 h-16 border-4 border-transparent border-t-blue-300 rounded-full animate-spin animation-delay-200"></div>
          </div>
          <p className="mt-6 text-lg text-gray-700 font-medium">
            Crafting your industry experience...
          </p>
        </div>
      </div>
    );
  }

  if (!industry) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-blue-50 px-4">
        <div className="text-center max-w-md p-6 bg-white rounded-2xl shadow-lg">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-red-600 text-2xl">⚠️</span>
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Not Found</h2>
          <p className="text-gray-600">
            The industry you're looking for doesn't exist.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Cover Section */}
      <div className="mb-16">
        <div className="rounded-3xl overflow-hidden shadow-2xl ring-1 ring-black/5">
          {industry.coverPhoto?.url ? (
            <img
              src={industry.coverPhoto.url.trim()}
              alt={`${industry.category} cover`}
              className="w-full h-72 sm:h-96 object-cover"
            />
          ) : (
            <div className="bg-gradient-to-r from-gray-200 to-gray-300 h-72 sm:h-96 flex items-center justify-center">
              <span className="text-gray-500 text-xl font-medium">
                No cover image
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Category Header */}
      <div className="text-center mb-20">
        <h1 className="mt-6 text-4xl md:text-5xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-gray-900 to-gray-700">
          {industry.category || "Industry Overview"}
        </h1>
        <div className="mt-6 w-24 h-1 bg-gradient-to-r from-blue-500 to-indigo-600 mx-auto rounded-full"></div>
      </div>

      {/* Main Section */}
      <section className="mb-28">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-5">
            <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
              <span className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 font-bold">
                1
              </span>
              Industry Overview
            </h2>
            <div className="prose prose-lg max-w-none text-gray-700 leading-relaxed">
              {industry.mainSection?.description ? (
                <p className="text-lg">{industry.mainSection.description}</p>
              ) : (
                <p className="text-gray-500 italic">No overview available.</p>
              )}
            </div>
          </div>

          {industry.mainSection?.image?.url && (
            <div className="rounded-2xl overflow-hidden shadow-xl ring-1 ring-black/10 transform transition-all duration-300 hover:shadow-2xl hover:-translate-y-1">
              <img
                src={industry.mainSection.image.url.trim()}
                alt="Main illustration"
                className="w-full h-auto object-cover aspect-video"
              />
            </div>
          )}
        </div>
      </section>

      {/* Feature Sections */}
      <section className="space-y-24 mb-20">
        <div className="text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            Key Features
          </h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Discover what makes this industry unique and impactful.
          </p>
          <div className="mt-6 w-32 h-1 bg-gradient-to-r from-blue-400 to-indigo-500 mx-auto rounded-full"></div>
        </div>

        {industry.featureSections?.map((section, index) => (
          <div
            key={section._id || index}
            className="fade-in"
            style={{ animationDelay: `${index * 150}ms` }}
          >
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              {/* Text Content */}
              <div
                className={
                  section.layout === "imageLeft" ? "lg:order-2" : "lg:order-1"
                }
              >
                <div className="bg-white/80 backdrop-blur-sm p-7 sm:p-8 rounded-3xl shadow-lg border border-gray-200/70 h-full transition-all duration-300 hover:bg-white">
                  <div className="flex items-start gap-4 mb-5">
                    <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center">
                      <span className="text-white font-bold text-lg">
                        {index + 1}
                      </span>
                    </div>
                    <div>
                      <h3 className="text-2xl font-bold text-gray-900">
                        Feature {index + 1}
                      </h3>
                      <div className="w-16 h-0.5 bg-blue-500 mt-2 rounded-full"></div>
                    </div>
                  </div>
                  <ul className="space-y-4">
                    {section.bulletPoints?.filter((p) => p.trim()).length >
                    0 ? (
                      section.bulletPoints
                        .filter((p) => p.trim())
                        .map((point, i) => (
                          <li key={i} className="flex items-start gap-3">
                            <div className="mt-1.5 w-2 h-2 rounded-full bg-blue-500 flex-shrink-0"></div>
                            <span className="text-gray-700 leading-relaxed text-lg">
                              {point}
                            </span>
                          </li>
                        ))
                    ) : (
                      <li className="text-gray-500 italic">
                        No details provided.
                      </li>
                    )}
                  </ul>
                </div>
              </div>

              {/* Image */}
              {section.image?.url && (
                <div
                  className={
                    section.layout === "imageLeft" ? "lg:order-1" : "lg:order-2"
                  }
                >
                  <div className="rounded-2xl overflow-hidden shadow-xl ring-1 ring-black/10 transform transition-all duration-300 hover:shadow-2xl hover:-translate-y-1">
                    <img
                      src={section.image.url.trim()}
                      alt={`Feature ${index + 1}`}
                      className="w-full h-auto object-cover aspect-video"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}
      </section>
      <div>
        {" "}
        {/* Gallery Section */}
        <ImagesSection />
      </div>
    </div>
  );
};

export default IndustryPage;
