import { NextResponse } from "next/server";
import { allocateLead } from "@/lib/allocator";

export async function POST(request) {
  try {
    const body = await request.json();
    const { name, phone, city, serviceId, description } = body;

    if (!name || !phone || !city || !serviceId || !description) {
      return NextResponse.json(
        { error: "All input fields are required" },
        { status: 400 }
      );
    }

    const result = await allocateLead({
      name,
      phone,
      city,
      serviceId,
      description
    });

    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    const status = error.message.includes("Duplicate") ? 400 : 500;
    return NextResponse.json(
      { error: error.message },
      { status }
    );
  }
}
