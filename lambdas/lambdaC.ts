/* eslint-disable import/extensions, import/no-absolute-path */
import { SQSHandler } from "aws-lambda";
import { PutCommand } from "@aws-sdk/lib-dynamodb";
import { Order } from "../shared/types";
import { createDDbDocClient } from "../shared/db";

const ddbDocClient = createDDbDocClient();

export const handler: SQSHandler = async (event) => {
  console.log("Event ", JSON.stringify(event));

  // From the SNS Fan out pattern lab
  for (const record of event.Records) {
    const recordBody = JSON.parse(record.body); // Parse SQS message
    const snsMessage: Order = JSON.parse(recordBody.Message); // Parse SNS message

    // From the SES service lab
    await ddbDocClient.send(
      new PutCommand({
        TableName: process.env.TABLE_NAME,
        Item: {
        // Keep all the order fields and add the timestamp for Q4
          ...snsMessage,
          timeStamp: new Date().toString(),
        },
      })
    );
  }
};