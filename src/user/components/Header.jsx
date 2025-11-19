// src/components/Header.jsx
import { Fragment, useState, useEffect, useRef } from "react";
import { ChevronDown, Menu, X } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { cn } from "@/lib/utils";

export default function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [hoveredDropdown, setHoveredDropdown] = useState(null);
  const { getServices } = useAuth();
  const location = useLocation();
  const timerRef = useRef(null);
  const dropDownRef = useRef(null);

  // Close menus on route change
  useEffect(() => {
    setMobileMenuOpen(false);
    setHoveredDropdown(null);
  }, [location]);

  // Fetch top 2 services for desktop dropdown
  const [topServices, setTopServices] = useState([]);
  const [loadingServices, setLoadingServices] = useState(false);

  useEffect(() => {
    if (hoveredDropdown === "services") {
      const fetchServices = async () => {
        setLoadingServices(true);
        try {
          const response = await getServices();
          if (response.data?.success && Array.isArray(response.data.services)) {
            setTopServices(response.data.services.slice(0, 2));
          }
        } catch (err) {
          console.error("Failed to load services:", err);
        } finally {
          setLoadingServices(false);
        }
      };
      fetchServices();
    }
  }, [hoveredDropdown, getServices]);

  const handleMouseEnter = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setHoveredDropdown("services");
    if (dropDownRef.current) {
      dropDownRef.current.style.transform = "translateY(0%)";
    }
  };

  const handleMouseLeave = () => {
    if (dropDownRef.current) {
      dropDownRef.current.style.transform = "translateY(-100%)";
    }
    timerRef.current = setTimeout(() => setHoveredDropdown(null), 900);
  };

  // Static "All Services" card
  const allServicesCard = {
    _id: "all-services",
    mainService: {
      title: "All Services",
      description: "Explore our full collection of premium offerings",
    },
    coverPhoto: {
      url: "https://res.cloudinary.com/df5vq0eow/image/upload/v1759917306/oi8okqidluymimyhebht.jpg",
    },
  };

  const serviceCards = [...topServices, allServicesCard];

  return (
    <Fragment>
      {/* Desktop Navbar (Centered Pill) */}
      <nav className="text-[#191919] fixed top-4 left-0 w-full z-50 px-4">
        <div className="hidden md:flex items-center justify-center">
          <div className="bg-navbar rounded-full px-8 py-2 shadow-lg backdrop-blur-sm bg-[#E9E9E9E9] w-fit mx-auto">
            <div className="font-inter flex items-center justify-between text-sm space-x-6">
              {/* Left Links */}
              <div className="flex items-center space-x-6">
                <NavbarLink to="/">Home</NavbarLink>
                <NavbarLink to="/about">About</NavbarLink>
                <div
                  className="relative"
                  onMouseEnter={handleMouseEnter}
                  onMouseLeave={handleMouseLeave}
                >
                  <button className="navbar-link text-navbar-text flex items-center gap-1 transition-transform duration-300 hover:-translate-y-1">
                    Services
                    <ChevronDown className="w-4 h-4" />
                  </button>
                </div>
                <NavbarLink
                  to="/AllService"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  All Services
                </NavbarLink>
              </div>

              {/* Logo */}
              <Logo />

              {/* Right Links */}
              <div className="flex items-center space-x-6">
                <NavbarLink to="/Work">Works</NavbarLink>
                <NavbarLink to="/industry-list">Industry</NavbarLink>
                <NavbarLink to="/allBlogs">Blogs</NavbarLink>
                <NavbarLink to="/contact">Contact</NavbarLink>
              </div>
            </div>
          </div>
        </div>

        {/* Mobile Navbar (Logo Left, Menu Right) */}
        <div className="flex items-center justify-between md:hidden px-2 py-3">
          <Logo />
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="text-navbar-text"
          >
            {mobileMenuOpen ? (
              <X className="w-6 h-6" />
            ) : (
              <Menu className="w-6 h-6" />
            )}
          </button>
        </div>

        {/* Mobile Dropdown */}
        {mobileMenuOpen && (
          <div className="md:hidden mt-2 bg-[#E9E9E9] rounded-2xl shadow-lg backdrop-blur-sm px-6 py-4 mx-2">
            <div className="flex flex-col space-y-4 text-center">
              <NavbarLink to="/" onClick={() => setMobileMenuOpen(false)}>
                Home
              </NavbarLink>
              <NavbarLink to="/about" onClick={() => setMobileMenuOpen(false)}>
                About
              </NavbarLink>
              <NavbarLink
                to="/AllService"
                onClick={() => setMobileMenuOpen(false)}
              >
                Services
              </NavbarLink>
              <NavbarLink to="/Work" onClick={() => setMobileMenuOpen(false)}>
                Works
              </NavbarLink>
              <NavbarLink
                to="/contact"
                onClick={() => setMobileMenuOpen(false)}
              >
                Contact
              </NavbarLink>
            </div>
          </div>
        )}
      </nav>

      {/* Desktop Services Dropdown */}
      <div
        ref={dropDownRef}
        className={cn(
          "fixed inset-x-0 top-0 z-40 bg-white shadow-xl transition-transform duration-300 ease-in-out",
          hoveredDropdown === "services"
            ? "translate-y-0 opacity-100 pointer-events-auto"
            : "-translate-y-full opacity-0 pointer-events-none"
        )}
        onMouseEnter={() => hoveredDropdown && handleMouseEnter()}
        onMouseLeave={handleMouseLeave}
      >
        {hoveredDropdown === "services" && (
          <div className="pt-24 pb-12 px-4 sm:px-8">
            <div className="max-w-6xl mx-auto">
              <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 md:grid-cols-3">
                {loadingServices
                  ? Array.from({ length: 3 }).map((_, i) => (
                      <div
                        key={i}
                        className="bg-gray-100 rounded-lg overflow-hidden shadow animate-pulse"
                      >
                        <div className="aspect-video bg-gray-200"></div>
                        <div className="p-5">
                          <div className="h-5 bg-gray-200 rounded w-3/4 mb-3"></div>
                          <div className="h-4 bg-gray-200 rounded w-full"></div>
                        </div>
                      </div>
                    ))
                  : serviceCards.map((item) => {
                      const isAllServices = item._id === "all-services";
                      return (
                        <Link
                          key={item._id}
                          to={
                            isAllServices
                              ? "/AllService"
                              : `/service/${item._id}`
                          }
                          className="group cursor-pointer bg-card rounded-lg overflow-hidden shadow-md hover:shadow-xl transition-all duration-300 transform hover:scale-[1.02] h-full"
                          onClick={() => setHoveredDropdown(null)}
                        >
                          <div className="aspect-video overflow-hidden">
                            {item.coverPhoto?.url ? (
                              <img
                                src={item.coverPhoto.url.trim()}
                                alt={item.mainService?.title || "Service"}
                                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                                onError={(e) => {
                                  e.target.src =
                                    "https://via.placeholder.com/400x250/e0e0e0/999999?text=Service";
                                }}
                              />
                            ) : (
                              <div className="w-full h-full bg-gradient-to-br from-gray-900 to-amber-900/10 flex items-center justify-center">
                                <span className="text-amber-200/60 text-sm text-center px-2">
                                  {item.mainService?.title}
                                </span>
                              </div>
                            )}
                          </div>
                          <div className="p-5">
                            <h3 className="text-lg font-bold text-gray-900 mb-2 group-hover:text-amber-700 transition-colors">
                              {item.mainService?.title}
                            </h3>
                            <p className="text-sm text-gray-600 leading-relaxed">
                              {item.mainService?.description}
                            </p>
                          </div>
                        </Link>
                      );
                    })}
              </div>
            </div>
          </div>
        )}
      </div>
    </Fragment>
  );
}

