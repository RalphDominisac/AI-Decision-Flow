import { NextResponse } from "next/server";
import { inngest } from "../../../inngest/client";

export async function POST(req: Request) {
  try {
    const { nodes, edges, startNodeId } = await req.json();

    await inngest.send({
      name: "flow/workflow.started",
      data: { nodes, edges, startNodeId },
    });

    return NextResponse.json({ success: true, message: "Workflow triggered" });
  } catch (error: unknown) {
    const errorMessage =
      error instanceof Error ? error.message : "An unknown error occurred";
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}
