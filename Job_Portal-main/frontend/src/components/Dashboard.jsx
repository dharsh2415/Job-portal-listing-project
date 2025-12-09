import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import Layout from "./Layout";

const API_URL = "http://localhost:5000/api";

export default function Dashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    applications: [],
    jobs: [],
    totalApplications: 0,
    pendingApplications: 0,
    acceptedApplications: 0,
    rejectedApplications: 0,
    totalJobs: 0,
    totalApplicants: 0
  });

  useEffect(() => {
    const token = localStorage.getItem("token");
    const storedUser = JSON.parse(localStorage.getItem("user") || "{}");

    if (!token) {
      navigate("/login");
      return;
    }

    setUser(storedUser);
    fetchDashboardData(storedUser.userType, token);
  }, [navigate]);

  const fetchDashboardData = async (userType, token) => {
    try {
      if (userType === "jobseeker") {
        const appRes = await axios.get(`${API_URL}/applications/my-applications`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        const applications = appRes.data.applications || [];

        const jobsRes = await axios.get(`${API_URL}/jobs`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        const jobs = jobsRes.data.jobs || [];

        setStats({
          applications,
          jobs,
          totalApplications: applications.length,
          pendingApplications: applications.filter(a => a.status === "pending").length,
          acceptedApplications: applications.filter(a => a.status === "accepted").length,
          rejectedApplications: applications.filter(a => a.status === "rejected").length
        });
      } else {
        const jobsRes = await axios.get(`${API_URL}/jobs/my-jobs`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        const jobs = jobsRes.data.jobs || [];
        const totalApplicants = jobs.reduce((acc, job) => acc + (job.applicants?.length || 0), 0);

        setStats({
          jobs,
          totalJobs: jobs.length,
          totalApplicants,
          activeJobs: jobs.filter(j => j.status !== "closed").length
        });
      }
    } catch (err) {
      console.error("Error fetching dashboard data:", err);
    } finally {
      setLoading(false);
    }
  };

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-4 border-[#889b76]"></div>
      </div>
    );
  }

  if (user.userType === "jobseeker") {
    return <JobSeekerDashboard user={user} stats={stats} navigate={navigate} />;
  }

  return <EmployerDashboard user={user} stats={stats} navigate={navigate} />;
}

// Job Seeker Dashboard
function JobSeekerDashboard({ user, stats, navigate }) {
  const total = stats.totalApplications || 1;
  const savedPct = 40;
  const appliedPct = Math.round((stats.totalApplications / Math.max(stats.jobs.length, 1)) * 100);
  const interviewedPct = Math.round((stats.acceptedApplications / total) * 100);
  const rejectedPct = Math.round((stats.rejectedApplications / total) * 100);
  const pendingPct = Math.round((stats.pendingApplications / total) * 100);

  // Calculate real-time task completion for system tasks
  const profileComplete = user.firstName && user.lastName && user.email && user.phone;
  const hasResume = user.resume ? true : false;
  const hasApplied5Jobs = stats.totalApplications >= 5;

  // System tasks (auto-calculated)
  const systemTasks = [
    {
      id: "sys-1",
      text: "Complete your profile",
      completed: profileComplete,
      action: () => navigate("/profile"),
      actionText: "Edit Profile",
      isSystem: true
    },
    {
      id: "sys-2",
      text: "Upload your resume",
      completed: hasResume,
      action: () => navigate("/profile"),
      actionText: "Upload Now",
      isSystem: true
    },
    {
      id: "sys-3",
      text: "Apply to at least 5 jobs",
      completed: hasApplied5Jobs,
      action: () => navigate("/jobs"),
      actionText: `${stats.totalApplications}/5 Applied`,
      isSystem: true
    },
    {
      id: "sys-4",
      text: "Track your applications",
      completed: stats.totalApplications > 0,
      action: () => navigate("/my-applications"),
      actionText: "View Applications",
      isSystem: true
    }
  ];

  // Custom tasks (user-created) - stored in localStorage
  const [customTasks, setCustomTasks] = React.useState(() => {
    const saved = localStorage.getItem(`customTasks_jobseeker_${user.email}`);
    return saved ? JSON.parse(saved) : [];
  });
  const [newTaskText, setNewTaskText] = React.useState("");
  const [editingTaskId, setEditingTaskId] = React.useState(null);
  const [editText, setEditText] = React.useState("");

  // Save custom tasks to localStorage whenever they change
  React.useEffect(() => {
    localStorage.setItem(`customTasks_jobseeker_${user.email}`, JSON.stringify(customTasks));
  }, [customTasks, user.email]);

  // Add new custom task
  const addCustomTask = () => {
    if (newTaskText.trim()) {
      const newTask = {
        id: `custom-${Date.now()}`,
        text: newTaskText.trim(),
        completed: false,
        isSystem: false
      };
      setCustomTasks([...customTasks, newTask]);
      setNewTaskText("");
    }
  };

  // Toggle custom task completion
  const toggleTaskComplete = (taskId) => {
    setCustomTasks(customTasks.map(task =>
      task.id === taskId ? { ...task, completed: !task.completed } : task
    ));
  };

  // Start editing a task
  const startEditing = (task) => {
    setEditingTaskId(task.id);
    setEditText(task.text);
  };

  // Save edited task
  const saveEdit = (taskId) => {
    if (editText.trim()) {
      setCustomTasks(customTasks.map(task =>
        task.id === taskId ? { ...task, text: editText.trim() } : task
      ));
    }
    setEditingTaskId(null);
    setEditText("");
  };

  // Delete custom task
  const deleteTask = (taskId) => {
    setCustomTasks(customTasks.filter(task => task.id !== taskId));
  };

  // Combine all tasks for progress calculation
  const allTasks = [...systemTasks, ...customTasks];
  const completedTasks = allTasks.filter(t => t.completed).length;
  const roadmapProgress = allTasks.length > 0 ? Math.round((completedTasks / allTasks.length) * 100) : 0;
  const roadmapStatus = roadmapProgress === 100 ? "Completed" :
    roadmapProgress >= 50 ? "Active" :
      roadmapProgress > 0 ? "In Progress" : "Get Started";


  return (
    <Layout>
      <div className="p-6 lg:p-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Overview</h1>
            <p className="text-gray-500 text-sm">Track your job search progress</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative">
              <input
                type="text"
                placeholder="Search jobs, applications..."
                className="w-64 pl-10 pr-4 py-2 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#889b76]"
              />
              <svg className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
          </div>
        </div>

        {/* Top Row - 3 Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          {/* Goal Card */}
          <div className="bg-white rounded-xl p-5 border border-gray-200">
            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Goal</h3>
            <p className="text-gray-900 mb-3">
              Exploring <span className="font-bold">Software Developer</span> roles in the job market
            </p>
            <div className="flex flex-wrap gap-2">
              <span className="px-3 py-1 bg-[#b5cea8]/30 text-[#2c3e50] rounded-full text-xs font-medium">Active</span>
              <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded text-xs">remote</span>
              <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded text-xs">hybrid</span>
            </div>
          </div>

          {/* Skills Card */}
          <div className="bg-white rounded-xl p-5 border border-gray-200">
            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Skills & Interests</h3>
            <div className="flex flex-wrap gap-2">
              <span className="px-3 py-1.5 bg-gray-100 text-gray-700 rounded-lg text-sm border border-gray-200">Full Stack</span>
              <span className="px-3 py-1.5 bg-gray-100 text-gray-700 rounded-lg text-sm border border-gray-200">React</span>
              <span className="px-3 py-1.5 bg-gray-100 text-gray-700 rounded-lg text-sm border border-gray-200">Node.js</span>
              <span className="px-3 py-1.5 bg-gray-100 text-gray-700 rounded-lg text-sm border border-gray-200">Python</span>
              <span className="px-3 py-1.5 bg-gray-100 text-gray-700 rounded-lg text-sm border border-gray-200">DevOps</span>
            </div>
          </div>

          {/* Jobs Progress Card */}
          <div className="bg-white rounded-xl p-5 border border-gray-200">
            <div className="flex justify-between items-start mb-2">
              <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Jobs</h3>
              <span className="text-xs text-[#889b76] cursor-pointer hover:underline">This Week ↻</span>
            </div>
            <div className="flex items-center gap-4">
              <div className="relative w-24 h-24">
                <svg className="w-24 h-24 transform -rotate-90">
                  <circle cx="48" cy="48" r="40" stroke="#e5e7eb" strokeWidth="8" fill="none" />
                  <circle cx="48" cy="48" r="40" stroke="#22c55e" strokeWidth="8" fill="none"
                    strokeDasharray={`${savedPct * 2.51} 251`} strokeLinecap="round" />
                  <circle cx="48" cy="48" r="40" stroke="#3b82f6" strokeWidth="8" fill="none"
                    strokeDasharray={`${appliedPct * 2.51} 251`} strokeDashoffset={`-${savedPct * 2.51}`} strokeLinecap="round" />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-2xl font-bold text-gray-900">{stats.jobs.length}</span>
                  <span className="text-[10px] text-gray-500">Total Jobs</span>
                </div>
              </div>
              <div className="flex-1 space-y-1 text-xs">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                  <span className="text-gray-600">{savedPct}% Saved</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 bg-[#2c3e50] rounded-full"></span>
                  <span className="text-gray-600">{stats.totalApplications} Applied</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 bg-orange-500 rounded-full"></span>
                  <span className="text-gray-600">{interviewedPct}% Interviewed</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 bg-red-500 rounded-full"></span>
                  <span className="text-gray-600">{rejectedPct}% Rejected</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Middle Row - Roadmaps & Tasks + Execution */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          {/* Roadmaps & Tasks */}
          <div className="lg:col-span-2 bg-white rounded-xl p-5 border border-gray-200">
            <div className="mb-4">
              <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Roadmaps</h3>
              <div className="flex justify-between items-center">
                <p className="font-semibold text-gray-900">Job Search Progress</p>
                <span className={`text-xs font-medium ${roadmapProgress === 100 ? 'text-green-600' :
                  roadmapProgress >= 50 ? 'text-[#889b76]' :
                    roadmapProgress > 0 ? 'text-yellow-600' : 'text-gray-500'
                  }`}>
                  {roadmapStatus} • {roadmapProgress}%
                </span>
              </div>
              <div className="mt-2 h-2 bg-gray-200 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${roadmapProgress === 100 ? 'bg-gradient-to-r from-green-500 to-green-400' :
                    roadmapProgress >= 50 ? 'bg-gradient-to-r from-blue-500 to-blue-400' :
                      'bg-gradient-to-r from-yellow-500 to-yellow-400'
                    }`}
                  style={{ width: `${roadmapProgress}%` }}
                ></div>
              </div>
              <p className="text-xs text-gray-500 mt-2">{completedTasks} of {allTasks.length} tasks completed</p>
            </div>

            <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mt-6 mb-3">System Tasks</h4>
            <div className="space-y-3">
              {systemTasks.map(task => (
                <div key={task.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition">
                  <div className="flex items-center gap-3">
                    <div className={`w-5 h-5 rounded flex items-center justify-center ${task.completed ? 'bg-[#2c3e50]' : 'border-2 border-gray-300'}`}>
                      {task.completed && (
                        <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                        </svg>
                      )}
                    </div>
                    <div>
                      <p className={`text-sm ${task.completed ? 'text-gray-500 line-through' : 'text-gray-900'}`}>{task.text}</p>
                      {task.completed && <p className="text-xs text-green-600">✓ Completed</p>}
                    </div>
                  </div>
                  {!task.completed && task.action && (
                    <button
                      onClick={task.action}
                      className="px-3 py-1 text-xs font-medium text-[#889b76] hover:bg-[#b5cea8]/20 rounded-lg transition"
                    >
                      {task.actionText} →
                    </button>
                  )}
                </div>
              ))}
            </div>

            {/* Custom Tasks */}
            <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mt-6 mb-3 flex items-center justify-between">
              <span>My Custom Tasks</span>
              <span className="text-gray-400 font-normal">Click checkbox to complete</span>
            </h4>
            <div className="space-y-3">
              {customTasks.map(task => (
                <div key={task.id} className="flex items-center justify-between p-3 bg-[#b5cea8]/20 rounded-lg hover:bg-[#b5cea8]/30 transition group">
                  <div className="flex items-center gap-3 flex-1">
                    <button
                      onClick={() => toggleTaskComplete(task.id)}
                      className={`w-5 h-5 rounded flex items-center justify-center transition cursor-pointer ${task.completed ? 'bg-green-600 hover:bg-green-700' : 'border-2 border-blue-400 hover:border-[#889b76]'}`}
                    >
                      {task.completed && (
                        <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                        </svg>
                      )}
                    </button>
                    {editingTaskId === task.id ? (
                      <div className="flex-1 flex items-center gap-2">
                        <input
                          type="text"
                          value={editText}
                          onChange={(e) => setEditText(e.target.value)}
                          onKeyPress={(e) => e.key === 'Enter' && saveEdit(task.id)}
                          className="flex-1 px-2 py-1 text-sm border border-blue-300 rounded focus:outline-none focus:ring-2 focus:ring-[#889b76]"
                          autoFocus
                        />
                        <button
                          onClick={() => saveEdit(task.id)}
                          className="px-2 py-1 text-xs bg-green-600 text-white rounded hover:bg-green-700"
                        >
                          Save
                        </button>
                        <button
                          onClick={() => setEditingTaskId(null)}
                          className="px-2 py-1 text-xs bg-gray-300 text-gray-700 rounded hover:bg-gray-400"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <div className="flex-1">
                        <p className={`text-sm ${task.completed ? 'text-gray-500 line-through' : 'text-gray-900'}`}>{task.text}</p>
                        {task.completed && <p className="text-xs text-green-600">✓ Completed</p>}
                      </div>
                    )}
                  </div>
                  {editingTaskId !== task.id && (
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition">
                      <button
                        onClick={() => startEditing(task)}
                        className="p-1.5 text-gray-500 hover:text-[#889b76] hover:bg-white rounded transition"
                        title="Edit task"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                      </button>
                      <button
                        onClick={() => deleteTask(task.id)}
                        className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-white rounded transition"
                        title="Delete task"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  )}
                </div>
              ))}

              {customTasks.length === 0 && (
                <p className="text-sm text-gray-400 text-center py-2">No custom tasks yet. Add one below!</p>
              )}
            </div>

            {/* Add New Task */}
            <div className="mt-4 flex gap-2">
              <input
                type="text"
                value={newTaskText}
                onChange={(e) => setNewTaskText(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && addCustomTask()}
                placeholder="Add a new task..."
                className="flex-1 px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#889b76] focus:border-blue-500"
              />
              <button
                onClick={addCustomTask}
                disabled={!newTaskText.trim()}
                className="px-4 py-2 bg-[#2c3e50] text-white rounded-lg text-sm font-medium hover:opacity-90 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                Add Task
              </button>
            </div>
          </div>



          {/* Execution Card */}
          <div className="bg-white rounded-xl p-5 border border-gray-200">
            <div className="flex justify-between items-start mb-4">
              <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Execution</h3>
              <span className="text-xs text-[#889b76]">This Week ↻</span>
            </div>
            <div className="text-center mb-4">
              <span className="text-4xl font-bold text-gray-900">{Math.min(stats.totalApplications * 10, 100)}%</span>
              <p className="text-xs text-green-600 mt-1">▲ +{stats.totalApplications}% past 7 days</p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center p-3 bg-gray-50 rounded-lg">
                <div className="w-10 h-10 mx-auto mb-2 bg-gray-200 rounded-full flex items-center justify-center">
                  <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                </div>
                <p className="text-xs text-gray-500 mb-1">APPLICATIONS</p>
                <p className="font-bold text-gray-900">{stats.totalApplications}/10</p>
              </div>
              <div className="text-center p-3 bg-gray-50 rounded-lg">
                <div className="w-10 h-10 mx-auto mb-2 bg-gray-200 rounded-full flex items-center justify-center">
                  <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                </div>
                <p className="text-xs text-gray-500 mb-1">INTERVIEWS</p>
                <p className="font-bold text-gray-900">{stats.acceptedApplications}/5</p>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Applications Table */}
        <div className="bg-white rounded-xl border border-gray-200">
          <div className="px-5 py-4 border-b border-gray-200">
            <h3 className="font-semibold text-gray-900">Recent Applications</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase">#</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Job Title</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Company</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Status</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Applied</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {stats.applications.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="px-5 py-8 text-center text-gray-500">
                      No applications yet. <button onClick={() => navigate("/jobs")} className="text-[#889b76] hover:underline">Browse Jobs</button>
                    </td>
                  </tr>
                ) : (
                  stats.applications.slice(0, 5).map((app, idx) => (
                    <tr key={app._id} className="hover:bg-gray-50">
                      <td className="px-5 py-3 text-sm text-gray-500">{idx + 1}</td>
                      <td className="px-5 py-3">
                        <span className="font-medium text-gray-900">{app.job?.title || "Job"}</span>
                      </td>
                      <td className="px-5 py-3 text-sm text-gray-600">{app.job?.company || "Company"}</td>
                      <td className="px-5 py-3">
                        <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${app.status === "pending" ? "bg-yellow-100 text-yellow-700" :
                          app.status === "accepted" ? "bg-green-100 text-green-700" :
                            "bg-red-100 text-red-700"
                          }`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${app.status === "pending" ? "bg-yellow-500" :
                            app.status === "accepted" ? "bg-green-500" : "bg-red-500"
                            }`}></span>
                          {app.status}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-sm text-gray-500">
                        {new Date(app.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-5 py-3">
                        <button className="text-gray-400 hover:text-gray-600">•••</button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </Layout>
  );
}

// Employer Dashboard
function EmployerDashboard({ user, stats, navigate }) {
  // Calculate real-time task completion
  const hasPostedJob = (stats.totalJobs || 0) > 0;
  const hasApplicants = (stats.totalApplicants || 0) > 0;
  const hasReviewedApplicants = stats.jobs?.some(job =>
    job.applicants?.some(app => app.status === "accepted" || app.status === "rejected")
  ) || false;
  const hasAcceptedApplicants = stats.jobs?.some(job =>
    job.applicants?.some(app => app.status === "accepted")
  ) || false;
  const profileComplete = user.firstName && user.lastName && user.email;

  // System tasks (auto-calculated)
  const systemTasks = [
    {
      id: "sys-1",
      text: "Post your first job listing",
      completed: hasPostedJob,
      action: () => navigate("/post-job"),
      actionText: "Post Job",
      isSystem: true
    },
    {
      id: "sys-2",
      text: "Review pending applicants",
      completed: hasReviewedApplicants,
      action: hasApplicants ? () => navigate("/my-jobs") : null,
      actionText: hasApplicants ? "Review Now" : "Waiting for applicants",
      isSystem: true
    },
    {
      id: "sys-3",
      text: "Complete company profile",
      completed: profileComplete,
      action: () => navigate("/profile"),
      actionText: "Edit Profile",
      isSystem: true
    },
    {
      id: "sys-4",
      text: "Schedule interviews (Accept applicants)",
      completed: hasAcceptedApplicants,
      action: hasApplicants ? () => navigate("/my-jobs") : null,
      actionText: hasAcceptedApplicants ? "View Accepted" : "Accept applicants first",
      isSystem: true
    }
  ];

  // Custom tasks (user-created) - stored in localStorage
  const [customTasks, setCustomTasks] = React.useState(() => {
    const saved = localStorage.getItem(`customTasks_employer_${user.email}`);
    return saved ? JSON.parse(saved) : [];
  });
  const [newTaskText, setNewTaskText] = React.useState("");
  const [editingTaskId, setEditingTaskId] = React.useState(null);
  const [editText, setEditText] = React.useState("");

  // Save custom tasks to localStorage whenever they change
  React.useEffect(() => {
    localStorage.setItem(`customTasks_employer_${user.email}`, JSON.stringify(customTasks));
  }, [customTasks, user.email]);

  // Add new custom task
  const addCustomTask = () => {
    if (newTaskText.trim()) {
      const newTask = {
        id: `custom-${Date.now()}`,
        text: newTaskText.trim(),
        completed: false,
        isSystem: false
      };
      setCustomTasks([...customTasks, newTask]);
      setNewTaskText("");
    }
  };

  // Toggle custom task completion
  const toggleTaskComplete = (taskId) => {
    setCustomTasks(customTasks.map(task =>
      task.id === taskId ? { ...task, completed: !task.completed } : task
    ));
  };

  // Start editing a task
  const startEditing = (task) => {
    setEditingTaskId(task.id);
    setEditText(task.text);
  };

  // Save edited task
  const saveEdit = (taskId) => {
    if (editText.trim()) {
      setCustomTasks(customTasks.map(task =>
        task.id === taskId ? { ...task, text: editText.trim() } : task
      ));
    }
    setEditingTaskId(null);
    setEditText("");
  };

  // Delete custom task
  const deleteTask = (taskId) => {
    setCustomTasks(customTasks.filter(task => task.id !== taskId));
  };

  // Combine all tasks for progress calculation
  const allTasks = [...systemTasks, ...customTasks];
  const completedTasks = allTasks.filter(t => t.completed).length;
  const roadmapProgress = allTasks.length > 0 ? Math.round((completedTasks / allTasks.length) * 100) : 0;
  const roadmapStatus = roadmapProgress === 100 ? "Completed" :
    roadmapProgress >= 50 ? "Active" :
      roadmapProgress > 0 ? "In Progress" : "Get Started";


  return (
    <Layout>
      <div className="p-6 lg:p-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Overview</h1>
            <p className="text-gray-500 text-sm">Manage your job postings and applicants</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative">
              <input
                type="text"
                placeholder="Search jobs, applicants..."
                className="w-64 pl-10 pr-4 py-2 bg-gray-100 border-0 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#889b76]"
              />
              <svg className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
          <div className="bg-white rounded-xl p-5 border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500 uppercase font-medium">Active Jobs</p>
                <p className="text-3xl font-bold text-gray-900 mt-1">{stats.totalJobs || 0}</p>
                <p className="text-xs text-green-600 mt-1">Active listings</p>
              </div>
              <div className="w-12 h-12 bg-[#b5cea8]/30 rounded-xl flex items-center justify-center">
                <svg className="w-6 h-6 text-[#889b76]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-5 border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500 uppercase font-medium">Total Applicants</p>
                <p className="text-3xl font-bold text-gray-900 mt-1">{stats.totalApplicants || 0}</p>
                <p className="text-xs text-green-600 mt-1">Across all jobs</p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-5 border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500 uppercase font-medium">Response Rate</p>
                <p className="text-3xl font-bold text-gray-900 mt-1">85%</p>
                <p className="text-xs text-green-600 mt-1">+10% from last month</p>
              </div>
              <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-5 border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500 uppercase font-medium">Avg. Time to Hire</p>
                <p className="text-3xl font-bold text-gray-900 mt-1">14d</p>
                <p className="text-xs text-red-600 mt-1">2 days faster</p>
              </div>
              <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center">
                <svg className="w-6 h-6 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* Middle Row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          {/* Tasks */}
          <div className="lg:col-span-2 bg-white rounded-xl p-5 border border-gray-200">
            <div className="mb-4">
              <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Hiring Roadmap</h3>
              <div className="flex justify-between items-center">
                <p className="font-semibold text-gray-900">Recruitment Progress</p>
                <span className={`text-xs font-medium ${roadmapProgress === 100 ? 'text-green-600' :
                  roadmapProgress >= 50 ? 'text-[#889b76]' :
                    roadmapProgress > 0 ? 'text-yellow-600' : 'text-gray-500'
                  }`}>
                  {roadmapStatus} • {roadmapProgress}%
                </span>
              </div>
              <div className="mt-2 h-2 bg-gray-200 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${roadmapProgress === 100 ? 'bg-gradient-to-r from-green-500 to-green-400' :
                    roadmapProgress >= 50 ? 'bg-gradient-to-r from-blue-500 to-blue-400' :
                      'bg-gradient-to-r from-yellow-500 to-yellow-400'
                    }`}
                  style={{ width: `${roadmapProgress}%` }}
                ></div>
              </div>
              <p className="text-xs text-gray-500 mt-2">{completedTasks} of {allTasks.length} tasks completed</p>
            </div>

            <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mt-6 mb-3">System Tasks</h4>
            <div className="space-y-3">
              {systemTasks.map(task => (
                <div key={task.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition">
                  <div className="flex items-center gap-3">
                    <div className={`w-5 h-5 rounded flex items-center justify-center ${task.completed ? 'bg-[#2c3e50]' : 'border-2 border-gray-300'}`}>
                      {task.completed && (
                        <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                        </svg>
                      )}
                    </div>
                    <div>
                      <p className={`text-sm ${task.completed ? 'text-gray-500 line-through' : 'text-gray-900'}`}>{task.text}</p>
                      {task.completed && <p className="text-xs text-green-600">✓ Completed</p>}
                    </div>
                  </div>
                  {!task.completed && task.action && (
                    <button
                      onClick={task.action}
                      className="px-3 py-1 text-xs font-medium text-[#889b76] hover:bg-[#b5cea8]/20 rounded-lg transition"
                    >
                      {task.actionText} →
                    </button>
                  )}
                  {!task.completed && !task.action && (
                    <span className="text-xs text-gray-400">{task.actionText}</span>
                  )}
                </div>
              ))}
            </div>

            {/* Custom Tasks */}
            <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mt-6 mb-3 flex items-center justify-between">
              <span>My Custom Tasks</span>
              <span className="text-gray-400 font-normal">Click checkbox to complete</span>
            </h4>
            <div className="space-y-3">
              {customTasks.map(task => (
                <div key={task.id} className="flex items-center justify-between p-3 bg-[#b5cea8]/20 rounded-lg hover:bg-[#b5cea8]/30 transition group">
                  <div className="flex items-center gap-3 flex-1">
                    <button
                      onClick={() => toggleTaskComplete(task.id)}
                      className={`w-5 h-5 rounded flex items-center justify-center transition cursor-pointer ${task.completed ? 'bg-green-600 hover:bg-green-700' : 'border-2 border-blue-400 hover:border-[#889b76]'}`}
                    >
                      {task.completed && (
                        <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                        </svg>
                      )}
                    </button>
                    {editingTaskId === task.id ? (
                      <div className="flex-1 flex items-center gap-2">
                        <input
                          type="text"
                          value={editText}
                          onChange={(e) => setEditText(e.target.value)}
                          onKeyPress={(e) => e.key === 'Enter' && saveEdit(task.id)}
                          className="flex-1 px-2 py-1 text-sm border border-blue-300 rounded focus:outline-none focus:ring-2 focus:ring-[#889b76]"
                          autoFocus
                        />
                        <button
                          onClick={() => saveEdit(task.id)}
                          className="px-2 py-1 text-xs bg-green-600 text-white rounded hover:bg-green-700"
                        >
                          Save
                        </button>
                        <button
                          onClick={() => setEditingTaskId(null)}
                          className="px-2 py-1 text-xs bg-gray-300 text-gray-700 rounded hover:bg-gray-400"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <div className="flex-1">
                        <p className={`text-sm ${task.completed ? 'text-gray-500 line-through' : 'text-gray-900'}`}>{task.text}</p>
                        {task.completed && <p className="text-xs text-green-600">✓ Completed</p>}
                      </div>
                    )}
                  </div>
                  {editingTaskId !== task.id && (
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition">
                      <button
                        onClick={() => startEditing(task)}
                        className="p-1.5 text-gray-500 hover:text-[#889b76] hover:bg-white rounded transition"
                        title="Edit task"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                      </button>
                      <button
                        onClick={() => deleteTask(task.id)}
                        className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-white rounded transition"
                        title="Delete task"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  )}
                </div>
              ))}

              {customTasks.length === 0 && (
                <p className="text-sm text-gray-400 text-center py-2">No custom tasks yet. Add one below!</p>
              )}
            </div>

            {/* Add New Task */}
            <div className="mt-4 flex gap-2">
              <input
                type="text"
                value={newTaskText}
                onChange={(e) => setNewTaskText(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && addCustomTask()}
                placeholder="Add a new task..."
                className="flex-1 px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#889b76] focus:border-blue-500"
              />
              <button
                onClick={addCustomTask}
                disabled={!newTaskText.trim()}
                className="px-4 py-2 bg-[#2c3e50] text-white rounded-lg text-sm font-medium hover:opacity-90 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                Add Task
              </button>
            </div>
          </div>



          {/* Quick Actions */}
          <div className="bg-white rounded-xl p-5 border border-gray-200">
            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-4">Quick Actions</h3>
            <div className="space-y-3">
              <button
                onClick={() => navigate("/post-job")}
                className="w-full flex items-center gap-3 p-3 bg-[#2c3e50] text-white rounded-lg hover:opacity-90 transition"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                <span className="font-medium">Post New Job</span>
              </button>
              <button
                onClick={() => navigate("/my-jobs")}
                className="w-full flex items-center gap-3 p-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
                <span className="font-medium">View All Jobs</span>
              </button>
            </div>
          </div>
        </div>

        {/* Recent Job Listings */}
        <div className="bg-white rounded-xl border border-gray-200">
          <div className="px-5 py-4 border-b border-gray-200 flex justify-between items-center">
            <h3 className="font-semibold text-gray-900">Recent Job Listings</h3>
            <button
              onClick={() => navigate("/post-job")}
              className="px-4 py-2 bg-[#2c3e50] text-white rounded-lg text-sm font-medium hover:opacity-90"
            >
              + Post New Job
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase">#</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Job Title</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Location</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Type</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Applicants</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Posted</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {stats.jobs?.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="px-5 py-8 text-center text-gray-500">
                      No jobs posted yet. <button onClick={() => navigate("/post-job")} className="text-[#889b76] hover:underline">Post your first job</button>
                    </td>
                  </tr>
                ) : (
                  stats.jobs?.map((job, idx) => (
                    <tr key={job._id} className="hover:bg-gray-50">
                      <td className="px-5 py-3 text-sm text-gray-500">{idx + 1}</td>
                      <td className="px-5 py-3">
                        <div className="font-medium text-gray-900">{job.title}</div>
                        <div className="text-xs text-gray-500">{job.company}</div>
                      </td>
                      <td className="px-5 py-3 text-sm text-gray-600">{job.location}</td>
                      <td className="px-5 py-3">
                        <span className="px-2 py-1 bg-[#b5cea8]/30 text-[#2c3e50] rounded text-xs font-medium capitalize">
                          {job.jobType}
                        </span>
                      </td>
                      <td className="px-5 py-3">
                        <span className="px-2 py-1 bg-green-100 text-green-700 rounded text-xs font-medium">
                          {job.applicants?.length || 0} applicants
                        </span>
                      </td>
                      <td className="px-5 py-3 text-sm text-gray-500">
                        {new Date(job.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-5 py-3">
                        <button
                          onClick={() => navigate(`/jobs/${job._id}/applicants`)}
                          className="text-[#889b76] hover:text-[#6b7d5c] text-sm font-medium"
                        >
                          View →
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </Layout>
  );
}
