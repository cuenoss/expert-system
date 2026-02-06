import React from "react";

export function Textarea({ className = "", ...props }) {
  return (
    <textarea
      className={`w-full min-h-[120px] border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 bg-white white:bg-slate-900 text-slate-900 white:text-white placeholder-slate-400 resize-vertical ${className}`}
      {...props}
    />
  );
}

export default Textarea;
