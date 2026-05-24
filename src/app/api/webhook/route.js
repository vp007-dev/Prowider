import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import { Provider, WebhookEvent } from "@/lib/models";

export async function POST(request) {
  try {
    await dbConnect();
    const body = await request.json();
    const { eventId, providerId } = body;

    if (!eventId || !providerId) {
      return NextResponse.json(
        { error: "Missing eventId or providerId" },
        { status: 400 }
      );
    }

    const existingEvent = await WebhookEvent.findOne({ eventId });
    if (existingEvent) {
      return NextResponse.json({
        status: "success",
        message: "Event already processed (idempotency enforced)"
      });
    }

    const newEvent = new WebhookEvent({ eventId });
    await newEvent.save();

    if (providerId === "all") {
      await Provider.updateMany({}, { leadsReceivedCount: 0 });
    } else {
      const pId = Number(providerId);
      if (isNaN(pId)) {
        return NextResponse.json(
          { error: "Invalid providerId format" },
          { status: 400 }
        );
      }
      await Provider.updateOne({ id: pId }, { leadsReceivedCount: 0 });
    }

    return NextResponse.json({
      status: "success",
      message: "Provider quota reset completed successfully"
    });
  } catch (error) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}
