import { NextResponse } from "next/server";
import { checkInRequestSchema } from "@emotion-friend/api-contracts";
import { assessMessage } from "@/lib/server/companion";

export async function POST(request: Request) {
  const json = await request.json();
  const parsed = checkInRequestSchema.safeParse(json);

  if (!parsed.success) {
    return NextResponse.json(
      {
        code: "INVALID_INPUT",
        message: "Bad check-in payload",
        details: parsed.error.flatten()
      },
      { status: 400 }
    );
  }

  const assessment = assessMessage(
    parsed.data.message,
    parsed.data.frictionLevel,
    parsed.data.contextTag,
    parsed.data.stageMood
  );

  return NextResponse.json({
    sessionId: crypto.randomUUID(),
    assessment
  });
}
