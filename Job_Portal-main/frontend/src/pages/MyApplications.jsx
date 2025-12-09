import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import Layout from "../components/Layout";

const API_URL = "http://localhost:5000/api";

// Color palette
const colors = {
  navy: '#2c3e50',
  sage: '#889b76',
  sageLight: '#b5cea8',
  sand: '#dfbb9f',
};

export default function MyApplications() {
  const navigate = useNavigate();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    const token = localStorage.getItem("token");
    const user = JSON.parse(localStorage.getItem("user") || "{}");

    if (!token) {
      navigate("/login");
      return;
    }

    if (user.userType !== "jobseeker") {
      alert("Only job seekers can view applications");
      navigate("/dashboard");
      return;
    }

    fetchApplications();
  }, [navigate]);

  const fetchApplications = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(`${API_URL}/applications/my-applications`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setApplications(res.data.applications || []);
    } catch (err) {
      console.error("Error fetching applications:", err);
      setApplications([]);
    } finally {
      setLoading(false);
    }
  };

  const getStatusConfig = (status) => {
    switch (status) {
      case "pending":
        return { bg: "bg-yellow-50", text: "text-yellow-700", border: "border-yellow-200", icon: "⏳", label: "Under Review" };
      case "accepted":
        return { bg: "bg-green-50", text: "text-green-700", border: "border-green-200", icon: "✓", label: "Accepted" };
      case "rejected":
        return { bg: "bg-red-50", text: "text-red-700", border: "border-red-200", icon: "✗", label: "Not Selected" };
      default:
        return { bg: "bg-gray-50", text: "text-gray-700", border: "border-gray-200", icon: "•", label: status };
    }
  };

  const getRelativeTime = (date) => {
    const now = new Date();
    const applied = new Date(date);
    const diffDays = Math.ceil((now - applied) / (1000 * 60 * 60 * 24));
    if (diffDays === 0) return "Today";
    if (diffDays === 1) return "Yesterday";
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
    return `${Math.floor(diffDays / 30)} months ago`;
  };

  const filteredApplications = applications.filter(app => {
    if (filter === "all") return true;
    return app.status === filter;
  });

  const stats = {
    total: applications.length,
    pending: applications.filter(a => a.status === "pending").length,
    accepted: applications.filter(a => a.status === "accepted").length,
    rejected: applications.filter(a => a.status === "rejected").length,
  };

  if (loading) {
    return (
      <Layout>
        <div className="min-h-screen flex items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-4" style={{ borderColor: colors.sage }}></div>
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
            <h2 className="text-2xl font-bold text-gray-900">My Applications</h2>
            <p className="text-gray-500">Track and manage your job applications</p>
          </div>
          <button
            onClick={() => navigate("/jobs")}
            className="flex items-center gap-2 px-4 py-2 text-white rounded-lg hover:opacity-90 transition"
            style={{ backgroundColor: colors.navy }}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            Find More Jobs
          </button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white rounded-xl p-4 border border-gray-200">
            <p className="text-sm text-gray-500 mb-1">Total Applications</p>
            <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
          </div>
          <div className="bg-yellow-50 rounded-xl p-4 border border-yellow-200">
            <p className="text-sm text-yellow-600 mb-1">Under Review</p>
            <p className="text-2xl font-bold text-yellow-700">{stats.pending}</p>
          </div>
          <div className="bg-green-50 rounded-xl p-4 border border-green-200">
            <p className="text-sm text-green-600 mb-1">Accepted</p>
            <p className="text-2xl font-bold text-green-700">{stats.accepted}</p>
          </div>
          <div className="bg-red-50 rounded-xl p-4 border border-red-200">
            <p className="text-sm text-red-600 mb-1">Not Selected</p>
            <p className="text-2xl font-bold text-red-700">{stats.rejected}</p>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
          {["all", "pending", "accepted", "rejected"].map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition ${filter === status
                ? "text-white"
                : "bg-white text-gray-600 border border-gray-200 hover:bg-gray-50"
                }`}
              style={filter === status ? { backgroundColor: colors.navy } : {}}
            >
              {status === "all" ? "All Applications" : status.charAt(0).toUpperCase() + status.slice(1)}
              {status !== "all" && ` (${stats[status]})`}
            </button>
          ))}
        </div>

        {/* Applications List */}
        {filteredApplications.length === 0 ? (
          <div className="bg-white rounded-xl p-12 text-center border border-gray-200">
            <div className="w-16 h-16 mx-auto mb-4 bg-blue-100 rounded-full flex items-center justify-center">
              <svg className="w-8 h-8 text-[#889b76]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              {filter === "all" ? "No applications yet" : `No ${filter} applications`}
            </h3>
            <p className="text-gray-500 mb-6">
              {filter === "all" ? "Start applying to jobs to track them here" : "No applications match this filter"}
            </p>
            {filter === "all" && (
              <button
                onClick={() => navigate("/jobs")}
                className="px-6 py-3 bg-[#2c3e50] text-white rounded-lg hover:opacity-90 transition"
              >
                Browse Jobs
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {filteredApplications.map((app) => {
              const statusConfig = getStatusConfig(app.status);
              return (
                <div
                  key={app._id}
                  className={`bg-white rounded-xl border border-gray-200 hover:shadow-lg transition-all duration-200 overflow-hidden`}
                >
                  <div className="p-5">
                    <div className="flex items-start gap-4">
                      {/* Company Logo */}
                      <div className="w-14 h-14 bg-gradient-to-br from-[#2c3e50] to-[#889b76] rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-md flex-shrink-0">
                        {app.job?.company?.charAt(0).toUpperCase() || "C"}
                      </div>

                      {/* Job Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <h3 className="font-semibold text-gray-900 text-lg">{app.job?.title || "Job Title"}</h3>
                            <p className="text-gray-500">{app.job?.company || "Company Name"}</p>
                          </div>
                          <span className={`px-3 py-1.5 ${statusConfig.bg} ${statusConfig.text} ${statusConfig.border} border rounded-full text-sm font-medium flex items-center gap-1.5`}>
                            <span>{statusConfig.icon}</span>
                            {statusConfig.label}
                          </span>
                        </div>

                        {/* Tags */}
                        <div className="flex flex-wrap gap-2 mt-3">
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-blue-50 text-blue-700 rounded-full text-xs font-medium">
                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                            </svg>
                            {app.job?.location || "Location"}
                          </span>
                          <span className="px-2.5 py-1 bg-purple-50 text-purple-700 rounded-full text-xs font-medium capitalize">
                            {app.job?.jobType || "Job Type"}
                          </span>
                          <span className="px-2.5 py-1 bg-green-50 text-green-700 rounded-full text-xs font-medium">
                            ₹{app.job?.salary || "Salary"}/mo
                          </span>
                        </div>

                        {/* Footer */}
                        <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-100">
                          <span className="text-sm text-gray-500 flex items-center gap-1">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            Applied {getRelativeTime(app.createdAt)}
                          </span>
                          <button
                            onClick={() => navigate(`/jobs/${app.job?._id}`)}
                            className="px-4 py-2 text-sm font-medium text-[#889b76] hover:bg-[#b5cea8]/20 rounded-lg transition"
                          >
                            View Job →
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </Layout>
  );
}
