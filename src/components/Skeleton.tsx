import React from 'react';
import { cn } from '../utils/cn';

interface SkeletonProps {
  className?: string;
}

export const Skeleton: React.FC<SkeletonProps> = ({ className }) => {
  return (
    <div className={cn("animate-pulse bg-slate-200 rounded-md", className)} />
  );
};

export const DashboardSkeleton: React.FC = () => {
  return (
    <div className="min-h-screen bg-bg p-4 md:p-12 lg:p-20">
      <div className="max-w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10">
        {/* Left Sidebar Skeleton */}
        <div className="lg:col-span-3 space-y-6">
          <div className="bg-white border border-slate-200 rounded-[32px] p-8 space-y-6">
            <div className="flex flex-col items-center space-y-4">
              <Skeleton className="w-24 h-24 rounded-2xl" />
              <Skeleton className="w-32 h-6" />
              <Skeleton className="w-24 h-4" />
            </div>
            <div className="pt-6 border-t border-slate-100 space-y-4">
              <div className="flex justify-between">
                <Skeleton className="w-12 h-4" />
                <Skeleton className="w-8 h-4" />
              </div>
              <div className="flex justify-between">
                <Skeleton className="w-12 h-4" />
                <Skeleton className="w-8 h-4" />
              </div>
              <div className="grid grid-cols-2 gap-3 pt-4">
                <Skeleton className="h-12 rounded-xl" />
                <Skeleton className="h-12 rounded-xl" />
              </div>
            </div>
          </div>
          <div className="bg-white border border-slate-200 rounded-[32px] p-8 space-y-4">
            <Skeleton className="w-24 h-4" />
            <div className="space-y-3">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
            </div>
          </div>
        </div>

        {/* Center Feed Skeleton */}
        <div className="lg:col-span-6 space-y-8">
          <Skeleton className="h-20 rounded-[32px]" />
          <Skeleton className="h-48 rounded-[32px]" />
          <div className="bg-white border border-slate-200 rounded-[32px] p-8 space-y-6">
            <div className="flex justify-between items-center">
              <Skeleton className="w-32 h-6" />
              <Skeleton className="w-16 h-6" />
            </div>
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex gap-4">
                  <Skeleton className="w-32 h-32 rounded-2xl shrink-0" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-6 w-3/4" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Sidebar Skeleton */}
        <div className="lg:col-span-3 space-y-8">
          <Skeleton className="h-48 rounded-[32px]" />
          <Skeleton className="h-32 rounded-[32px]" />
          <div className="space-y-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <Skeleton key={i} className="h-16 rounded-[24px]" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export const PostSkeleton: React.FC = () => {
  return (
    <div className="bg-white border-y sm:border border-slate-200 sm:rounded-3xl p-4 sm:p-8 space-y-6">
      <div className="flex items-center gap-4">
        <Skeleton className="w-12 h-12 rounded-2xl shrink-0" />
        <div className="space-y-2">
          <Skeleton className="h-5 w-32" />
          <Skeleton className="h-3 w-24" />
        </div>
      </div>
      <div className="space-y-3">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-2/3" />
      </div>
      <Skeleton className="h-64 w-full rounded-3xl" />
      <div className="flex gap-4 pt-4 border-t border-slate-100">
        <Skeleton className="flex-1 h-12 rounded-2xl" />
        <Skeleton className="flex-1 h-12 rounded-2xl" />
        <Skeleton className="flex-1 h-12 rounded-2xl" />
      </div>
    </div>
  );
};

export const FeedSkeleton: React.FC = () => {
  return (
    <div className="min-h-screen bg-bg">
      <div className="max-w-[1400px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 px-0 sm:px-6 md:px-12">
        {/* Left Column Skeleton */}
        <div className="hidden lg:block lg:col-span-3 py-8">
          <div className="bg-white border border-slate-200 rounded-[32px] overflow-hidden">
            <Skeleton className="h-28 w-full" />
            <div className="pt-16 pb-10 px-8 flex flex-col items-center space-y-4">
              <Skeleton className="w-32 h-6" />
              <Skeleton className="w-24 h-4" />
              <Skeleton className="w-full h-12" />
            </div>
            <div className="border-t border-slate-100 py-5 px-8">
              <Skeleton className="h-6 w-full" />
            </div>
          </div>
        </div>

        {/* Middle Column Skeleton */}
        <div className="lg:col-span-6 py-4 md:py-8 space-y-8">
          <div className="px-4 lg:hidden space-y-2">
            <Skeleton className="h-10 w-48" />
            <Skeleton className="h-4 w-64" />
          </div>
          
          <div className="bg-white border-y sm:border border-slate-200 sm:rounded-3xl p-4 sm:p-8 space-y-6">
            <div className="flex gap-4">
              <Skeleton className="w-12 h-12 rounded-2xl shrink-0" />
              <Skeleton className="h-24 w-full rounded-2xl" />
            </div>
            <div className="flex justify-between pt-4 border-t border-slate-100">
              <Skeleton className="w-24 h-10 rounded-xl" />
              <Skeleton className="w-24 h-10 rounded-xl" />
            </div>
          </div>

          {[1, 2, 3].map((i) => (
            <PostSkeleton key={i} />
          ))}
        </div>

        {/* Right Column Skeleton */}
        <div className="hidden lg:block lg:col-span-3 py-8 space-y-8">
          <div className="bg-white border border-slate-200 rounded-[32px] p-8 space-y-6">
            <Skeleton className="h-6 w-32" />
            <div className="space-y-4">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="flex items-center gap-3">
                  <Skeleton className="w-10 h-10 rounded-xl shrink-0" />
                  <div className="space-y-1 flex-1">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-3 w-16" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export const ProfileSkeleton: React.FC = () => {
  return (
    <div className="min-h-screen bg-bg p-4 md:p-12 lg:p-20 space-y-8">
      <div className="bg-white border border-slate-200 rounded-[48px] overflow-hidden">
        <Skeleton className="h-48 md:h-72 w-full" />
        <div className="px-12 pb-12">
          <div className="flex flex-col md:flex-row justify-between items-center md:items-end -mt-10 md:-mt-24 mb-10">
            <Skeleton className="w-32 h-32 md:w-56 md:h-56 rounded-[48px] border-8 border-white" />
            <Skeleton className="w-48 h-12 rounded-2xl mt-4 md:mt-0" />
          </div>
          <div className="space-y-4">
            <Skeleton className="h-12 w-64" />
            <Skeleton className="h-6 w-96" />
          </div>
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-8">
          <div className="bg-white border border-slate-200 rounded-[48px] p-12 space-y-8">
            <Skeleton className="h-10 w-48" />
            <div className="grid grid-cols-2 gap-10">
              <Skeleton className="h-16 w-full rounded-2xl" />
              <Skeleton className="h-16 w-full rounded-2xl" />
            </div>
            <Skeleton className="h-48 w-full rounded-[32px]" />
            <div className="flex justify-end">
              <Skeleton className="h-14 w-48 rounded-2xl" />
            </div>
          </div>
        </div>
        <div className="lg:col-span-4 space-y-10">
          <div className="bg-white border border-slate-200 rounded-[48px] p-10 space-y-6">
            <Skeleton className="h-6 w-32" />
            <Skeleton className="h-32 w-full rounded-3xl" />
            <Skeleton className="h-14 w-full rounded-2xl" />
          </div>
        </div>
      </div>
    </div>
  );
};
