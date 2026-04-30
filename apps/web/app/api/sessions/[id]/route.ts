import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json(
    {
      code: "CLIENT_LOCAL_STORAGE",
      message:
        "Route A stores session detail in the current browser only. Read session detail from client-side state."
    },
    { status: 501 }
  );
}
