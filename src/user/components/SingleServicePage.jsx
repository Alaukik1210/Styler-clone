// src/pages/SingleServicePage.jsx
import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { motion } from "framer-motion"; // Optional but recommended for polish
import ImagesSection from "./ImagesSection";

const SingleServicePage = () => {
  const { id } = useParams();
  const { getServiceById } = useAuth();
  const [service, setService] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchService = async () => {
      if (!id) return;
      try {
        setLoading(true);
        const response = await getServiceById(id);
        if (response.data?.success && response.data.service) {
          setService(response.data.service);
        } else {
          setError("Service not found.");
        }
      } catch (err) {
        console.error("Error fetching service:", err);
        setError("Unable to load service details.");
      } finally {
        setLoading(false);
      }
    };

    fetchService();
  }, [id, getServiceById]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-amber-700 font-serif text-xl">
          Curating your experience...
        </div>
      </div>
    );
  }

  if (error || !service) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 px-4">
        <div className="text-red-500 text-lg font-medium mb-4">{error}</div>
        <button
          onClick={() => window.history.back()}
          className="text-amber-600 hover:text-amber-800 font-serif underline"
        >
          ← Return to services
        </button>
      </div>
    );
  }

  const { coverPhoto, mainService, serviceFeatures = [] } = service;

  return (
    <div className="bg-gray-50 overflow-x-hidden px-6 py-12">
      {/* Hero Section */}
      <div className="relative">
        <div className="h-[70vh] w-full overflow-hidden">
          {coverPhoto?.url ? (
            <img
              src={coverPhoto.url.trim()}
              alt={mainService?.title}
              className="w-full h-full object-cover brightness-90"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-gray-900 to-amber-900/20 flex items-center justify-center">
              <span className="text-amber-200/60 text-2xl font-serif italic">
                {mainService?.title}
              </span>
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-gray-900/80 via-transparent to-transparent"></div>
        </div>

        {/* Hero Overlay Content */}
        <div className="absolute bottom-0 left-0 w-full p-6 md:p-12 text-amber-50 max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <span className="text-sm font-light tracking-widest uppercase text-amber-300">
              {mainService?.category}
            </span>
            <h1 className="font-serif text-4xl md:text-6xl font-light mt-2 mb-4 leading-tight">
              {mainService?.title}
            </h1>
            <div className="flex items-center gap-4 mb-6">
              <span className="px-4 py-1.5 bg-black/30 backdrop-blur-sm border border-amber-500/30 rounded-full text-sm">
                {mainService?.duration}
              </span>
            </div>
            <p className="max-w-2xl font-light italic text-amber-100/90 text-lg">
              {mainService?.description}
            </p>
          </motion.div>
        </div>
      </div>

      {/* Features Section */}
      <div className="max-w-6xl mx-auto px-4 md:px-8 py-16">
        {serviceFeatures.length > 0 && (
          <div className="space-y-20">
            {serviceFeatures.map((feature, idx) => (
              <motion.div
                key={feature._id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 0.7, delay: idx * 0.1 }}
                className={`flex flex-col ${
                  feature.layout === "imageLeft"
                    ? "md:flex-row"
                    : "md:flex-row-reverse"
                } gap-8 items-center`}
              >
                {/* Image */}
                {mainService?.image?.url && (
                  <div className="flex-1 rounded-2xl overflow-hidden shadow-xl border border-amber-200/10">
                    <img
                      src={mainService.image.url.trim()}
                      alt={feature.title}
                      className="w-full h-80 md:h-96 object-cover"
                    />
                  </div>
                )}

                {/* Content */}
                <div className="flex-1">
                  <div className="mb-4">
                    <h2 className="font-serif text-2xl md:text-3xl font-light text-gray-900 mb-2">
                      {feature.title}
                    </h2>
                    <div className="w-16 h-px bg-amber-500"></div>
                  </div>
                  <p className="text-gray-600 mb-6 leading-relaxed">
                    {feature.description}
                  </p>
                  <ul className="space-y-2">
                    {feature.bulletPoints.map((point, i) => (
                      <li key={i} className="flex items-start">
                        <span className="inline-block w-2 h-2 bg-amber-500 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                        <span className="text-gray-700">{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {/* CTA Section */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="mt-20 text-center"
        >
          <div className="bg-gradient-to-r from-amber-500/10 to-transparent p-0.5 rounded-full inline-block">
            <button className="px-8 py-3 bg-white text-amber-700 font-serif font-medium rounded-full hover:bg-amber-50 transition-all shadow-lg hover:shadow-xl border border-amber-100">
              Book This Experience
            </button>
          </div>
          <p className="mt-4 text-gray-500 text-sm italic">
            Limited availability • Personalized consultation included
          </p>
        </motion.div>
      </div>
      <div>
        <ImagesSection />
      </div>
    </div>
  );
};

export default SingleServicePage;