// --- Subcomponents ---

function Logo() {
  return (
    <Link to="/" className="text-logo text-2xl font-bold flex-shrink-0">
      <svg
        width="25"
        height="30"
        viewBox="0 0 77 76"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M56.3965 10H24.3965V0H56.3965C67.4422 0 76.3965 8.9543 76.3965 20V52H66.3965V20C66.3965 14.4772 61.9193 10 56.3965 10Z"
          fill="#FD291C"
        />
        <path
          d="M20.3965 66H52.3965V76H20.3965C9.35079 76 0.396483 67.0457 0.396484 56L0.396486 24H10.3965L10.3965 56C10.3965 61.5228 14.8736 66 20.3965 66Z"
          fill="#FD291C"
        />
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M58.3965 38C58.3965 49.0457 49.4422 58 38.3965 58C27.3508 58 18.3965 49.0457 18.3965 38C18.3965 26.9543 27.3508 18 38.3965 18C49.4422 18 58.3965 26.9543 58.3965 38ZM48.3965 38C48.3965 43.5229 43.9193 48 38.3965 48C32.8736 48 28.3965 43.5229 28.3965 38C28.3965 32.4772 32.8736 28 38.3965 28C43.9193 28 48.3965 32.4772 48.3965 38Z"
          fill="#FD291C"
        />
      </svg>
    </Link>
  );
}

function NavbarLink({ children, to, onClick }) {
  return (
    <Link
      to={to}
      className="navbar-link text-navbar-text hover:text-navbar-text transition-transform duration-300 hover:-translate-y-1"
      onClick={onClick}
    >
      {children}
    </Link>
  );
}
