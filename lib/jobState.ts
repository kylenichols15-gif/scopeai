import { Job, Supplement } from "@/types/job";

// In-memory store (stubbed Vercel KV)
// In production, replace with @vercel/kv
const jobs = new Map<string, Job>();

export function getJob(id: string): Job | undefined {
  return jobs.get(id);
}

export function setJob(job: Job): void {
  job.updatedAt = new Date().toISOString();
  jobs.set(job.id, job);
}

export function updateJobStatus(
  id: string,
  status: Job["status"],
  error?: string
): void {
  const job = jobs.get(id);
  if (job) {
    job.status = status;
    job.updatedAt = new Date().toISOString();
    if (error) job.error = error;
    jobs.set(id, job);
  }
}

export function addSupplement(jobId: string, supplement: Supplement): boolean {
  const job = jobs.get(jobId);
  if (!job) return false;
  job.supplements.push(supplement);
  job.updatedAt = new Date().toISOString();
  jobs.set(jobId, job);
  return true;
}

export function updateSupplementStatus(
  jobId: string,
  supplementId: string,
  status: Supplement["status"]
): boolean {
  const job = jobs.get(jobId);
  if (!job) return false;
  const supp = job.supplements.find((s) => s.id === supplementId);
  if (!supp) return false;
  supp.status = status;
  job.updatedAt = new Date().toISOString();
  jobs.set(jobId, job);
  return true;
}
