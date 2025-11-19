import React, { useState, useEffect, useCallback } from "react";
import { useAuth } from "../../../context/AuthContext";
import { v4 as uuidv4 } from "uuid";

const ServiceManagement = () => {
  const { getServices, createOrUpdateService, deleteService, updateService } =
    useAuth();

  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingService, setEditingService] = useState(null);
  const [errors, setErrors] = useState({});

  // Fetch all services
  const fetchServices = useCallback(async () => {
    setLoading(true);
    try {
      const response = await getServices();
      setServices(response.data.services || []);
    } catch (err) {
      console.error("Failed to fetch services", err);
      setServices([]);
    } finally {
      setLoading(false);
    }
  }, [getServices]);

  useEffect(() => {
    fetchServices();
  }, [fetchServices]);

  // --- Form: Create / Edit ---
  const handleCreate = () => {
    setEditingService({
      _id: null,
      coverPhoto: null,
      coverPhotoPreview: null,
      mainService: {
        image: null,
        imagePreview: null,
        title: "",
        description: "",
        category: "",
        duration: "",
      },
      serviceFeatures: [
        {
          id: uuidv4(),
          image: null,
          imagePreview: null,
          title: "",
          description: "",
          bulletPoints: [""],
          layout: "imageLeft",
        },
      ],
    });
  };

  const handleEdit = (service) => {
    const enrichedFeatures = service.serviceFeatures.map((f) => ({
      ...f,
      id: f.id || uuidv4(),
      imagePreview: f.image?.url || null,
    }));

    setEditingService({
      ...service,
      coverPhotoPreview: service.coverPhoto?.url || null,
      mainService: {
        ...service.mainService,
        imagePreview: service.mainService.image?.url || null,
      },
      serviceFeatures: enrichedFeatures,
    });
  };

  const handleDelete = async (id) => {
    if (!confirm("Are you sure you want to delete this service?")) return;
    try {
      await deleteService(id);
      fetchServices();
    } catch (err) {
      alert("Failed to delete service.");
    }
  };

  // --- Validation & Form Handlers (same as your original logic) ---
  const validateForm = (data) => {
    const errs = {};
    if (!data.mainService.title.trim())
      errs.mainTitle = "Service title is required";
    if (!data.mainService.description.trim())
      errs.mainDescription = "Service description is required";
    data.serviceFeatures.forEach((f, i) => {
      if (!f.title.trim())
        errs[`feature${i}Title`] = "Feature title is required";
      if (!f.description.trim())
        errs[`feature${i}Description`] = "Feature description is required";
      f.bulletPoints.forEach((p, pi) => {
        if (p.trim() && p.trim().length < 3)
          errs[`feature${i}Point${pi}`] =
            "Benefit must be at least 3 characters";
      });
    });
    return errs;
  };

  const handleCoverPhotoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setEditingService((prev) => ({
        ...prev,
        coverPhoto: file,
        coverPhotoPreview: URL.createObjectURL(file),
      }));
    }
  };

  const handleMainServiceChange = (field, value) => {
    setEditingService((prev) => ({
      ...prev,
      mainService: { ...prev.mainService, [field]: value },
    }));
  };

  const handleMainServiceImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setEditingService((prev) => ({
        ...prev,
        mainService: {
          ...prev.mainService,
          image: file,
          imagePreview: URL.createObjectURL(file),
        },
      }));
    }
  };

  const handleFeatureImageChange = (sectionId, e) => {
    const file = e.target.files[0];
    if (file) {
      setEditingService((prev) => ({
        ...prev,
        serviceFeatures: prev.serviceFeatures.map((s) =>
          s.id === sectionId
            ? { ...s, image: file, imagePreview: URL.createObjectURL(file) }
            : s
        ),
      }));
    }
  };

  const handleFeatureSectionChange = (sectionId, field, value) => {
    setEditingService((prev) => ({
      ...prev,
      serviceFeatures: prev.serviceFeatures.map((s) =>
        s.id === sectionId ? { ...s, [field]: value } : s
      ),
    }));
  };

  const handleBulletPointChange = (sectionId, index, value) => {
    setEditingService((prev) => ({
      ...prev,
      serviceFeatures: prev.serviceFeatures.map((s) =>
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
    setEditingService((prev) => ({
      ...prev,
      serviceFeatures: prev.serviceFeatures.map((s) =>
        s.id === sectionId ? { ...s, bulletPoints: [...s.bulletPoints, ""] } : s
      ),
    }));
  };

  const removeBulletPoint = (sectionId, index) => {
    setEditingService((prev) => ({
      ...prev,
      serviceFeatures: prev.serviceFeatures.map((s) =>
        s.id === sectionId
          ? { ...s, bulletPoints: s.bulletPoints.filter((_, i) => i !== index) }
          : s
      ),
    }));
  };

  const addFeatureSection = () => {
    setEditingService((prev) => ({
      ...prev,
      serviceFeatures: [
        ...prev.serviceFeatures,
        {
          id: uuidv4(),
          image: null,
          imagePreview: null,
          title: "",
          description: "",
          bulletPoints: [""],
          layout: "imageLeft",
        },
      ],
    }));
  };

  const removeFeatureSection = (sectionId) => {
    if (editingService.serviceFeatures.length > 1) {
      setEditingService((prev) => ({
        ...prev,
        serviceFeatures: prev.serviceFeatures.filter((s) => s.id !== sectionId),
      }));
    }
  };

  const toggleLayout = (sectionId) => {
    setEditingService((prev) => ({
      ...prev,
      serviceFeatures: prev.serviceFeatures.map((s) =>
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
    const errs = validateForm(editingService);
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    setIsSubmitting(true);
    const formData = new FormData();

    if (editingService.coverPhoto)
      formData.append("coverPhoto", editingService.coverPhoto);
    if (editingService.mainService.image)
      formData.append("mainServiceImage", editingService.mainService.image);

    const main = { ...editingService.mainService };
    delete main.image;
    delete main.imagePreview;
    formData.append("mainService", JSON.stringify(main));

    const features = editingService.serviceFeatures.map(
      ({ image, imagePreview, ...rest }) => rest
    );
    formData.append("serviceFeatures", JSON.stringify(features));

    editingService.serviceFeatures.forEach((f) => {
      if (f.image instanceof File) formData.append("featureImages", f.image);
    });

    try {
      if (editingService._id) {
        await updateService(editingService._id, formData);
      } else {
        await createOrUpdateService(formData);
      }
      setEditingService(null);
      setErrors({});
      fetchServices();
    } catch (err) {
      alert("Failed to save service. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    setEditingService(null);
    setErrors({});
  };

  // --- Cleanup preview URLs ---
  useEffect(() => {
    return () => {
      if (editingService?.coverPhotoPreview)
        URL.revokeObjectURL(editingService.coverPhotoPreview);
      if (editingService?.mainService.imagePreview)
        URL.revokeObjectURL(editingService.mainService.imagePreview);
      editingService?.serviceFeatures.forEach((f) => {
        if (f.imagePreview) URL.revokeObjectURL(f.imagePreview);
      });
    };
  }, [editingService]);

  // --- Render: Form View (reused from your original) ---
  if (editingService) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4 md:p-6">
        <div className="max-w-7xl mx-auto">
          <div className="mt-4 md:mt-8 text-center sticky top-4 z-10">
            <button
              onClick={handleSubmit}
              disabled={isSubmitting}
              className={`bg-gradient-to-r from-green-500 to-blue-600 hover:from-green-600 hover:to-blue-700 text-white font-semibold py-3 md:py-4 px-8 md:px-12 rounded-2xl shadow-2xl transform hover:scale-105 transition-all duration-200 text-base md:text-lg ${
                isSubmitting ? "opacity-75 cursor-not-allowed" : ""
              }`}
            >
              {isSubmitting
                ? "Saving..."
                : editingService._id
                ? "Update Service"
                : "Create Service"}
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Cover Photo */}
            <div className="bg-white rounded-2xl shadow-2xl p-4 md:p-6 mb-6 md:mb-8 border border-gray-200">
              <h2 className="text-xl md:text-2xl font-semibold text-gray-800 mb-3 flex items-center">
                <svg
                  className="w-5 h-5 mr-2 text-blue-500"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                  />
                </svg>
                Service Cover Photo
              </h2>
              <div className="space-y-4">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <label className="block text-sm font-medium text-gray-700">
                    Upload Cover
                  </label>
                  <label
                    htmlFor="coverPhoto"
                    className="cursor-pointer bg-gradient-to-r from-blue-500 to-purple-600 text-white px-4 py-2 rounded-xl shadow-lg"
                  >
                    Choose Cover Photo
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleCoverPhotoChange}
                      className="hidden"
                      id="coverPhoto"
                    />
                  </label>
                </div>
                {editingService.coverPhotoPreview ? (
                  <div className="relative group">
                    <img
                      src={editingService.coverPhotoPreview}
                      alt="Cover"
                      className="w-full h-48 md:h-64 object-cover rounded-xl shadow-lg"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setEditingService((prev) => ({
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
                  <div className="border-2 border-dashed border-gray-300 rounded-xl h-48 flex items-center justify-center bg-gray-50">
                    <p className="text-gray-500">No cover photo selected</p>
                  </div>
                )}
              </div>
            </div>

            {/* Main Service */}
            <div className="bg-white rounded-2xl shadow-2xl p-4 md:p-6 mb-6 md:mb-8 border border-gray-200">
              <h2 className="text-xl md:text-2xl font-semibold text-gray-800 mb-4 flex items-center">
                <svg
                  className="w-5 h-5 mr-2 text-green-500"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                Main Service Details
              </h2>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Service Image
                  </label>
                  <label
                    htmlFor="mainImage"
                    className="cursor-pointer bg-gradient-to-r from-green-500 to-blue-500 text-white px-4 py-2 rounded-xl"
                  >
                    Upload Image
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleMainServiceImageChange}
                      className="hidden"
                      id="mainImage"
                    />
                  </label>
                  {editingService.mainService.imagePreview ? (
                    <div className="relative mt-2">
                      <img
                        src={editingService.mainService.imagePreview}
                        alt="Main"
                        className="w-full h-48 object-cover rounded-xl"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          handleMainServiceChange("image", null) &&
                          handleMainServiceChange("imagePreview", null)
                        }
                        className="absolute top-1 right-1 bg-red-500 text-white p-1 rounded"
                      >
                        ✕
                      </button>
                    </div>
                  ) : (
                    <div className="border-2 border-dashed mt-2 h-48 flex items-center justify-center bg-gray-50">
                      <span className="text-gray-500">No image</span>
                    </div>
                  )}
                </div>
                <div className="space-y-4">
                  <input
                    type="text"
                    value={editingService.mainService.title}
                    onChange={(e) =>
                      handleMainServiceChange("title", e.target.value)
                    }
                    placeholder="Title *"
                    className={`w-full p-3 border rounded-xl ${
                      errors.mainTitle ? "border-red-500" : "border-gray-300"
                    }`}
                  />
                  {errors.mainTitle && (
                    <p className="text-red-500 text-xs">{errors.mainTitle}</p>
                  )}

                  <input
                    type="text"
                    value={editingService.mainService.category}
                    onChange={(e) =>
                      handleMainServiceChange("category", e.target.value)
                    }
                    placeholder="Category"
                    className="w-full p-3 border border-gray-300 rounded-xl"
                  />

                  <input
                    type="text"
                    value={editingService.mainService.duration}
                    onChange={(e) =>
                      handleMainServiceChange("duration", e.target.value)
                    }
                    placeholder="Duration"
                    className="w-full p-3 border border-gray-300 rounded-xl"
                  />

                  <textarea
                    value={editingService.mainService.description}
                    onChange={(e) =>
                      handleMainServiceChange("description", e.target.value)
                    }
                    placeholder="Description *"
                    rows="4"
                    className={`w-full p-3 border rounded-xl ${
                      errors.mainDescription
                        ? "border-red-500"
                        : "border-gray-300"
                    }`}
                  />
                  {errors.mainDescription && (
                    <p className="text-red-500 text-xs">
                      {errors.mainDescription}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Features */}
            <div className="space-y-6 mb-8">
              {editingService.serviceFeatures.map((f, i) => (
                <div
                  key={f.id}
                  className="bg-white rounded-2xl shadow-2xl p-4 border"
                >
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="font-semibold">Feature {i + 1}</h3>
                    <div>
                      <button
                        type="button"
                        onClick={() => toggleLayout(f.id)}
                        className="text-xs text-blue-600 mr-2"
                      >
                        {f.layout === "imageLeft"
                          ? "Image Left"
                          : "Image Right"}
                      </button>
                      {editingService.serviceFeatures.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeFeatureSection(f.id)}
                          className="text-xs text-red-600"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  </div>

                  <div
                    className={`grid grid-cols-1 lg:grid-cols-2 gap-4 ${
                      f.layout === "imageRight" ? "lg:grid-flow-dense" : ""
                    }`}
                  >
                    <div
                      className={
                        f.layout === "imageRight" ? "lg:col-start-2" : ""
                      }
                    >
                      <input
                        type="text"
                        value={f.title}
                        onChange={(e) =>
                          handleFeatureSectionChange(
                            f.id,
                            "title",
                            e.target.value
                          )
                        }
                        placeholder="Feature Title *"
                        className={`w-full p-2 border rounded ${
                          errors[`feature${i}Title`]
                            ? "border-red-500"
                            : "border-gray-300"
                        }`}
                      />
                      {errors[`feature${i}Title`] && (
                        <p className="text-red-500 text-xs">
                          {errors[`feature${i}Title`]}
                        </p>
                      )}

                      <label
                        htmlFor={`img-${f.id}`}
                        className="block mt-2 text-sm text-blue-600 cursor-pointer"
                      >
                        Upload Image
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleFeatureImageChange(f.id, e)}
                          className="hidden"
                          id={`img-${f.id}`}
                        />
                      </label>
                      {f.imagePreview && (
                        <div className="mt-2">
                          <img
                            src={f.imagePreview}
                            alt="Feature"
                            className="w-full h-32 object-cover rounded"
                          />
                        </div>
                      )}
                    </div>

                    <div
                      className={
                        f.layout === "imageRight" ? "lg:col-start-1" : ""
                      }
                    >
                      <textarea
                        value={f.description}
                        onChange={(e) =>
                          handleFeatureSectionChange(
                            f.id,
                            "description",
                            e.target.value
                          )
                        }
                        placeholder="Description *"
                        rows="3"
                        className={`w-full p-2 border rounded ${
                          errors[`feature${i}Description`]
                            ? "border-red-500"
                            : "border-gray-300"
                        }`}
                      />
                      {errors[`feature${i}Description`] && (
                        <p className="text-red-500 text-xs">
                          {errors[`feature${i}Description`]}
                        </p>
                      )}

                      <div className="mt-3">
                        <label className="text-sm font-medium">Benefits</label>
                        {f.bulletPoints.map((p, pi) => (
                          <div key={pi} className="flex items-center mt-1">
                            <input
                              type="text"
                              value={p}
                              onChange={(e) =>
                                handleBulletPointChange(
                                  f.id,
                                  pi,
                                  e.target.value
                                )
                              }
                              className={`flex-1 p-1 border rounded text-sm ${
                                errors[`feature${i}Point${pi}`]
                                  ? "border-red-500"
                                  : "border-gray-300"
                              }`}
                            />
                            {f.bulletPoints.length > 1 && (
                              <button
                                type="button"
                                onClick={() => removeBulletPoint(f.id, pi)}
                                className="ml-2 text-red-500"
                              >
                                ✕
                              </button>
                            )}
                          </div>
                        ))}
                        <button
                          type="button"
                          onClick={() => addBulletPoint(f.id)}
                          className="mt-2 text-xs text-green-600"
                        >
                          + Add Benefit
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
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4 md:p-6">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-gray-800">
            Service Management
          </h1>
          <button
            onClick={handleCreate}
            className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-medium"
          >
            + New Service
          </button>
        </div>

        {loading ? (
          <p className="text-center text-gray-600">Loading services...</p>
        ) : services.length === 0 ? (
          <p className="text-center text-gray-500">
            No services found. Create one to get started.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {services.map((svc) => (
              <div
                key={svc._id}
                className="bg-white rounded-xl shadow-md overflow-hidden border border-gray-200 hover:shadow-lg transition"
              >
                {/* Cover Photo */}
                {svc.coverPhoto?.url ? (
                  <div className="h-32 overflow-hidden">
                    <img
                      src={svc.coverPhoto.url}
                      alt="Cover"
                      className="w-full h-full object-cover"
                    />
                  </div>
                ) : (
                  <div className="h-32 bg-gray-100 flex items-center justify-center">
                    <span className="text-gray-400 text-sm">No cover</span>
                  </div>
                )}

                {/* Content */}
                <div className="p-4">
                  <h3 className="font-bold text-gray-800 line-clamp-1">
                    {svc.mainService.title || "Untitled"}
                  </h3>
                  <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                    {svc.mainService.description || "No description"}
                  </p>
                  <div className="mt-3 flex gap-2">
                    <button
                      onClick={() => handleEdit(svc)}
                      className="text-blue-600 text-sm hover:underline"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(svc._id)}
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

export default ServiceManagement;
