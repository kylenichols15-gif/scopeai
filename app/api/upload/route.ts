import { NextRequest, NextResponse } from "next/server";
import { Job, JobIntake } from "@/types/job";
import { setJob } from "@/lib/jobState";
import { createDemoJob, DEMO_JOB_ID } from "@/demo/sampleJob";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Demo mode — load pre-built job
    if (body.demo) {
      const demoJob = createDemoJob();
      setJob(demoJob);
      return NextResponse.json({ jobId: DEMO_JOB_ID, status: "complete" });
    }

    // Real upload flow (stubbed)
    const intake: JobIntake = {
      projectAddress: body.projectAddress,
      claimNumber: body.claimNumber,
      insuranceCarrier: body.insuranceCarrier,
      policyNumber: body.policyNumber,
      dateOfLoss: body.dateOfLoss,
      dateOfInspection: body.dateOfInspection || new Date().toISOString().split("T")[0],
      lossType: body.lossType,
      waterCategory: body.waterCategory,
      waterClass: body.waterClass,
      affectedAreaSqft: body.affectedAreaSqft,
      structureType: body.structureType,
      contractorNotes: body.contractorNotes,
    };

    const jobId = `job-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

    const job: Job = {
      id: jobId,
      status: "queued",
      intake,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      supplements: [],
    };

    setJob(job);

    // In production: trigger Modal.com worker here
    // For now, job stays in "queued" status

    return NextResponse.json({ jobId, status: "queued" });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to create job" },
      { status: 400 }
    );
  }
}
