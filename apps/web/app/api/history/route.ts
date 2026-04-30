import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json(
    {
      code: "CLIENT_LOCAL_STORAGE",
      message:
        "Route A stores history in the current browser only. Read history from the client-side state center."
    },
    { status: 501 }
  );
}
