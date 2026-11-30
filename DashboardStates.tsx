import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

export const DashboardLoadingSkeleton: React.FC = () => {
  return (
    <div
      aria-busy="true"
      aria-label="Loading level dashboard"
      className="space-y-6 animate-pulse"
    >
      {/* Hero + Next Reward Skeleton */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="veloop-card rounded-2xl p-6 lg:col-span-8">
          <div className="h-4 w-36 rounded bg-white/10" />
          <div className="mt-3 h-8 w-64 rounded bg-white/10" />
          <div className="mt-6 h-32 rounded-xl bg-white/5" />
          <div className="mt-4 grid grid-cols-3 gap-3">
            <div className="h-16 rounded-xl bg-white/5" />
            <div className="h-16 rounded-xl bg-white/5" />
            <div className="h-16 rounded-xl bg-white/5" />
          </div>
        </div>

        <div className="veloop-card rounded-2xl p-6 lg:col-span-4">
          <div className="h-4 w-32 rounded bg-white/10" />
          <div className="mt-3 h-7 w-48 rounded bg-white/10" />
          <div className="mt-5 h-32 rounded-xl bg-white/5" />
          <div className="mt-4 h-10 rounded-lg bg-white/10" />
        </div>
      </div>

      {/* Roadmap Skeleton */}
      <div className="veloop-card rounded-2xl p-6">
        <div className="h-6 w-52 rounded bg-white/10" />
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-8">
          {Array.from({ length: 8 }).map((_, idx) => (
            <div key={idx} className="h-32 rounded-xl bg-white/5" />
          ))}
        </div>
      </div>

      {/* Game + Activity Skeleton */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="veloop-card h-80 rounded-2xl p-6 lg:col-span-7" />
        <div className="veloop-card h-80 rounded-2xl p-6 lg:col-span-5" />
      </div>

      {/* Earning Features Skeleton */}
      <div className="veloop-card rounded-2xl p-6">
        <div className="h-6 w-48 rounded bg-white/10" />
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div key={idx} className="h-28 rounded-xl bg-white/5" />
          ))}
        </div>
      </div>
    </div>
  );
};

interface DashboardErrorStateProps {
  onRetry: () => void;
}

export const DashboardErrorState: React.FC<DashboardErrorStateProps> = ({
  onRetry,
}) => {
  return (
    <section
      role="alert"
      className="veloop-card mx-auto my-12 max-w-lg rounded-2xl p-8 text-center"
    >
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-rose-400/30 bg-rose-500/10">
        <AlertTriangle className="h-7 w-7 text-rose-300" />
      </div>
      <h2 className="mt-4 font-display text-xl font-bold text-white">
        Unable to Load Level Progress
      </h2>
      <p className="mt-2 text-sm text-slate-300">
        We couldn&apos;t load your level information right now. Please check your connection and try again.
      </p>
      <button
        type="button"
        onClick={onRetry}
        className="veloop-gold-btn mt-6 inline-flex items-center gap-2 rounded-xl px-5 py-2.5 font-display text-sm font-bold whitespace-nowrap"
      >
        <RefreshCw className="h-4 w-4" />
        Try Again
      </button>
    </section>
  );
};
