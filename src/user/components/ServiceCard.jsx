// src/components/ServiceCard.jsx
import React from "react";
import { Link } from "react-router-dom";

const ServiceCard = ({ service }) => {
  const { _id, coverPhoto, mainService, serviceFeatures } = service;

  // Fallback description
  const description =
    mainService?.description ||
    serviceFeatures?.[0]?.description ||
    "Experience our premium service offering";

  return (
    <div className="relative group overflow-hidden rounded-2xl shadow-2xl hover:shadow-3xl transition-all duration-500">
      {/* Glass morphism background */}
      <div className="absolute inset-0 bg-amber-100/5 backdrop-blur-md border border-amber-200/20 rounded-2xl"></div>

      <Link to={`/service/${_id}`} className="relative z-10 block">
        {/* Image Section */}
        <div className="relative h-72 overflow-hidden">
          {coverPhoto?.url ? (
            <img
              src={coverPhoto.url.trim()} // trim in case of whitespace
              alt={mainService?.title || "Service"}
              className="w-full h-full object-cover transform transition-transform duration-700 group-hover:scale-110 brightness-95 group-hover:brightness-100"
              onError={(e) => {
                e.target.style.display = "none";
              }}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-900 to-gray-700">
              <span className="text-amber-200/50 italic text-sm">
                {mainService?.category || "Premium Service"}
              </span>
            </div>
          )}
          {/* Dark gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-gray-900/90 via-gray-900/40 to-transparent"></div>
        </div>

        {/* Content Overlay (Bottom) */}
        <div className="absolute bottom-0 left-0 w-full p-5 text-amber-50">
          <div className="mb-2">
            <h3 className="font-serif text-2xl font-medium mb-1 tracking-wide">
              {mainService?.title || "Luxury Service"}
            </h3>
            <div className="w-12 h-px bg-amber-500 mb-3"></div>
          </div>

          <div className="mt-3">
            <span className="text-xs px-3 py-1.5 rounded-full bg-black/40 backdrop-blur-sm border border-amber-500/30">
              Signature Services
            </span>
          </div>
        </div>

        {/* Heart Icon (Top Right) */}
        <div className="absolute top-4 right-4">
          <button className="p-2.5 rounded-full bg-black/40 backdrop-blur-sm hover:bg-amber-500/20 transition-all border border-amber-500/30 hover:border-amber-400/50">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5 text-amber-300"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
              />
            </svg>
          </button>
        </div>

        {/* Top Accent Bar */}
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-amber-500 to-transparent"></div>
      </Link>
    </div>
  );
};

export default ServiceCard;
