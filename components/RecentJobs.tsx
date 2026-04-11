"use client";

import { useEffect, useState } from "react";
import { Job, LOSS_TYPE_LABELS } from "@/types/job";
import { formatCurrency, calculateEstimate } from "@/lib/estimateCalculator";

interface JobSummary {
  id: string;
  address: string;
  lossType: string;
  date: string;
  total: string;
}

export default function RecentJobs() {
  const [jobs, setJobs] = useState<JobSummary[]>([]);

  useEffect(() => {
    const summaries: JobSummary[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key?.startsWith("koverageai-job-")) {
        try {
          const raw = localStorage.getItem(key);
          if (!raw) continue;
          const job: Job = JSON.parse(raw);
          const estimate = job.results
            ? calculateEstimate(
                job.results.estimateLines || [],
                job.results.overheadProfit || {
                  overheadPct: 10,
                  profitPct: 10,
                  appliesToSections: [],
                },
                job.supplements || []
              )
            : null;

          summaries.push({
            id: job.id,
            address: job.intake?.projectAddress || "Unknown",
            lossType:
              LOSS_TYPE_LABELS[job.intake?.lossType] || job.intake?.lossType || "—",
            date: job.createdAt
              ? new Date(job.createdAt).toLocaleDateString()
              : "—",
            total: estimate ? formatCurrency(estimate.grandTotal) : "—",
          });
        } catch {
          // Skip corrupt entries
        }
      }
    }
    // Sort newest first
    summaries.sort((a, b) => (b.date > a.date ? 1 : -1));
    setJobs(summaries);
  }, []);

  if (jobs.length === 0) return null;

  return (
    <section className="max-w-4xl mx-auto px-4 pb-12">
      <div className="card">
        <h2 className="text-lg font-bold text-gray-900 mb-4">Recent Jobs</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b-2 border-gray-200 text-left text-gray-500 font-medium">
                <th className="pb-2 pr-4">Address</th>
                <th className="pb-2 pr-4">Type</th>
                <th className="pb-2 pr-4">Date</th>
                <th className="pb-2 text-right">Total</th>
              </tr>
            </thead>
            <tbody>
              {jobs.map((job) => (
                <tr
                  key={job.id}
                  className="border-b border-gray-100 hover:bg-gray-50 cursor-pointer"
                  onClick={() =>
                    (window.location.href = `/results/${job.id}`)
                  }
                >
                  <td className="py-3 pr-4 font-medium text-gray-900">
                    {job.address}
                  </td>
                  <td className="py-3 pr-4 text-gray-600">{job.lossType}</td>
                  <td className="py-3 pr-4 text-gray-500">{job.date}</td>
                  <td className="py-3 text-right font-mono font-semibold text-gray-900">
                    {job.total}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
