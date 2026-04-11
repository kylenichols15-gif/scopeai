"use client";

import { JobStatus } from "@/types/job";

interface Props {
  status: JobStatus;
}

const STAGES: { key: JobStatus; label: string; description: string }[] = [
  { key: "queued", label: "Uploading", description: "Receiving video file..." },
  {
    key: "extracting_frames",
    label: "Extracting Frames",
    description: "Pulling key frames from walkthrough video...",
  },
  {
    key: "transcribing",
    label: "Transcribing Audio",
    description: "Converting spoken notes to text...",
  },
  {
    key: "analyzing",
    label: "Analyzing Damage",
    description: "AI identifying damage, materials, and scope...",
  },
  {
    key: "generating",
    label: "Generating Documents",
    description: "Building scope, estimate, and job plan...",
  },
];

export default function ProgressTracker({ status }: Props) {
  const currentIndex = STAGES.findIndex((s) => s.key === status);

  return (
    <div className="max-w-md mx-auto">
      <div className="space-y-4">
        {STAGES.map((stage, i) => {
          const isComplete = i < currentIndex;
          const isCurrent = i === currentIndex;
          const isPending = i > currentIndex;

          return (
            <div key={stage.key} className="flex items-start gap-4">
              {/* Icon */}
              <div className="flex flex-col items-center">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center ${
                    isComplete
                      ? "bg-green-500"
                      : isCurrent
                      ? "bg-kustom-red animate-pulse"
                      : "bg-gray-200"
                  }`}
                >
                  {isComplete ? (
                    <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                    </svg>
                  ) : isCurrent ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <span className="text-sm text-gray-400 font-bold">
                      {i + 1}
                    </span>
                  )}
                </div>
                {i < STAGES.length - 1 && (
                  <div
                    className={`w-0.5 h-8 ${
                      isComplete ? "bg-green-500" : "bg-gray-200"
                    }`}
                  />
                )}
              </div>
              {/* Text */}
              <div className="pt-2">
                <h3
                  className={`text-sm font-semibold ${
                    isComplete
                      ? "text-green-600"
                      : isCurrent
                      ? "text-kustom-red"
                      : "text-gray-400"
                  }`}
                >
                  {stage.label}
                </h3>
                {isCurrent && (
                  <p className="text-xs text-gray-500 mt-0.5">
                    {stage.description}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
