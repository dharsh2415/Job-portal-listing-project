import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import JobSeekerProfile from "../components/JobSeekerProfile";
import EmployerProfile from "../components/EmployerProfile";

export default function Profile() {
  const navigate = useNavigate();
  const [userType, setUserType] = useState(null);

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user") || "{}");
    const token = localStorage.getItem("token");

    if (!token || !user.userType) {
      navigate("/login");
      return;
    }

    setUserType(user.userType);
  }, [navigate]);

  if (!userType) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
        <p className="mt-4 text-gray-600">Loading...</p>
      </div>
    </div>
  );
}

return userType === "jobseeker" ? <JobSeekerProfile /> : <EmployerProfile />;

 
}