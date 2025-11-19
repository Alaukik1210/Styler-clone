// src/components/AllService.jsx
import React, { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import ServiceCard from "./ServiceCard";

const AllService = () => {
  const { getServices } = useAuth();
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchServices = async () => {
      try {
        setLoading(true);
        const response = await getServices();
        if (response.data?.success && Array.isArray(response.data.services)) {
          setServices(response.data.services);
        } else {
          setError("No services available.");
        }
      } catch (err) {
        console.error("Error fetching services:", err);
        setError("Failed to load services.");
      } finally {
        setLoading(false);
      }
    };

    fetchServices();
  }, [getServices]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-xl text-amber-700 font-serif">
          Curating luxury experiences...
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-red-500 text-lg font-medium">{error}</div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-16">
      <div className="text-center mb-14">
        <h1 className="font-serif text-4xl md:text-5xl font-light text-gray-900 mb-4">
          Our Signature Services
        </h1>
        <div className="w-24 h-px bg-amber-500 mx-auto"></div>
        <p className="text-gray-600 mt-6 max-w-2xl mx-auto font-light italic">
          Impeccably crafted. Uniquely yours.
        </p>
      </div>

      {services.length === 0 ? (
        <div className="text-center text-gray-500 py-12">
          No services to display.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {services.map((service) => (
            <ServiceCard key={service._id} service={service} />
          ))}
        </div>
      )}
    </div>
  );
};

export default AllService;
