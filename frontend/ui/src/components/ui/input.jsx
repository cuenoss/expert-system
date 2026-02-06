import React from "react";

export function Input({ className = "", ...props }) {
  return (
    <input
      className={`w-full border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 bg-white white:bg-slate-900 text-slate-900 white:text-white placeholder-slate-400 ${className}`}
      {...props}
    />
  );
}

export default Input;
