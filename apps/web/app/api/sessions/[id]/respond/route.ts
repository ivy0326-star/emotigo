import { NextResponse } from "next/server";
import { respondRequestSchema } from "@emotion-friend/api-contracts";
import { respondFromState } from "@/lib/server/companion";

export async function POST(request: Request) {
  const json = await request.json();
  const parsed = respondRequestSchema.safeParse(json);

  if (!parsed.success) {
    return NextResponse.json(
      {
        code: "INVALID_INPUT",
        message: "Bad response payload",
        details: parsed.error.flatten()
      },
      { status: 400 }
    );
  }

  const assessment = respondFromState({
    contextTag: parsed.data.contextTag,
    currentMoodState: parsed.data.currentMoodState,
    lastMicroAction: parsed.data.lastMicroAction,
    responseType: parsed.data.responseType,
    trailingStuckCount: parsed.data.trailingStuckCount
  });

  return NextResponse.json({
    sessionId: crypto.randomUUID(),
    assessment
  });
}
