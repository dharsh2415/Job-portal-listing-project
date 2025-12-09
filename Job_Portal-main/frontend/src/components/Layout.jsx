import React, { useState, useMemo, useCallback } from "react";
import { useNavigate, useLocation } from "react-router-dom";

// Color palette
const colors = {
    navy: '#2c3e50',
    navyDark: '#1a252f',
    navyLight: '#34495e',
    sage: '#889b76',
    sageDark: '#6b7d5c',
    sageLight: '#b5cea8',
    sand: '#dfbb9f',
    sandLight: '#f5e6db',
};

// NavItem component to prevent re-renders
const NavItem = React.memo(({ path, isActive, icon, label, navigate }) => {
    const handleClick = useCallback(() => navigate(path), [navigate, path]);

    return (
        <button
            onClick={handleClick}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition ${isActive ? "text-white font-medium" : "text-white/70 hover:text-white hover:bg-white/5"
                }`}
            style={isActive ? { backgroundColor: colors.sage } : undefined}
        >
            {icon}
            {label}
        </button>
    );
});

// Icon components
const Icons = {
    dashboard: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
        </svg>
    ),
    jobs: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
        </svg>
    ),
    applications: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
    ),
    saved: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
        </svg>
    ),
    post: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
        </svg>
    ),
    myJobs: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
        </svg>
    ),
    profile: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
        </svg>
    ),
    home: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
        </svg>
    ),
    logout: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
        </svg>
    ),
    external: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
        </svg>
    ),
};

export default function Layout({ children }) {
    const navigate = useNavigate();
    const location = useLocation();

    // Initialize user directly from localStorage to prevent flicker
    const user = useMemo(() => {
        const token = localStorage.getItem("token");
        const storedUser = JSON.parse(localStorage.getItem("user") || "{}");
        if (token && storedUser.email) {
            return storedUser;
        }
        return null;
    }, []);

    const pathname = location.pathname;

    const isActive = useCallback((path) => pathname === path, [pathname]);
    const isActivePath = useCallback((path) => pathname === path || pathname.startsWith(path + "/"), [pathname]);

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login");
    };

    if (!user) {
        return <div className="min-h-screen bg-gray-50">{children}</div>;
    }

    const isJobSeeker = user.userType === "jobseeker";

    // Navigation items based on user type - memoized to prevent flickering
    const navItems = useMemo(() => isJobSeeker ? [
        { path: "/dashboard", label: "Overview", icon: Icons.dashboard },
        { path: "/jobs", label: "Browse Jobs", icon: Icons.jobs, isPath: true },
        { path: "/external-jobs", label: "External Jobs", icon: Icons.external },
        { path: "/my-applications", label: "My Applications", icon: Icons.applications },
        { path: "/saved-jobs", label: "Saved Jobs", icon: Icons.saved },
        { path: "/profile", label: "Profile", icon: Icons.profile },
    ] : [
        { path: "/dashboard", label: "Overview", icon: Icons.dashboard },
        { path: "/post-job", label: "Post a Job", icon: Icons.post },
        { path: "/my-jobs", label: "My Jobs", icon: Icons.myJobs, isPath: true, includesApplicants: true },
        { path: "/external-jobs", label: "External Jobs", icon: Icons.external },
        { path: "/profile", label: "Profile", icon: Icons.profile },
    ], [isJobSeeker]);

    return (
        <div className="min-h-screen bg-gray-50">
            <div className="flex">
                {/* Dark Sidebar */}
                <aside
                    className="w-64 min-h-screen hidden lg:block fixed left-0 top-0"
                    style={{ backgroundColor: colors.navy }}
                >
                    <div className="p-6 h-screen flex flex-col">
                        {/* Logo */}
                        <div className="mb-6">
                            <h1
                                className="text-2xl font-bold text-white cursor-pointer"
                                onClick={() => navigate("/")}
                            >
                                Job Portal
                            </h1>
                        </div>

                        {/* User Profile */}
                        <div className="flex items-center gap-3 mb-8 pb-6 border-b border-white/10">
                            <div
                                className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-lg"
                                style={{ backgroundColor: colors.sage }}
                            >
                                {user.firstName?.charAt(0)}{user.lastName?.charAt(0)}
                            </div>
                            <div>
                                <h3 className="font-semibold text-white">{user.firstName} {user.lastName}</h3>
                                <p className="text-sm text-white/60 truncate max-w-[140px]">{user.email}</p>
                            </div>
                        </div>

                        {/* Navigation */}
                        <nav className="space-y-1 flex-1">
                            {navItems.map((item) => {
                                const active = item.isPath
                                    ? (item.includesApplicants
                                        ? isActivePath(item.path) || pathname.includes("/applicants")
                                        : isActivePath(item.path))
                                    : isActive(item.path);

                                return (
                                    <NavItem
                                        key={item.path}
                                        path={item.path}
                                        navigate={navigate}
                                        isActive={active}
                                        icon={item.icon}
                                        label={item.label}
                                    />
                                );
                            })}
                        </nav>

                        {/* Bottom section */}
                        <div className="pt-6 border-t border-white/10">
                            <button
                                onClick={() => navigate("/")}
                                className="w-full flex items-center gap-3 px-4 py-3 text-white/70 hover:text-white hover:bg-white/5 rounded-lg mb-2 transition"
                            >
                                {Icons.home}
                                Home
                            </button>
                            <button
                                onClick={handleLogout}
                                className="w-full flex items-center gap-3 px-4 py-3 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition"
                            >
                                {Icons.logout}
                                Logout
                            </button>
                        </div>
                    </div>
                </aside>

                {/* Mobile Header */}
                <div
                    className="lg:hidden fixed top-0 left-0 right-0 z-50 px-4 py-3"
                    style={{ backgroundColor: colors.navy }}
                >
                    <div className="flex items-center justify-between">
                        <h1 className="text-xl font-bold text-white">Job Portal</h1>
                        <div className="flex items-center gap-4">
                            <span className="text-sm text-white/70">Hi, {user.firstName}</span>
                            <button
                                onClick={handleLogout}
                                className="text-red-400 text-sm font-medium"
                            >
                                Logout
                            </button>
                        </div>
                    </div>
                    {/* Mobile Navigation */}
                    <div className="flex gap-2 mt-3 overflow-x-auto pb-2">
                        {navItems.map((item) => {
                            const active = item.isPath
                                ? (item.includesApplicants
                                    ? isActivePath(item.path) || pathname.includes("/applicants")
                                    : isActivePath(item.path))
                                : isActive(item.path);

                            return (
                                <button
                                    key={item.path}
                                    onClick={() => navigate(item.path)}
                                    className={`px-3 py-1.5 rounded-full text-sm whitespace-nowrap transition ${active ? "text-white" : "text-white/70"
                                        }`}
                                    style={{ backgroundColor: active ? colors.sage : 'rgba(255,255,255,0.1)' }}
                                >
                                    {item.label === "Overview" ? "Dashboard" : item.label}
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Main Content */}
                <main className="flex-1 lg:ml-64 min-h-screen bg-gray-50">
                    <div className="lg:p-0 pt-28 lg:pt-0">
                        {children}
                    </div>
                </main>
            </div>
        </div>
    );
}
