import React from "react";

export default function Card({ 
  title, 
  description, 
  icon, 
  gradient = "from-indigo-700 to-indigo-900",
  onClick,
  children 
}) {
  return (
    <div 
      className={`bg-gradient-to-br ${gradient} rounded-2xl shadow-xl p-6 cursor-pointer hover:scale-105 transform transition`}
      onClick={onClick}
    >
      {icon && (
        <div className="flex items-center mb-4">
          <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center mr-4">
            {icon}
          </div>
          {title && <h3 className="text-xl font-semibold text-white">{title}</h3>}
        </div>
      )}
      
      {!icon && title && (
        <h3 className="text-xl font-semibold text-white mb-4">{title}</h3>
      )}
      
      {description && (
        <p className="mb-5 text-white/80">{description}</p>
      )}
      
      {children}
    </div>
  );
}
