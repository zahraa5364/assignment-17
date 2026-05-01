import {
  S3Event,
  S3EventRecord,
  Context,
  Callback,
} from "aws-lambda";
import {
  S3Client,
  GetObjectCommand,
  PutObjectCommand,
  DeleteObjectCommand,
} from "@aws-sdk/client-s3";

const s3 = new S3Client({ region: process.env.AWS_REGION });

async function streamToBuffer(stream: AsyncIterable<Uint8Array>): Promise<Buffer> {
  const chunks: Uint8Array[] = [];
  for await (const chunk of stream) {
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

export const handler = async (
  event: S3Event,
  context: Context,
  callback: Callback
): Promise<void> => {
  console.log("Lambda triggered with event:", JSON.stringify(event, null, 2));

  try {
    for (const record of event.Records) {
      await processRecord(record);
    }

    callback(null, {
      statusCode: 200,
      body: JSON.stringify({ message: "Files processed successfully" }),
    });
  } catch (error) {
    console.error("Lambda error:", error);
    callback(error as Error);
  }
};

async function processRecord(record: S3EventRecord): Promise<void> {
  const bucketName = record.s3.bucket.name;
  const key = decodeURIComponent(record.s3.object.key.replace(/\+/g, " "));
  const eventName = record.eventName;

  console.log(`Event: ${eventName} | Bucket: ${bucketName} | Key: ${key}`);

  if (eventName.startsWith("ObjectCreated")) {
    await handleFileCreated(bucketName, key);
  }

  if (eventName.startsWith("ObjectRemoved")) {
    await handleFileDeleted(bucketName, key);
  }
}

async function handleFileCreated(bucket: string, key: string): Promise<void> {
  const isImage = /\.(jpg|jpeg|png|webp)$/i.test(key);
  if (!isImage) {
    console.log(`Skipping non-image file: ${key}`);
    return;
  }

  if (key.includes("/thumbnails/")) {
    console.log("Skipping thumbnail:", key);
    return;
  }

  const getResponse = await s3.send(
    new GetObjectCommand({ Bucket: bucket, Key: key })
  );

  if (!getResponse.Body) {
    throw new Error(`Could not get file: ${key}`);
  }

  const originalBuffer = await streamToBuffer(
    getResponse.Body as AsyncIterable<Uint8Array>
  );

  
  const thumbnailBuffer = originalBuffer;

  const thumbnailKey = key.replace(/^([^/]+)\//, "$1/thumbnails/");

  await s3.send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: thumbnailKey,
      Body: thumbnailBuffer,
      ContentType: getResponse.ContentType || "image/jpeg",
      Metadata: {
        "original-key": key,
        "processed-by": "lambda",
        "processed-at": new Date().toISOString(),
      },
    })
  );

  console.log(`Thumbnail saved: ${thumbnailKey}`);

  console.log("File metadata:", {
    key,
    size: getResponse.ContentLength,
    contentType: getResponse.ContentType,
    lastModified: getResponse.LastModified,
  });
}

async function handleFileDeleted(bucket: string, key: string): Promise<void> {
  if (key.includes("/thumbnails/")) return;

  const thumbnailKey = key.replace(/^([^/]+)\//, "$1/thumbnails/");

  try {
    await s3.send(
      new DeleteObjectCommand({ Bucket: bucket, Key: thumbnailKey })
    );
    console.log(`Deleted thumbnail: ${thumbnailKey}`);
  } catch {
    console.log(`Thumbnail not found (skipped): ${thumbnailKey}`);
  }
}
