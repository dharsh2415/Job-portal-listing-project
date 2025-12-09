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

export default function SavedJobs() {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [savedJobs, setSavedJobs] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const token = localStorage.getItem("token");
        const storedUser = JSON.parse(localStorage.getItem("user") || "{}");

        if (!token) {
            navigate("/login");
            return;
        }

        if (storedUser.userType !== "jobseeker") {
            navigate("/dashboard");
            return;
        }

        setUser(storedUser);
        fetchSavedJobs(storedUser.email, token);
    }, [navigate]);

    const fetchSavedJobs = async (email, token) => {
        try {
            const wishlist = JSON.parse(localStorage.getItem(`wishlist_${email}`) || "[]");

            if (wishlist.length === 0) {
                setSavedJobs([]);
                setLoading(false);
                return;
            }

            // Fetch all jobs and filter by wishlist
            const res = await axios.get(`${API_URL}/jobs`, {
                headers: { Authorization: `Bearer ${token}` },
            });

            const allJobs = res.data.jobs || [];
            const savedJobsList = allJobs.filter(job => wishlist.includes(job._id));
            setSavedJobs(savedJobsList);
        } catch (err) {
            console.error("Error fetching saved jobs:", err);
        } finally {
            setLoading(false);
        }
    };

    const removeFromWishlist = (jobId) => {
        if (!user?.email) return;

        const wishlist = JSON.parse(localStorage.getItem(`wishlist_${user.email}`) || "[]");
        const newWishlist = wishlist.filter(id => id !== jobId);
        localStorage.setItem(`wishlist_${user.email}`, JSON.stringify(newWishlist));

        setSavedJobs(savedJobs.filter(job => job._id !== jobId));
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
                <div className="mb-8">
                    <h1 className="text-2xl font-bold text-gray-900">Saved Jobs</h1>
                    <p className="text-gray-500">Jobs you've saved to review later</p>
                </div>

                {savedJobs.length === 0 ? (
                    <div className="bg-white rounded-xl p-12 text-center border border-gray-200">
                        <svg className="w-16 h-16 mx-auto text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
                        </svg>
                        <h3 className="text-xl font-semibold text-gray-900 mb-2">No saved jobs yet</h3>
                        <p className="text-gray-500 mb-6">
                            Browse jobs and click the bookmark icon to save them for later
                        </p>
                        <button
                            onClick={() => navigate("/jobs")}
                            className="px-6 py-3 text-white rounded-lg font-medium hover:opacity-90 transition"
                            style={{ backgroundColor: colors.navy }}
                        >
                            Browse Jobs
                        </button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {savedJobs.map(job => (
                            <div key={job._id} className="bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-lg transition group">
                                {/* Cover Image */}
                                <div className="h-32 relative" style={{ background: `linear-gradient(135deg, ${colors.navy}, ${colors.sage})` }}>
                                    <img
                                        src={`https://source.unsplash.com/400x200/?office,${job.company.replace(/\s/g, '')}`}
                                        alt="Company"
                                        className="w-full h-full object-cover opacity-70"
                                        onError={(e) => e.target.style.display = 'none'}
                                    />
                                    <button
                                        onClick={() => removeFromWishlist(job._id)}
                                        className="absolute top-3 right-3 w-8 h-8 bg-white rounded-full flex items-center justify-center text-red-500 hover:bg-red-50 transition opacity-0 group-hover:opacity-100"
                                        title="Remove from wishlist"
                                    >
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                        </svg>
                                    </button>
                                </div>

                                {/* Job Info */}
                                <div className="p-5">
                                    <div className="flex items-start justify-between gap-2 mb-3">
                                        <div>
                                            <h3 className="font-semibold text-gray-900 group-hover:text-[#2c3e50] transition">{job.title}</h3>
                                            <p className="text-sm text-gray-500">{job.company}</p>
                                        </div>
                                        <svg className="w-5 h-5 text-red-500" fill="currentColor" viewBox="0 0 24 24">
                                            <path d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
                                        </svg>
                                    </div>

                                    <div className="flex flex-wrap gap-2 mb-4">
                                        <span className="px-2 py-1 rounded text-xs" style={{ backgroundColor: `${colors.sageLight}40`, color: colors.navy }}>{job.location}</span>
                                        <span className="px-2 py-1 rounded text-xs capitalize" style={{ backgroundColor: `${colors.sand}40`, color: '#8b5a2b' }}>{job.jobType}</span>
                                        <span className="px-2 py-1 bg-green-100 text-green-700 rounded text-xs">₹{job.salary}</span>
                                    </div>

                                    <p className="text-sm text-gray-600 line-clamp-2 mb-4">
                                        {job.description.substring(0, 100)}...
                                    </p>

                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => navigate(`/jobs/${job._id}`)}
                                            className="flex-1 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-200 transition"
                                        >
                                            View Details
                                        </button>
                                        <button
                                            onClick={() => navigate(`/jobs/${job._id}`)}
                                            className="flex-1 px-4 py-2 text-white rounded-lg text-sm font-medium hover:opacity-90 transition"
                                            style={{ backgroundColor: colors.navy }}
                                        >
                                            Apply Now
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Stats */}
                {savedJobs.length > 0 && (
                    <div className="mt-8 rounded-xl p-4 flex items-center justify-between" style={{ backgroundColor: `${colors.sageLight}30` }}>
                        <div className="flex items-center gap-3">
                            <svg className="w-6 h-6" style={{ color: colors.sage }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
                            </svg>
                            <span className="font-medium" style={{ color: colors.navy }}>
                                You have {savedJobs.length} saved job{savedJobs.length !== 1 ? 's' : ''}
                            </span>
                        </div>
                        <button
                            onClick={() => navigate("/jobs")}
                            className="text-sm font-medium hover:underline"
                            style={{ color: colors.sage }}
                        >
                            Browse more jobs →
                        </button>
                    </div>
                )}
            </div>
        </Layout>
    );
}
