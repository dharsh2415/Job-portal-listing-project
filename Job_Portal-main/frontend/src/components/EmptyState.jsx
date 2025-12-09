import React from "react";

export default function EmptyState({ 
  icon, 
  title, 
  description, 
  actionLabel, 
  onAction 
}) {
  return (
    <div className="bg-black/40 rounded-xl p-12 text-center">
      {icon && (
        <div className="flex justify-center mb-4">
          {icon}
        </div>
      )}
      <p className="text-xl text-gray-400 mb-2">{title}</p>
      {description && (
        <p className="text-gray-500 mb-6">{description}</p>
      )}
      {actionLabel && onAction && (
        <button
          onClick={onAction}
          className="px-6 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 rounded-lg hover:scale-105 transform transition text-white font-semibold"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
