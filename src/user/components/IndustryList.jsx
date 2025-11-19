// src/components/IndustryList.jsx
import React, { useEffect, useState } from "react";
import IndustryCard from "./IndustryCard";
import { useAuth } from "../../context/AuthContext";

const IndustryList = () => {
  const { getIndustry } = useAuth();
  const [industries, setIndustries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchIndustries = async () => {
      try {
        const response = await getIndustry();
        console.log("Fetched industries:", response.data.industries);
        setIndustries(response.data.industries || []);
      } catch (err) {
        console.error("Failed to fetch industries:", err);
        setError("Failed to load industries");
      } finally {
        setLoading(false);
      }
    };

    fetchIndustries();
  }, [getIndustry]);

  if (loading)
    return <div className="text-center py-10">Loading industries...</div>;
  if (error)
    return <div className="text-center py-10 text-red-500">{error}</div>;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 p-6 py-14 px-6">
      {industries.length > 0 ? (
        industries.map((industry) => (
          <IndustryCard key={industry._id || industry.id} industry={industry} />
        ))
      ) : (
        <p className="col-span-full text-center text-gray-500">
          No industries available.
        </p>
      )}
    </div>
  );
};

export default IndustryList;
