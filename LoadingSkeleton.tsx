import React from 'react';

export const CardSkeleton: React.FC = () => {
  return (
    <div className="bg-white dark:bg-stone-900 rounded-2xl p-6 border border-stone-100 dark:border-stone-800 shadow-sm animate-pulse">
      <div className="flex items-center justify-between">
        <div className="h-4 w-28 bg-stone-200 dark:bg-stone-800 rounded-md"></div>
        <div className="h-8 w-8 bg-stone-200 dark:bg-stone-800 rounded-xl"></div>
      </div>
      <div className="h-8 w-36 bg-stone-200 dark:bg-stone-800 rounded-md mt-4"></div>
      <div className="h-3 w-20 bg-stone-100 dark:bg-stone-850 rounded-md mt-2"></div>
    </div>
  );
};

export const TableSkeleton: React.FC<{ rows?: number }> = ({ rows = 5 }) => {
  return (
    <div className="w-full bg-white dark:bg-stone-900 rounded-2xl border border-stone-100 dark:border-stone-800 p-4 shadow-sm animate-pulse space-y-4">
      <div className="h-8 bg-stone-100 dark:bg-stone-800 rounded-xl w-full"></div>
      {Array.from({ length: rows }).map((_, idx) => (
        <div key={idx} className="flex items-center gap-4 py-2 border-b border-stone-50 dark:border-stone-800/50">
          <div className="h-4 w-8 bg-stone-200 dark:bg-stone-800 rounded-md"></div>
          <div className="h-4 w-1/3 bg-stone-200 dark:bg-stone-800 rounded-md"></div>
          <div className="h-4 w-1/4 bg-stone-200 dark:bg-stone-800 rounded-md"></div>
          <div className="h-4 w-1/6 bg-stone-200 dark:bg-stone-800 rounded-md ml-auto"></div>
        </div>
      ))}
    </div>
  );
};
