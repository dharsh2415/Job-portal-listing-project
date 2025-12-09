import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

export default function Home() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [currentTestimonial, setCurrentTestimonial] = useState(0);

  useEffect(() => {
    const token = localStorage.getItem("token");
    const storedUser = JSON.parse(localStorage.getItem("user") || "{}");
    if (token && storedUser.email) {
      setUser(storedUser);
    }
  }, []);

  // Auto-rotate testimonials
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTestimonial((prev) => (prev + 1) % testimonials.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const testimonials = [
    {
      name: "Sarah Johnson",
      role: "Software Engineer at Google",
      text: "Found my dream job within 2 weeks! The platform made it incredibly easy to connect with top tech companies.",
      avatar: "SJ"
    },
    {
      name: "Michael Chen",
      role: "HR Manager at Microsoft",
      text: "As an employer, I've hired 50+ talented professionals through this platform. The quality of candidates is exceptional.",
      avatar: "MC"
    },
    {
      name: "Emily Rodriguez",
      role: "Product Designer at Spotify",
      text: "The job matching algorithm is spot-on. Every recommendation matched my skills and career goals perfectly.",
      avatar: "ER"
    }
  ];

  const categories = [
    { name: "Technology", icon: "💻", jobs: "2,540+" },
    { name: "Marketing", icon: "📢", jobs: "1,830+" },
    { name: "Finance", icon: "💰", jobs: "1,420+" },
    { name: "Healthcare", icon: "🏥", jobs: "980+" },
    { name: "Design", icon: "🎨", jobs: "1,250+" },
    { name: "Education", icon: "📚", jobs: "760+" }
  ];

  const companies = [
    "Google", "Microsoft", "Amazon", "Apple", "Meta", "Netflix", "Spotify", "Adobe"
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* Navbar */}
      <nav className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex justify-between items-center">
            <div className="text-2xl font-bold text-[#2c3e50]">
              Job Portal
            </div>
            <div className="flex items-center gap-4">
              {user ? (
                <>
                  <span className="text-[#2c3e50] hidden sm:block">Welcome, {user.firstName}</span>
                  <button
                    onClick={() => navigate("/dashboard")}
                    className="px-5 py-2.5 bg-[#2c3e50] rounded-xl text-white font-semibold hover:bg-[#1a252f] transition-all shadow-lg shadow-[#889b76]/25"
                  >
                    Go to Dashboard
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={() => navigate("/login")}
                    className="px-5 py-2.5 text-[#2c3e50] hover:text-[#1a252f] transition font-medium"
                  >
                    Sign In
                  </button>
                  <button
                    onClick={() => navigate("/register")}
                    className="px-5 py-2.5 bg-[#2c3e50] rounded-xl text-white font-semibold hover:bg-[#1a252f] transition-all shadow-lg shadow-[#889b76]/25"
                  >
                    Get Started
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#f8faf7] to-white">
        {/* Animated background elements */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-[#b5cea8] rounded-full blur-3xl opacity-60"></div>
          <div className="absolute top-60 -left-40 w-96 h-96 bg-[#f8faf7] rounded-full blur-3xl opacity-60"></div>
          <div className="absolute bottom-20 right-20 w-64 h-64 bg-[#dfbb9f] rounded-full blur-3xl opacity-40"></div>
        </div>

        <div className="max-w-7xl mx-auto px-6 py-24 relative z-10">
          <div className="text-center max-w-4xl mx-auto">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-[#b5cea8] border border-[#889b76] rounded-full text-[#2c3e50] text-sm mb-8">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
              </span>
              10,000+ jobs available now
            </div>

            <h1 className="text-5xl md:text-7xl font-bold text-gray-900 mb-6 leading-tight">
              Find Your
              <span className="text-[#2c3e50]"> Dream Career </span>
              Today
            </h1>

            <p className="text-xl text-gray-600 mb-10 max-w-2xl mx-auto leading-relaxed">
              Connect with top employers worldwide. Whether you're seeking new opportunities or hiring exceptional talent, we make it happen.
            </p>

            {/* Search Bar */}
            <div className="flex flex-col md:flex-row gap-4 max-w-2xl mx-auto mb-12">
              <div className="flex-1 relative">
                <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <input
                  type="text"
                  placeholder="Job title, keywords, or company"
                  className="w-full pl-12 pr-4 py-4 bg-white border border-gray-300 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-none focus:border-[#889b76] focus:ring-2 focus:ring-[#889b76]/20 transition shadow-sm"
                />
              </div>
              <button
                onClick={() => navigate(user ? "/jobs" : "/register")}
                className="px-8 py-4 bg-[#2c3e50] rounded-xl text-white font-semibold hover:bg-[#1a252f] transition-all shadow-lg shadow-[#889b76]/30 flex items-center justify-center gap-2"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                Search Jobs
              </button>
            </div>

            {/* Quick Stats */}
            <div className="flex flex-wrap justify-center gap-8 md:gap-16">
              <div className="text-center">
                <p className="text-4xl font-bold text-[#2c3e50] mb-1">10K+</p>
                <p className="text-gray-500">Active Jobs</p>
              </div>
              <div className="text-center">
                <p className="text-4xl font-bold text-[#2c3e50] mb-1">5K+</p>
                <p className="text-gray-500">Companies</p>
              </div>
              <div className="text-center">
                <p className="text-4xl font-bold text-[#2c3e50] mb-1">50K+</p>
                <p className="text-gray-500">Job Seekers</p>
              </div>
              <div className="text-center">
                <p className="text-4xl font-bold text-[#2c3e50] mb-1">95%</p>
                <p className="text-gray-500">Success Rate</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Trusted Companies */}
      <section className="py-16 border-y border-gray-100 bg-gray-50">
        <div className="max-w-7xl mx-auto px-6">
          <p className="text-center text-gray-500 mb-8 text-sm uppercase tracking-wider">Trusted by leading companies worldwide</p>
          <div className="flex flex-wrap justify-center items-center gap-8 md:gap-16">
            {companies.map((company, index) => (
              <span key={index} className="text-2xl font-bold text-gray-400 hover:text-[#2c3e50] transition cursor-default">
                {company}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Job Categories */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">Explore by Category</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">Discover opportunities across various industries and find the perfect role that matches your expertise</p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {categories.map((category, index) => (
              <div
                key={index}
                className="group bg-white hover:bg-[#f8faf7] border border-gray-200 hover:border-blue-300 rounded-2xl p-6 text-center cursor-pointer transition-all duration-300 hover:scale-105 hover:shadow-xl hover:shadow-[#889b76]/10"
              >
                <div className="text-4xl mb-3">{category.icon}</div>
                <h3 className="text-gray-900 font-semibold mb-1">{category.name}</h3>
                <p className="text-[#2c3e50] text-sm">{category.jobs} jobs</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-24 bg-gray-50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">How It Works</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">Get started in just 3 simple steps and find your perfect career opportunity</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {/* Step 1 */}
            <div className="relative">
              <div className="bg-white border border-gray-200 rounded-3xl p-8 h-full shadow-sm hover:shadow-lg transition">
                <div className="w-14 h-14 bg-[#2c3e50] rounded-2xl flex items-center justify-center text-white font-bold text-xl mb-6 shadow-lg shadow-[#889b76]/30">
                  1
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-3">Create Profile</h3>
                <p className="text-gray-600">Sign up and build your professional profile. Upload your resume and highlight your skills.</p>
              </div>
              <div className="hidden md:block absolute top-1/2 -right-4 transform -translate-y-1/2">
                <svg className="w-8 h-8 text-[#2c3e50]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </div>

            {/* Step 2 */}
            <div className="relative">
              <div className="bg-white border border-gray-200 rounded-3xl p-8 h-full shadow-sm hover:shadow-lg transition">
                <div className="w-14 h-14 bg-[#2c3e50] rounded-2xl flex items-center justify-center text-white font-bold text-xl mb-6 shadow-lg shadow-[#889b76]/30">
                  2
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-3">Find Jobs</h3>
                <p className="text-gray-600">Browse thousands of job listings or let our smart algorithm match you with perfect opportunities.</p>
              </div>
              <div className="hidden md:block absolute top-1/2 -right-4 transform -translate-y-1/2">
                <svg className="w-8 h-8 text-[#2c3e50]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </div>

            {/* Step 3 */}
            <div>
              <div className="bg-white border border-gray-200 rounded-3xl p-8 h-full shadow-sm hover:shadow-lg transition">
                <div className="w-14 h-14 bg-[#2c3e50] rounded-2xl flex items-center justify-center text-white font-bold text-xl mb-6 shadow-lg shadow-[#889b76]/30">
                  3
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-3">Get Hired</h3>
                <p className="text-gray-600">Apply with one click, track your applications, and land your dream job faster than ever.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <h2 className="text-4xl font-bold text-gray-900 mb-6">Why Choose Our Platform?</h2>
              <p className="text-gray-600 mb-10 text-lg">We provide the tools and connections you need to accelerate your career journey.</p>

              <div className="space-y-6">
                <div className="flex gap-4">
                  <div className="w-12 h-12 bg-[#b5cea8] rounded-xl flex items-center justify-center flex-shrink-0">
                    <svg className="w-6 h-6 text-[#2c3e50]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">Lightning Fast Applications</h3>
                    <p className="text-gray-600">Apply to multiple jobs with a single click. Your profile does the heavy lifting.</p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="w-12 h-12 bg-[#b5cea8] rounded-xl flex items-center justify-center flex-shrink-0">
                    <svg className="w-6 h-6 text-[#2c3e50]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">Verified Employers</h3>
                    <p className="text-gray-600">All companies are verified to ensure you're applying to legitimate opportunities.</p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="w-12 h-12 bg-[#b5cea8] rounded-xl flex items-center justify-center flex-shrink-0">
                    <svg className="w-6 h-6 text-[#2c3e50]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">Real-time Notifications</h3>
                    <p className="text-gray-600">Get instant updates on your applications and never miss an opportunity.</p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="w-12 h-12 bg-[#b5cea8] rounded-xl flex items-center justify-center flex-shrink-0">
                    <svg className="w-6 h-6 text-[#2c3e50]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">AI-Powered Matching</h3>
                    <p className="text-gray-600">Our smart algorithm learns your preferences and suggests perfect-fit opportunities.</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Stats Card */}
            <div className="relative">
              <div className="bg-gradient-to-br from-[#2c3e50] to-[#1a252f] border border-[#889b76] rounded-3xl p-10">
                <div className="grid grid-cols-2 gap-8">
                  <div className="text-center p-6 bg-white/10 rounded-2xl backdrop-blur">
                    <p className="text-5xl font-bold text-white mb-2">98%</p>
                    <p className="text-[#b5cea8]">Satisfaction Rate</p>
                  </div>
                  <div className="text-center p-6 bg-white/10 rounded-2xl backdrop-blur">
                    <p className="text-5xl font-bold text-white mb-2">24h</p>
                    <p className="text-[#b5cea8]">Avg Response Time</p>
                  </div>
                  <div className="text-center p-6 bg-white/10 rounded-2xl backdrop-blur">
                    <p className="text-5xl font-bold text-white mb-2">150+</p>
                    <p className="text-[#b5cea8]">Countries</p>
                  </div>
                  <div className="text-center p-6 bg-white/10 rounded-2xl backdrop-blur">
                    <p className="text-5xl font-bold text-white mb-2">1M+</p>
                    <p className="text-[#b5cea8]">Successful Hires</p>
                  </div>
                </div>
              </div>
              {/* Decorative elements */}
              <div className="absolute -top-6 -right-6 w-24 h-24 bg-[#889b76] rounded-full blur-2xl opacity-60"></div>
              <div className="absolute -bottom-6 -left-6 w-32 h-32 bg-[#b5cea8] rounded-full blur-2xl opacity-60"></div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-24 bg-gray-50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">What Our Users Say</h2>
            <p className="text-gray-600">Join thousands of satisfied professionals who found success with us</p>
          </div>

          <div className="max-w-3xl mx-auto">
            <div className="bg-white border border-gray-200 rounded-3xl p-10 text-center relative overflow-hidden shadow-lg">
              <div className="absolute top-6 left-10 text-6xl text-[#b5cea8]">"</div>
              <p className="text-xl text-gray-700 mb-8 relative z-10 italic leading-relaxed">
                {testimonials[currentTestimonial].text}
              </p>
              <div className="flex items-center justify-center gap-4">
                <div className="w-14 h-14 bg-[#2c3e50] rounded-full flex items-center justify-center text-white font-bold text-lg">
                  {testimonials[currentTestimonial].avatar}
                </div>
                <div className="text-left">
                  <p className="text-gray-900 font-semibold">{testimonials[currentTestimonial].name}</p>
                  <p className="text-[#2c3e50] text-sm">{testimonials[currentTestimonial].role}</p>
                </div>
              </div>

              {/* Dots navigation */}
              <div className="flex justify-center gap-2 mt-8">
                {testimonials.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentTestimonial(index)}
                    className={`w-2 h-2 rounded-full transition-all ${currentTestimonial === index
                        ? "w-8 bg-[#2c3e50]"
                        : "bg-gray-300 hover:bg-gray-400"
                      }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="relative bg-[#2c3e50] rounded-3xl p-12 md:p-16 text-center overflow-hidden">
            {/* Background decoration */}
            <div className="absolute inset-0 overflow-hidden">
              <div className="absolute top-0 left-1/4 w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>
              <div className="absolute bottom-0 right-1/4 w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>
            </div>

            <div className="relative z-10">
              <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">Ready to Start Your Journey?</h2>
              <p className="text-xl text-[#b5cea8] mb-10 max-w-2xl mx-auto">
                Join thousands of professionals who have already found their dream careers. Your next opportunity is just a click away.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <button
                  onClick={() => navigate("/register")}
                  className="px-8 py-4 bg-white text-[#2c3e50] rounded-xl text-lg font-bold hover:bg-gray-100 transition-all shadow-xl hover:shadow-2xl hover:scale-105 transform"
                >
                  Create Free Account
                </button>
                <button
                  onClick={() => navigate("/login")}
                  className="px-8 py-4 bg-[#889b76] border-2 border-white/50 text-white rounded-xl text-lg font-semibold hover:bg-[#889b76] transition-all"
                >
                  Sign In
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 py-16">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid md:grid-cols-4 gap-12">
            <div>
              <h3 className="text-2xl font-bold text-white mb-4">Job Portal</h3>
              <p className="text-gray-400 mb-6">Connecting talent with opportunity. Your career journey starts here.</p>
              <div className="flex gap-4">
                <a href="#" className="w-10 h-10 bg-gray-800 rounded-lg flex items-center justify-center text-gray-400 hover:text-white hover:bg-[#2c3e50] transition">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M24 4.557c-.883.392-1.832.656-2.828.775 1.017-.609 1.798-1.574 2.165-2.724-.951.564-2.005.974-3.127 1.195-.897-.957-2.178-1.555-3.594-1.555-3.179 0-5.515 2.966-4.797 6.045-4.091-.205-7.719-2.165-10.148-5.144-1.29 2.213-.669 5.108 1.523 6.574-.806-.026-1.566-.247-2.229-.616-.054 2.281 1.581 4.415 3.949 4.89-.693.188-1.452.232-2.224.084.626 1.956 2.444 3.379 4.6 3.419-2.07 1.623-4.678 2.348-7.29 2.04 2.179 1.397 4.768 2.212 7.548 2.212 9.142 0 14.307-7.721 13.995-14.646.962-.695 1.797-1.562 2.457-2.549z" /></svg>
                </a>
                <a href="#" className="w-10 h-10 bg-gray-800 rounded-lg flex items-center justify-center text-gray-400 hover:text-white hover:bg-[#2c3e50] transition">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" /></svg>
                </a>
                <a href="#" className="w-10 h-10 bg-gray-800 rounded-lg flex items-center justify-center text-gray-400 hover:text-white hover:bg-[#2c3e50] transition">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" /></svg>
                </a>
              </div>
            </div>

            <div>
              <h4 className="text-white font-semibold mb-4">For Job Seekers</h4>
              <ul className="space-y-3 text-gray-400">
                <li><a href="#" className="hover:text-[#889b76] transition">Browse Jobs</a></li>
                <li><a href="#" className="hover:text-[#889b76] transition">Career Advice</a></li>
                <li><a href="#" className="hover:text-[#889b76] transition">Resume Builder</a></li>
                <li><a href="#" className="hover:text-[#889b76] transition">Salary Calculator</a></li>
              </ul>
            </div>

            <div>
              <h4 className="text-white font-semibold mb-4">For Employers</h4>
              <ul className="space-y-3 text-gray-400">
                <li><a href="#" className="hover:text-[#889b76] transition">Post a Job</a></li>
                <li><a href="#" className="hover:text-[#889b76] transition">Browse Candidates</a></li>
                <li><a href="#" className="hover:text-[#889b76] transition">Pricing Plans</a></li>
                <li><a href="#" className="hover:text-[#889b76] transition">Recruiting Solutions</a></li>
              </ul>
            </div>

            <div>
              <h4 className="text-white font-semibold mb-4">Company</h4>
              <ul className="space-y-3 text-gray-400">
                <li><a href="#" className="hover:text-[#889b76] transition">About Us</a></li>
                <li><a href="#" className="hover:text-[#889b76] transition">Contact</a></li>
                <li><a href="#" className="hover:text-[#889b76] transition">Privacy Policy</a></li>
                <li><a href="#" className="hover:text-[#889b76] transition">Terms of Service</a></li>
              </ul>
            </div>
          </div>

          <div className="border-t border-gray-800 mt-12 pt-8 text-center text-gray-500">
            <p>&copy; 2024 Job Portal. All rights reserved. Built with ❤️ for job seekers and employers worldwide.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
