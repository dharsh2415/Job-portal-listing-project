import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import Layout from "../components/Layout";

const API_URL = "http://localhost:5000/api";

// Color palette
const colors = {
  navy: '#2c3e50',
  navyDark: '#1a252f',
  sage: '#889b76',
  sageLight: '#b5cea8',
  sand: '#dfbb9f',
  sandLight: '#f5e6db',
};

export default function BrowseJobs() {
  const navigate = useNavigate();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterLocation, setFilterLocation] = useState("");
  const [filterType, setFilterType] = useState("");
  const [user, setUser] = useState(null);
  const [wishlist, setWishlist] = useState([]);

  useEffect(() => {
    const token = localStorage.getItem("token");
    const storedUser = JSON.parse(localStorage.getItem("user") || "{}");
    if (!token) {
      navigate("/login");
      return;
    }
    setUser(storedUser);
    loadWishlist(storedUser.email);
    fetchJobs();
  }, [navigate]);

  const fetchJobs = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(`${API_URL}/jobs`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setJobs(res.data.jobs || []);
    } catch (err) {
      console.error("Error fetching jobs:", err);
      setJobs([]);
    } finally {
      setLoading(false);
    }
  };

  const loadWishlist = (email) => {
    const saved = JSON.parse(localStorage.getItem(`wishlist_${email}`) || "[]");
    setWishlist(saved);
  };

  const toggleWishlist = (jobId) => {
    if (!user?.email) return;

    let newWishlist;
    if (wishlist.includes(jobId)) {
      newWishlist = wishlist.filter(id => id !== jobId);
    } else {
      newWishlist = [...wishlist, jobId];
    }

    localStorage.setItem(`wishlist_${user.email}`, JSON.stringify(newWishlist));
    setWishlist(newWishlist);
  };

  const filteredJobs = jobs.filter((job) => {
    const matchesSearch = job.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      job.company?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesLocation = !filterLocation || job.location?.toLowerCase().includes(filterLocation.toLowerCase());
    const matchesType = !filterType || job.jobType === filterType;
    return matchesSearch && matchesLocation && matchesType;
  });

  const getRelativeTime = (date) => {
    const now = new Date();
    const posted = new Date(date);
    const diffTime = Math.abs(now - posted);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return "Today";
    if (diffDays === 1) return "Yesterday";
    if (diffDays < 7) return `${diffDays}d ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)}w ago`;
    return `${Math.floor(diffDays / 30)}mo ago`;
  };

  if (loading) {
    return (
      <Layout>
        <div className="min-h-screen flex items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-4" style={{ borderColor: colors.navy }}></div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="p-6 lg:p-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-bold" style={{ color: colors.navyDark }}>Find Your Dream Job</h2>
            <p className="text-gray-500">{filteredJobs.length} jobs available</p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate("/saved-jobs")}
              className="flex items-center gap-2 px-4 py-2 rounded-lg transition"
              style={{ color: colors.sage }}
              onMouseOver={(e) => e.target.style.backgroundColor = `${colors.sageLight}40`}
              onMouseOut={(e) => e.target.style.backgroundColor = 'transparent'}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
              </svg>
              Saved ({wishlist.length})
            </button>
          </div>
        </div>

        {/* Search & Filters */}
        <div className="bg-white rounded-xl p-4 mb-6 border border-gray-200 shadow-sm">
          <div className="flex flex-col lg:flex-row gap-4">
            {/* Search */}
            <div className="flex-1 relative">
              <svg className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="text"
                placeholder="Search jobs, companies, keywords..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-gray-50 text-gray-900 placeholder-gray-400 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:border-transparent"
                style={{ '--tw-ring-color': colors.sage }}
              />
            </div>

            {/* Location */}
            <div className="lg:w-48 relative">
              <svg className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              <input
                type="text"
                placeholder="Location"
                value={filterLocation}
                onChange={(e) => setFilterLocation(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-gray-50 text-gray-900 placeholder-gray-400 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:border-transparent"
              />
            </div>

            {/* Job Type */}
            <div className="lg:w-44">
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="w-full px-4 py-3 bg-gray-50 text-gray-900 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:border-transparent appearance-none cursor-pointer"
              >
                <option value="">All Types</option>
                <option value="full-time">Full Time</option>
                <option value="part-time">Part Time</option>
                <option value="contract">Contract</option>
                <option value="internship">Internship</option>
              </select>
            </div>
          </div>
        </div>

        {/* Jobs Grid */}
        {filteredJobs.length === 0 ? (
          <div className="bg-white rounded-xl p-12 text-center border border-gray-200">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full flex items-center justify-center" style={{ backgroundColor: `${colors.sageLight}40` }}>
              <svg className="w-8 h-8" style={{ color: colors.sage }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No jobs found</h3>
            <p className="text-gray-500">Try adjusting your search filters</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {filteredJobs.map((job) => (
              <div
                key={job._id}
                className="bg-white rounded-xl border border-gray-200 hover:shadow-lg transition-all duration-200 group overflow-hidden"
                style={{ '--hover-border': colors.sage }}
              >
                {/* Card Content */}
                <div className="p-5">
                  {/* Header Row */}
                  <div className="flex items-start justify-between gap-3 mb-3">
                    {/* Company Logo */}
                    <div className="flex items-center gap-3">
                      <div
                        className="w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold text-lg shadow-md"
                        style={{ background: `linear-gradient(135deg, ${colors.navy}, ${colors.sage})` }}
                      >
                        {job.company?.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900 group-hover:text-opacity-80 transition">
                          {job.title}
                        </h3>
                        <p className="text-sm text-gray-500">{job.company}</p>
                      </div>
                    </div>

                    {/* Wishlist & Time */}
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-gray-400">{getRelativeTime(job.createdAt)}</span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleWishlist(job._id);
                        }}
                        className="p-1.5 rounded-lg transition"
                        style={{
                          color: wishlist.includes(job._id) ? colors.sand : '#9CA3AF',
                          backgroundColor: wishlist.includes(job._id) ? colors.sandLight : 'transparent'
                        }}
                      >
                        <svg className="w-5 h-5" fill={wishlist.includes(job._id) ? "currentColor" : "none"} stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
                        </svg>
                      </button>
                    </div>
                  </div>

                  {/* Tags */}
                  <div className="flex flex-wrap gap-2 mb-3">
                    <span
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium"
                      style={{ backgroundColor: `${colors.sageLight}40`, color: colors.sage }}
                    >
                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      </svg>
                      {job.location}
                    </span>
                    <span
                      className="px-2.5 py-1 rounded-full text-xs font-medium capitalize"
                      style={{ backgroundColor: `${colors.navy}15`, color: colors.navy }}
                    >
                      {job.jobType}
                    </span>
                    <span
                      className="px-2.5 py-1 rounded-full text-xs font-medium"
                      style={{ backgroundColor: colors.sandLight, color: '#8B5A2B' }}
                    >
                      ₹{job.salary}/mo
                    </span>
                  </div>

                  {/* Description Preview */}
                  <p className="text-sm text-gray-600 line-clamp-2 mb-4">
                    {job.description}
                  </p>

                  {/* Footer */}
                  <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                    <div className="flex items-center gap-4">
                      {job.applicants && (
                        <span className="flex items-center gap-1 text-xs text-gray-500">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                          </svg>
                          {job.applicants.length} applied
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => navigate(`/jobs/${job._id}`)}
                        className="px-4 py-2 text-sm font-medium rounded-lg transition"
                        style={{ color: colors.navy }}
                        onMouseOver={(e) => e.target.style.backgroundColor = `${colors.sageLight}30`}
                        onMouseOut={(e) => e.target.style.backgroundColor = 'transparent'}
                      >
                        Details
                      </button>
                      <button
                        onClick={() => navigate(`/jobs/${job._id}`)}
                        className="px-4 py-2 text-sm font-medium text-white rounded-lg transition"
                        style={{ backgroundColor: colors.navy }}
                        onMouseOver={(e) => e.target.style.backgroundColor = colors.navyDark}
                        onMouseOut={(e) => e.target.style.backgroundColor = colors.navy}
                      >
                        Apply Now
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Results Info */}
        {filteredJobs.length > 0 && (
          <div className="mt-6 text-center text-sm text-gray-500">
            Showing {filteredJobs.length} of {jobs.length} jobs
          </div>
        )}
      </div>
    </Layout>
  );
}
