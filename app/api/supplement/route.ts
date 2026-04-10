import { NextRequest, NextResponse } from "next/server";
import { addSupplement, updateSupplementStatus, getJob } from "@/lib/jobState";
import { Supplement } from "@/types/job";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { jobId, ...supplementData } = body;

    const supplement: Supplement = {
      id: `supp-${Date.now()}`,
      room: supplementData.room,
      trade: supplementData.trade,
      description: supplementData.description,
      qty: supplementData.qty,
      unit: supplementData.unit,
      unitCost: supplementData.unitCost,
      reason: supplementData.reason,
      status: "pending",
      dateAdded: new Date().toISOString().split("T")[0],
      section: supplementData.section,
    };

    const success = addSupplement(jobId, supplement);
    if (!success) {
      return NextResponse.json({ error: "Job not found" }, { status: 404 });
    }

    return NextResponse.json({ supplement });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to add supplement" },
      { status: 400 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const { jobId, supplementId, status } = body;

    const success = updateSupplementStatus(jobId, supplementId, status);
    if (!success) {
      return NextResponse.json(
        { error: "Job or supplement not found" },
        { status: 404 }
      );
    }

    const job = getJob(jobId);
    return NextResponse.json({ supplements: job?.supplements });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to update supplement" },
      { status: 400 }
    );
  }
}
