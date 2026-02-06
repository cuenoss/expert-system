import React from "react";

export function Card({ children, className = "", ...props }) {
  return (
    <div
      className={`bg-white text-slate-900 border border-slate-300 rounded-xl 
           placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardContent({ children, className = "", ...props }) {
  return (
    <div className={`space-y-4 ${className}`} {...props}>
      {children}
    </div>
  );
}

export default Card;
