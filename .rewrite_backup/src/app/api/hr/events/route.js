import { connectMongoDB } from "../../../../lib/mongodb";
import Event from "../../../../models/event";
import { NextResponse } from "next/server";

export const POST = async (request) => {
  try {
    const event = await request.json();
    await connectMongoDB();

    const [day, month, year] = event.date.split("-");
    const eventDate = `${day}-${month}-${year}`;

    // Check if any event exists for the given employee IDs and date
    const existingEvents = await Event.find({
      employeeId: { $in: event.employeeIds },
      date: eventDate,
    });

    if (existingEvents.length > 0) {
      return NextResponse.json(
        {
          message: `An event already exists for one or more employees on the specified date`,
        },
        { status: 400 }
      );
    }

    // If no existing events, create new events
    for (const employeeId of event.employeeIds) {
      await Event.create({
        ...event,
        employeeId: employeeId,
      });
    }

    return NextResponse.json({ message: "Events added" }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
};

export const GET = async (request) => {
  try {
    await connectMongoDB();

    const events = await Event.find();

    return new Response(JSON.stringify(events), { status: 200 });
  } catch (error) {
    return new Response("Failed to fetch all events", { status: 500 });
  }
};

export const PATCH = async (request) => {
  try {
    await connectMongoDB();
    const eventData = await request.json();

    const { _id, employeeId, date, startTime, endTime, description, color } =
      eventData;

    const existingEvent = await Event.findById(_id);

    if (!existingEvent) {
      return new Response("Event not found", { status: 404 });
    }

    existingEvent.employeeId = employeeId;
    existingEvent.date = date;
    existingEvent.startTime = startTime;
    existingEvent.endTime = endTime;
    existingEvent.description = description;
    existingEvent.color = color;

    await existingEvent.save();
    return new Response("Successfully updated the event", { status: 200 });
  } catch (error) {
    return new Response(`Error updating event: `, { status: 500 });
  }
};

export const DELETE = async (request) => {
  try {
    await connectMongoDB();
    const { _id } = await request.json();

    await Event.findByIdAndDelete(_id);

    return new Response("Event deleted successfully", { status: 200 });
  } catch (error) {
    return new Response("Failed to delete event", { status: 500 });
  }
};
