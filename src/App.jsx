import React from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  Outlet,
} from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import Header from "./user/components/Header";
import Footer from "./user/components/Footer";
import LandingPage from "./user/components/LandingPage";
import About from "./user/components/About";
import Contact from "./user/components/Contact";
import AdminLogin from "./pages/AdminLogin";
import AdminDashboard from "./pages/AdminDashboard";

import ScrollToTop from "./components/ScrollToTop";

import Privacy from "./user/components/Privacy";
import Terms from "./user/components/Terms";
import BlogPage from "./user/components/BlogPage";
import AllBlogs from "./user/components/AllBlogs";
import Work from "./user/components/Work";
import SmoothScrollWrapper from "./user/components/SmoothScroll";
import IndustryPage from "./user/components/IndustryPage";
import IndustryList from "./user/components/IndustryList";
import AllService from "./user/components/AllService";
import SingleServicePage from "./user/components/SingleServicePage";
// add vercel deploy now

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-[#00353E]"></div>
      </div>
    );
  }

  return user ? children : <Navigate to="/admin/login" replace />;
};

const LandingPageLayout = () => {
  return (
    <SmoothScrollWrapper>
      <Header />
      <div className=" mt-10">
        <Outlet />
      </div>
      <Footer />
    </SmoothScrollWrapper>
  );
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <ScrollToTop />
        <div className="App">
          <Routes>
            {/* User routes with layout */}
            <Route element={<LandingPageLayout />}>
              <Route path="/" element={<LandingPage />} />
              <Route path="/blog/:id" element={<BlogPage />} />
              <Route path="/about" element={<About />} />
              <Route path="/terms" element={<Terms />} />
              <Route path="/allBlogs" element={<AllBlogs />} />
              <Route path="/privacy" element={<Privacy />} />
              <Route path="/industry/:id" element={<IndustryPage />} />
              <Route path="/industry-list" element={<IndustryList />} />
              <Route path="/service/:id" element={<SingleServicePage />} />
              <Route path="/AllService" element={<AllService />} />
              <Route path="/work" element={<Work />} />
              <Route path="/contact" element={<Contact />} />
            </Route>

            {/* Admin routes */}
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route
              path="/admin/dashboard"
              element={
                <ProtectedRoute>
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />

            {/* Fallback route */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
