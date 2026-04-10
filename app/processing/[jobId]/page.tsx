"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { JobStatus } from "@/types/job";
import ProgressTracker from "@/components/ProgressTracker";

export default function ProcessingPage() {
  const params = useParams();
  const router = useRouter();
  const jobId = params.jobId as string;
  const [status, setStatus] = useState<JobStatus>("queued");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const interval = setInterval(async () => {
      try {
        const res = await fetch(`/api/job/${jobId}/status`);
        const data = await res.json();

        if (data.error && data.status === "error") {
          setError(data.error);
          clearInterval(interval);
          return;
        }

        setStatus(data.status);

        if (data.status === "complete") {
          clearInterval(interval);
          router.push(`/results/${jobId}`);
        }
      } catch {
        // Retry on next interval
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [jobId, router]);

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4">
      <div className="text-center">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          Processing Your Walkthrough
        </h1>
        <p className="text-gray-500 mb-8">
          This typically takes 60-90 seconds
        </p>

        <ProgressTracker status={status} />

        {error && (
          <div className="mt-8 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-sm text-red-800 font-medium">
              Processing failed: {error}
            </p>
            <button
              onClick={() => router.push("/")}
              className="btn-primary mt-4 text-sm"
            >
              Try Again
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
