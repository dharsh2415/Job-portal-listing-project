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

// Source colors for badges
const sourceColors = {
    indeed: { bg: '#2164f3', text: '#ffffff' },
    linkedin: { bg: '#0077b5', text: '#ffffff' },
    internshala: { bg: '#00a5ec', text: '#ffffff' },
    google: { bg: '#34a853', text: '#ffffff' },
    glassdoor: { bg: '#0caa41', text: '#ffffff' },
};

export default function ExternalJobs() {
    const navigate = useNavigate();
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState(null);
    const [searchTerm, setSearchTerm] = useState("");
    const [filterLocation, setFilterLocation] = useState("");
    const [filterType, setFilterType] = useState("");
    const [filterSource, setFilterSource] = useState("");
    const [page, setPage] = useState(1);
    const [pagination, setPagination] = useState(null);
    const [refreshing, setRefreshing] = useState(false);
    const [user, setUser] = useState(null);

    useEffect(() => {
        const token = localStorage.getItem("token");
        const storedUser = JSON.parse(localStorage.getItem("user") || "{}");
        if (!token) {
            navigate("/login");
            return;
        }
        setUser(storedUser);
        fetchJobs();
        fetchStats();
    }, [navigate, page, filterSource, filterType]);

    const fetchJobs = async () => {
        try {
            setLoading(true);
            const token = localStorage.getItem("token");
            const params = new URLSearchParams({
                page: page.toString(),
                limit: '20',
            });
            if (filterSource) params.append('source', filterSource);
            if (filterType) params.append('jobType', filterType);
            if (filterLocation) params.append('location', filterLocation);
            if (searchTerm) params.append('search', searchTerm);

            const res = await axios.get(`${API_URL}/external-jobs?${params}`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            setJobs(res.data.jobs || []);
            setPagination(res.data.pagination);
        } catch (err) {
            console.error("Error fetching external jobs:", err);
            setJobs([]);
        } finally {
            setLoading(false);
        }
    };

    const fetchStats = async () => {
        try {
            const token = localStorage.getItem("token");
            const res = await axios.get(`${API_URL}/external-jobs/stats`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            setStats(res.data.stats);
        } catch (err) {
            console.error("Error fetching stats:", err);
        }
    };

    const handleRefresh = async () => {
        if (user?.userType !== 'employer') {
            alert('Only employers can trigger job refresh');
            return;
        }
        try {
            setRefreshing(true);
            const token = localStorage.getItem("token");
            await axios.post(`${API_URL}/external-jobs/refresh`, {}, {
                headers: { Authorization: `Bearer ${token}` },
            });
            alert('Job refresh started! New jobs will appear shortly.');
        } catch (err) {
            console.error("Error refreshing jobs:", err);
            alert('Failed to start job refresh');
        } finally {
            setRefreshing(false);
        }
    };

    const handleSearch = (e) => {
        e.preventDefault();
        setPage(1);
        fetchJobs();
    };

    const getRelativeTime = (date) => {
        if (!date) return "Recently";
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

    const getSourceBadge = (source) => {
        const sourceStyle = sourceColors[source] || { bg: colors.sage, text: '#ffffff' };
        return (
            <span
                className="px-2 py-0.5 rounded text-xs font-bold uppercase tracking-wider"
                style={{ backgroundColor: sourceStyle.bg, color: sourceStyle.text }}
            >
                {source}
            </span>
        );
    };

    if (loading && jobs.length === 0) {
        return (
            <Layout>
                <div className="min-h-screen flex items-center justify-center">
                    <div className="text-center">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-4 mx-auto mb-4" style={{ borderColor: colors.navy }}></div>
                        <p className="text-gray-500">Loading jobs from external sources...</p>
                    </div>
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
                        <h2 className="text-2xl font-bold flex items-center gap-2" style={{ color: colors.navyDark }}>
                            <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
                            </svg>
                            External Job Listings
                        </h2>
                        <p className="text-gray-500">
                            Jobs from Indeed, LinkedIn, Internshala & more
                            {stats?.lastUpdated && (
                                <span className="text-xs ml-2">
                                    • Updated {getRelativeTime(stats.lastUpdated)}
                                </span>
                            )}
                        </p>
                    </div>
                    <div className="flex items-center gap-3">
                        {/* Stats badges */}
                        {stats?.bySource && Object.entries(stats.bySource).map(([source, count]) => (
                            <div key={source} className="hidden md:flex items-center gap-1">
                                {getSourceBadge(source)}
                                <span className="text-xs text-gray-500">{count}</span>
                            </div>
                        ))}
                        {user?.userType === 'employer' && (
                            <button
                                onClick={handleRefresh}
                                disabled={refreshing}
                                className="flex items-center gap-2 px-4 py-2 rounded-lg text-white font-medium transition disabled:opacity-50"
                                style={{ backgroundColor: colors.sage }}
                            >
                                <svg className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                                </svg>
                                {refreshing ? 'Refreshing...' : 'Refresh Jobs'}
                            </button>
                        )}
                    </div>
                </div>

                {/* Search & Filters */}
                <form onSubmit={handleSearch} className="bg-white rounded-xl p-4 mb-6 border border-gray-200 shadow-sm">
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

                        {/* Source Filter */}
                        <div className="lg:w-40">
                            <select
                                value={filterSource}
                                onChange={(e) => { setFilterSource(e.target.value); setPage(1); }}
                                className="w-full px-4 py-3 bg-gray-50 text-gray-900 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:border-transparent appearance-none cursor-pointer"
                            >
                                <option value="">All Sources</option>
                                <option value="indeed">Indeed</option>
                                <option value="linkedin">LinkedIn</option>
                                <option value="internshala">Internshala</option>
                                <option value="google">Google</option>
                            </select>
                        </div>

                        {/* Job Type */}
                        <div className="lg:w-40">
                            <select
                                value={filterType}
                                onChange={(e) => { setFilterType(e.target.value); setPage(1); }}
                                className="w-full px-4 py-3 bg-gray-50 text-gray-900 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:border-transparent appearance-none cursor-pointer"
                            >
                                <option value="">All Types</option>
                                <option value="full-time">Full Time</option>
                                <option value="part-time">Part Time</option>
                                <option value="contract">Contract</option>
                                <option value="internship">Internship</option>
                                <option value="remote">Remote</option>
                            </select>
                        </div>

                        <button
                            type="submit"
                            className="px-6 py-3 text-white font-medium rounded-lg transition"
                            style={{ backgroundColor: colors.navy }}
                        >
                            Search
                        </button>
                    </div>
                </form>

                {/* Jobs Grid */}
                {jobs.length === 0 ? (
                    <div className="bg-white rounded-xl p-12 text-center border border-gray-200">
                        <div className="w-16 h-16 mx-auto mb-4 rounded-full flex items-center justify-center" style={{ backgroundColor: `${colors.sageLight}40` }}>
                            <svg className="w-8 h-8" style={{ color: colors.sage }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
                            </svg>
                        </div>
                        <h3 className="text-xl font-semibold text-gray-900 mb-2">No external jobs available</h3>
                        <p className="text-gray-500 mb-4">External jobs will appear here once the aggregation runs</p>
                        {user?.userType === 'employer' && (
                            <button
                                onClick={handleRefresh}
                                className="px-6 py-2 text-white font-medium rounded-lg"
                                style={{ backgroundColor: colors.navy }}
                            >
                                Fetch Jobs Now
                            </button>
                        )}
                    </div>
                ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                        {jobs.map((job) => (
                            <div
                                key={job._id}
                                className="bg-white rounded-xl border border-gray-200 hover:shadow-lg transition-all duration-200 group overflow-hidden"
                            >
                                <div className="p-5">
                                    {/* Header Row */}
                                    <div className="flex items-start justify-between gap-3 mb-3">
                                        <div className="flex items-center gap-3">
                                            {/* Company Logo */}
                                            {job.companyLogo ? (
                                                <img
                                                    src={job.companyLogo}
                                                    alt={job.company}
                                                    className="w-12 h-12 rounded-xl object-contain bg-gray-50"
                                                    onError={(e) => {
                                                        e.target.onerror = null;
                                                        e.target.src = '';
                                                        e.target.style.display = 'none';
                                                    }}
                                                />
                                            ) : (
                                                <div
                                                    className="w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold text-lg shadow-md"
                                                    style={{ background: `linear-gradient(135deg, ${colors.navy}, ${colors.sage})` }}
                                                >
                                                    {job.company?.charAt(0).toUpperCase()}
                                                </div>
                                            )}
                                            <div>
                                                <h3 className="font-semibold text-gray-900 group-hover:text-opacity-80 transition line-clamp-1">
                                                    {job.title}
                                                </h3>
                                                <p className="text-sm text-gray-500">{job.company}</p>
                                            </div>
                                        </div>
                                        <div className="flex flex-col items-end gap-1">
                                            {getSourceBadge(job.source)}
                                            <span className="text-xs text-gray-400">{getRelativeTime(job.postedDate)}</span>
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
                                            {job.location || 'Remote'}
                                        </span>
                                        <span
                                            className="px-2.5 py-1 rounded-full text-xs font-medium capitalize"
                                            style={{ backgroundColor: `${colors.navy}15`, color: colors.navy }}
                                        >
                                            {job.jobType || 'Unknown'}
                                        </span>
                                        {job.salary && job.salary !== 'Not Specified' && (
                                            <span
                                                className="px-2.5 py-1 rounded-full text-xs font-medium"
                                                style={{ backgroundColor: colors.sandLight, color: '#8B5A2B' }}
                                            >
                                                {job.salary}
                                            </span>
                                        )}
                                    </div>

                                    {/* Description Preview */}
                                    <p className="text-sm text-gray-600 line-clamp-2 mb-4">
                                        {job.description || 'No description available'}
                                    </p>

                                    {/* Footer */}
                                    <div className="flex items-center justify-end pt-3 border-t border-gray-100">
                                        <a
                                            href={job.applyUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="px-4 py-2 text-sm font-medium text-white rounded-lg transition flex items-center gap-2"
                                            style={{ backgroundColor: colors.navy }}
                                            onMouseOver={(e) => e.target.style.backgroundColor = colors.navyDark}
                                            onMouseOut={(e) => e.target.style.backgroundColor = colors.navy}
                                        >
                                            Apply on {job.source.charAt(0).toUpperCase() + job.source.slice(1)}
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                                            </svg>
                                        </a>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Pagination */}
                {pagination && pagination.pages > 1 && (
                    <div className="flex items-center justify-center gap-2 mt-6">
                        <button
                            onClick={() => setPage(p => Math.max(1, p - 1))}
                            disabled={page === 1}
                            className="px-4 py-2 rounded-lg border border-gray-200 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                        >
                            Previous
                        </button>
                        <span className="px-4 py-2 text-gray-600">
                            Page {pagination.page} of {pagination.pages}
                        </span>
                        <button
                            onClick={() => setPage(p => Math.min(pagination.pages, p + 1))}
                            disabled={page === pagination.pages}
                            className="px-4 py-2 rounded-lg border border-gray-200 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                        >
                            Next
                        </button>
                    </div>
                )}

                {/* Results Info */}
                {jobs.length > 0 && pagination && (
                    <div className="mt-4 text-center text-sm text-gray-500">
                        Showing {jobs.length} of {pagination.total} external jobs
                    </div>
                )}
            </div>
        </Layout>
    );
}
