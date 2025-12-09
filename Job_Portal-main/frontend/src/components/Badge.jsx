import React from "react";

export default function Badge({ 
  children, 
  variant = "default",
  size = "md" 
}) {
  const variants = {
    default: "bg-gray-600",
    primary: "bg-indigo-600",
    success: "bg-green-600",
    warning: "bg-yellow-600",
    danger: "bg-red-600",
    info: "bg-blue-600",
    pending: "bg-yellow-600",
    accepted: "bg-green-600",
    rejected: "bg-red-600"
  };

  const sizes = {
    sm: "px-2 py-1 text-xs",
    md: "px-3 py-1 text-sm",
    lg: "px-4 py-2 text-base"
  };

  return (
    <span className={`${variants[variant]} ${sizes[size]} rounded-full text-white font-medium inline-block`}>
      {children}
    </span>
  );
}
