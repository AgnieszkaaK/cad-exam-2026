/* eslint-disable import/extensions, import/no-absolute-path */
import { SNSHandler } from "aws-lambda";
import { PutCommand } from "@aws-sdk/lib-dynamodb";
import { DBEventItem, Event, EventType, VenueType } from "../shared/types";
import { createDDbDocClient } from "../shared/db";

const ddbDocClient = createDDbDocClient();

export const handler: SNSHandler = async (event) => {
  console.log("Event ", JSON.stringify(event));

// Loop through the records like in processImage.ts (Messaging Step 02)
for (const record of event.Records) {

  // Read the SNS message and attributes like in addImageMetadata.ts (Messaging Step 06)
  const message: Event = JSON.parse(record.Sns.Message);
  const venueType = record.Sns.MessageAttributes.venue_type.Value.toString() as VenueType;
  const eventType =
    record.Sns.MessageAttributes.event_type.Value.toString() as EventType;

  const item: DBEventItem = {
    id: message.id,
    title: message.title,
    capacity: message.capacity,
    ticketPrice: message.ticketPrice,
    venueType,
    eventType,
    };
  // Save the item like in persistImageData.ts (Messaging Step 04)
  await ddbDocClient.send(
    new PutCommand({
      TableName: process.env.TABLE_NAME,
      Item: item,
      })
    );
  }
};