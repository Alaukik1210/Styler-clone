import React, { useState, useEffect, useCallback } from "react";
import { useAuth } from "../../../context/AuthContext";
import { v4 as uuidv4 } from "uuid";

export const IndustryManagement = () => {
  const { getIndustry, createOrUpdateIndustry, deleteIndustry } = useAuth();

  const [industries, setIndustries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingIndustry, setEditingIndustry] = useState(null); // null = list mode
  const [errors, setErrors] = useState({});

  // Fetch all industries
  const fetchIndustries = useCallback(async () => {
    setLoading(true);
    try {
      const response = await getIndustry();
      setIndustries(response.data.industries || []);
    } catch (err) {
      console.error("Failed to fetch industries", err);
      setIndustries([]);
    } finally {
      setLoading(false);
    }
  }, [getIndustry]);

  useEffect(() => {
    fetchIndustries();
  }, [fetchIndustries]);

  const handleCreate = () => {
    setEditingIndustry({
      _id: null,
      category: "", // <-- ADD THIS
      coverPhoto: null,
      coverPhotoPreview: null,
      mainSection: {
        image: null,
        imagePreview: null,
        description: "",
      },
      featureSections: [
        {
          id: uuidv4(),
          image: null,
          imagePreview: null,
          bulletPoints: [""],
          layout: "imageLeft",
        },
      ],
    });
  };

  const handleEdit = (industry) => {
    const enrichedFeatures = industry.featureSections.map((f) => ({
      ...f,
      id: f.id || uuidv4(),
      imagePreview: f.image?.url || null,
    }));

    setEditingIndustry({
      ...industry,
      category: industry.category || "", // <-- ADD THIS
      coverPhotoPreview: industry.coverPhoto?.url || null,
      mainSection: {
        ...industry.mainSection,
        imagePreview: industry.mainSection.image?.url || null,
      },
      featureSections: enrichedFeatures,
    });
  };
  const handleCategoryChange = (e) => {
    setEditingIndustry((prev) => ({
      ...prev,
      category: e.target.value,
    }));
  };
  const handleDelete = async (id) => {
    if (!confirm("Are you sure you want to delete this industry entry?"))
      return;
    try {
      await deleteIndustry(id);
      fetchIndustries();
    } catch (err) {
      alert("Failed to delete industry.");
    }
  };

  // --- Form Handlers ---
  const validateForm = (data) => {
    const errs = {};
    if (!data.category.trim()) {
      errs.category = "Industry category is required";
    }
    if (!data.mainSection.description.trim()) {
      errs.mainDescription = "Main description is required";
    }
    data.featureSections.forEach((f, i) => {
      f.bulletPoints.forEach((p, pi) => {
        if (p.trim() && p.trim().length < 3) {
          errs[`feature${i}Point${pi}`] =
            "Bullet point must be at least 3 characters";
        }
      });
    });
    return errs;
  };
  const handleCoverPhotoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setEditingIndustry((prev) => ({
        ...prev,
        coverPhoto: file,
        coverPhotoPreview: URL.createObjectURL(file),
      }));
    }
  };

  const handleMainImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setEditingIndustry((prev) => ({
        ...prev,
        mainSection: {
          ...prev.mainSection,
          image: file,
          imagePreview: URL.createObjectURL(file),
        },
      }));
    }
  };

  const handleMainDescriptionChange = (e) => {
    setEditingIndustry((prev) => ({
      ...prev,
      mainSection: {
        ...prev.mainSection,
        description: e.target.value,
      },
    }));
  };

  const handleFeatureImageChange = (sectionId, e) => {
    const file = e.target.files[0];
    if (file) {
      setEditingIndustry((prev) => ({
        ...prev,
        featureSections: prev.featureSections.map((s) =>
          s.id === sectionId
            ? { ...s, image: file, imagePreview: URL.createObjectURL(file) }
            : s
        ),
      }));
    }
  };

  const handleBulletPointChange = (sectionId, index, value) => {
    setEditingIndustry((prev) => ({
      ...prev,
      featureSections: prev.featureSections.map((s) =>
        s.id === sectionId
          ? {
              ...s,
              bulletPoints: s.bulletPoints.map((p, i) =>
                i === index ? value : p
              ),
            }
          : s
      ),
    }));
  };

  const addBulletPoint = (sectionId) => {
    setEditingIndustry((prev) => ({
      ...prev,
      featureSections: prev.featureSections.map((s) =>
        s.id === sectionId ? { ...s, bulletPoints: [...s.bulletPoints, ""] } : s
      ),
    }));
  };

  const removeBulletPoint = (sectionId, index) => {
    setEditingIndustry((prev) => ({
      ...prev,
      featureSections: prev.featureSections.map((s) =>
        s.id === sectionId
          ? { ...s, bulletPoints: s.bulletPoints.filter((_, i) => i !== index) }
          : s
      ),
    }));
  };

  const addFeatureSection = () => {
    setEditingIndustry((prev) => ({
      ...prev,
      featureSections: [
        ...prev.featureSections,
        {
          id: uuidv4(),
          image: null,
          imagePreview: null,
          bulletPoints: [""],
          layout: "imageLeft",
        },
      ],
    }));
  };

  const removeFeatureSection = (sectionId) => {
    if (editingIndustry.featureSections.length > 1) {
      setEditingIndustry((prev) => ({
        ...prev,
        featureSections: prev.featureSections.filter((s) => s.id !== sectionId),
      }));
    }
  };

  const toggleLayout = (sectionId) => {
    setEditingIndustry((prev) => ({
      ...prev,
      featureSections: prev.featureSections.map((s) =>
        s.id === sectionId
          ? {
              ...s,
              layout: s.layout === "imageLeft" ? "imageRight" : "imageLeft",
            }
          : s
      ),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validateForm(editingIndustry);
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    setIsSubmitting(true);
    const formData = new FormData();

    if (editingIndustry._id) {
      formData.append("_id", editingIndustry._id);
    }

    formData.append("category", editingIndustry.category); // <-- ADD THIS

    if (editingIndustry.coverPhoto)
      formData.append("coverPhoto", editingIndustry.coverPhoto);
    if (editingIndustry.mainSection.image)
      formData.append("mainImage", editingIndustry.mainSection.image);

    const main = { ...editingIndustry.mainSection };
    delete main.image;
    delete main.imagePreview;
    formData.append("mainSection", JSON.stringify(main));

    const features = editingIndustry.featureSections.map(
      ({ image, imagePreview, ...rest }) => rest
    );
    formData.append("featureSections", JSON.stringify(features));

    editingIndustry.featureSections.forEach((f) => {
      if (f.image instanceof File) formData.append("featureImages", f.image);
    });

    try {
      await createOrUpdateIndustry(formData);
      setEditingIndustry(null);
      setErrors({});
      fetchIndustries();
    } catch (err) {
      alert("Failed to save industry data. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    setEditingIndustry(null);
    setErrors({});
  };

  // --- Cleanup preview URLs ---
  useEffect(() => {
    return () => {
      if (editingIndustry?.coverPhotoPreview)
        URL.revokeObjectURL(editingIndustry.coverPhotoPreview);
      if (editingIndustry?.mainSection.imagePreview)
        URL.revokeObjectURL(editingIndustry.mainSection.imagePreview);
      editingIndustry?.featureSections.forEach((f) => {
        if (f.imagePreview) URL.revokeObjectURL(f.imagePreview);
      });
    };
  }, [editingIndustry]);

  // --- Render: Form View ---
  if (editingIndustry) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-4 md:p-6">
        <div className="max-w-7xl mx-auto">
          <div className="mt-4 md:mt-8 text-center sticky top-4 z-10">
            <button
              onClick={handleSubmit}
              disabled={isSubmitting}
              className={`bg-gradient-to-r from-green-500 to-blue-600 hover:from-green-600 hover:to-blue-700 text-white font-semibold py-3 md:py-4 px-8 md:px-12 rounded-2xl shadow-2xl transform hover:scale-105 transition-all duration-200 ${
                isSubmitting ? "opacity-75 cursor-not-allowed" : ""
              }`}
            >
              {isSubmitting
                ? "Saving..."
                : editingIndustry._id
                ? "Update Industry"
                : "Create Industry"}
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Cover Photo */}
            <div className="bg-white rounded-2xl shadow-xl p-6 mb-8 border border-gray-200">
              <h2 className="text-2xl font-semibold text-gray-800 mb-4">
                Cover Photo
              </h2>
              <div className="space-y-4">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <label className="block text-sm font-medium text-gray-700">
                    Upload Cover Photo
                  </label>
                  <label
                    htmlFor="coverPhoto"
                    className="cursor-pointer bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg"
                  >
                    Choose File
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleCoverPhotoChange}
                      className="hidden"
                      id="coverPhoto"
                    />
                  </label>
                </div>
                {editingIndustry.coverPhotoPreview ? (
                  <div className="relative group">
                    <img
                      src={editingIndustry.coverPhotoPreview}
                      alt="Cover"
                      className="w-full h-64 object-cover rounded-xl shadow-md"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setEditingIndustry((prev) => ({
                          ...prev,
                          coverPhoto: null,
                          coverPhotoPreview: null,
                        }));
                      }}
                      className="absolute top-2 right-2 bg-red-500 text-white p-2 rounded-full opacity-0 group-hover:opacity-100"
                    >
                      ✕
                    </button>
                  </div>
                ) : (
                  <div className="border-2 border-dashed border-gray-300 rounded-xl h-64 flex items-center justify-center bg-gray-50">
                    <p className="text-gray-500">No cover photo selected</p>
                  </div>
                )}
              </div>

              {/* Industry Category */}
              <div className="bg-white rounded-2xl shadow-xl p-6 mb-8 border border-gray-200">
                <h2 className="text-2xl font-semibold text-gray-800 mb-4">
                  Industry Category
                </h2>
                <div className="space-y-4">
                  <label className="block text-sm font-medium text-gray-700">
                    Category *
                  </label>
                  <input
                    type="text"
                    value={editingIndustry.category}
                    onChange={handleCategoryChange}
                    placeholder="e.g., Healthcare, Technology, Manufacturing..."
                    className={`w-full p-3 border rounded-xl ${
                      errors.category ? "border-red-500" : "border-gray-300"
                    }`}
                  />
                  {errors.category && (
                    <p className="text-red-500 text-sm">{errors.category}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Main Section */}
            <div className="bg-white rounded-2xl shadow-xl p-6 mb-8 border border-gray-200">
              <h2 className="text-2xl font-semibold text-gray-800 mb-4">
                Main Section
              </h2>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="space-y-4">
                  <label className="block text-sm font-medium text-gray-700">
                    Section Image
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleMainImageChange}
                    className="hidden"
                    id="mainImage"
                  />
                  <label
                    htmlFor="mainImage"
                    className="cursor-pointer bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg inline-block"
                  >
                    Upload Image
                  </label>
                  {editingIndustry.mainSection.imagePreview ? (
                    <div className="relative group mt-2">
                      <img
                        src={editingIndustry.mainSection.imagePreview}
                        alt="Main"
                        className="w-full h-64 object-cover rounded-xl"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setEditingIndustry((prev) => ({
                            ...prev,
                            mainSection: {
                              ...prev.mainSection,
                              image: null,
                              imagePreview: null,
                            },
                          }))
                        }
                        className="absolute top-2 right-2 bg-red-500 text-white p-2 rounded-full opacity-0 group-hover:opacity-100"
                      >
                        ✕
                      </button>
                    </div>
                  ) : (
                    <div className="border-2 border-dashed mt-2 h-64 flex items-center justify-center bg-gray-50">
                      <p className="text-gray-500">No image selected</p>
                    </div>
                  )}
                </div>
                <div className="space-y-4">
                  <label className="block text-sm font-medium text-gray-700">
                    Description *
                  </label>
                  <textarea
                    value={editingIndustry.mainSection.description}
                    onChange={handleMainDescriptionChange}
                    placeholder="Enter main description..."
                    className={`w-full h-64 p-4 border rounded-xl ${
                      errors.mainDescription
                        ? "border-red-500"
                        : "border-gray-300"
                    }`}
                    rows="6"
                  />
                  {errors.mainDescription && (
                    <p className="text-red-500 text-xs">
                      {errors.mainDescription}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Feature Sections */}
            <div className="space-y-6">
              {editingIndustry.featureSections.map((section, i) => (
                <div
                  key={section.id}
                  className="bg-white rounded-2xl shadow-xl p-6 border"
                >
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-xl font-semibold">
                      Feature Section {i + 1}
                    </h3>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => toggleLayout(section.id)}
                        className="text-sm bg-gray-500 text-white px-3 py-1 rounded"
                      >
                        {section.layout === "imageLeft"
                          ? "Image Left"
                          : "Image Right"}
                      </button>
                      {editingIndustry.featureSections.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeFeatureSection(section.id)}
                          className="text-sm bg-red-500 text-white px-3 py-1 rounded"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  </div>

                  <div
                    className={`grid grid-cols-1 lg:grid-cols-2 gap-8 ${
                      section.layout === "imageRight"
                        ? "lg:grid-flow-dense"
                        : ""
                    }`}
                  >
                    <div
                      className={
                        section.layout === "imageRight" ? "lg:col-start-2" : ""
                      }
                    >
                      <label className="block text-sm font-medium mb-2">
                        Feature Image
                      </label>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) =>
                          handleFeatureImageChange(section.id, e)
                        }
                        className="hidden"
                        id={`img-${section.id}`}
                      />
                      <label
                        htmlFor={`img-${section.id}`}
                        className="cursor-pointer bg-blue-500 text-white px-4 py-2 rounded mb-4 inline-block"
                      >
                        Upload Image
                      </label>
                      {section.imagePreview && (
                        <img
                          src={section.imagePreview}
                          alt="Feature"
                          className="w-full h-48 object-cover rounded"
                        />
                      )}
                    </div>

                    <div
                      className={
                        section.layout === "imageRight"
                          ? "lg:col-start-1 lg:row-start-1"
                          : ""
                      }
                    >
                      <label className="block text-sm font-medium mb-3">
                        Bullet Points
                      </label>
                      <div className="space-y-2">
                        {section.bulletPoints.map((p, pi) => (
                          <div key={pi} className="flex items-center gap-2">
                            <input
                              type="text"
                              value={p}
                              onChange={(e) =>
                                handleBulletPointChange(
                                  section.id,
                                  pi,
                                  e.target.value
                                )
                              }
                              className={`flex-1 p-2 border rounded ${
                                errors[`feature${i}Point${pi}`]
                                  ? "border-red-500"
                                  : "border-gray-300"
                              }`}
                            />
                            {section.bulletPoints.length > 1 && (
                              <button
                                type="button"
                                onClick={() =>
                                  removeBulletPoint(section.id, pi)
                                }
                                className="text-red-500"
                              >
                                ✕
                              </button>
                            )}
                          </div>
                        ))}
                        <button
                          type="button"
                          onClick={() => addBulletPoint(section.id)}
                          className="text-sm text-green-600"
                        >
                          + Add Bullet Point
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="text-center">
              <button
                type="button"
                onClick={addFeatureSection}
                className="bg-purple-500 text-white px-4 py-2 rounded-xl"
              >
                + Add Feature Section
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  // --- Render: List View with Cover Photo ---
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-4 md:p-6">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-end mb-4">
          <button
            onClick={handleCreate}
            className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-medium"
          >
            + New Industry Entry
          </button>
        </div>

        {loading ? (
          <p className="text-center text-gray-600">Loading...</p>
        ) : industries.length === 0 ? (
          <p className="text-center text-gray-500">
            No industry entries found.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {industries.map((ind) => (
              <div
                key={ind._id}
                className="bg-white rounded-xl shadow overflow-hidden border hover:shadow-md transition"
              >
                {ind.coverPhoto?.url ? (
                  <div className="h-32 overflow-hidden">
                    <img
                      src={ind.coverPhoto.url}
                      alt="Cover"
                      className="w-full h-full object-cover"
                    />
                  </div>
                ) : (
                  <div className="h-32 bg-gray-100 flex items-center justify-center">
                    <span className="text-gray-400 text-sm">No cover</span>
                  </div>
                )}
                <div className="p-4">
                  {/* Category */}
                  <div className="mb-2">
                    <span className="inline-block bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full font-medium">
                      {ind.category || "Uncategorized"}
                    </span>
                  </div>

                  {/* Description */}
                  <p className="text-sm text-gray-600 line-clamp-3">
                    {ind.mainSection.description || "No description"}
                  </p>

                  {/* Actions */}
                  <div className="mt-3 flex gap-2">
                    <button
                      onClick={() => handleEdit(ind)}
                      className="text-blue-600 text-sm hover:underline"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(ind._id)}
                      className="text-red-600 text-sm hover:underline"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
