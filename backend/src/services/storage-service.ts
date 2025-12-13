import { S3Client, PutObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { config } from '../config/index.js';
import { ApiError } from '../utils/api-response.js';

let s3Client: S3Client | null = null;

/**
 * Initialize S3 client
 */
function getS3Client(): S3Client {
  if (!config.aws.accessKeyId || !config.aws.secretAccessKey) {
    throw ApiError.internal('AWS credentials not configured');
  }
  
  if (!s3Client) {
    s3Client = new S3Client({
      region: config.aws.region,
      credentials: {
        accessKeyId: config.aws.accessKeyId,
        secretAccessKey: config.aws.secretAccessKey,
      },
    });
  }
  
  return s3Client;
}

/**
 * Generate a presigned URL for uploading a file to S3
 * 
 * @param key - The S3 object key (file path)
 * @param contentType - MIME type of the file
 * @param expiresIn - URL expiration time in seconds (default: 1 hour)
 * @returns Presigned upload URL
 */
export async function getUploadUrl(
  key: string,
  contentType: string,
  expiresIn: number = 3600
): Promise<string> {
  const client = getS3Client();
  
  const command = new PutObjectCommand({
    Bucket: config.aws.s3Bucket,
    Key: key,
    ContentType: contentType,
  });
  
  try {
    const url = await getSignedUrl(client, command, { expiresIn });
    return url;
  } catch (error) {
    console.error('S3 presigned URL error:', error);
    throw ApiError.internal('Failed to generate upload URL');
  }
}

/**
 * Generate a presigned URL for downloading a file from S3
 * 
 * @param key - The S3 object key (file path)
 * @param expiresIn - URL expiration time in seconds (default: 1 hour)
 * @returns Presigned download URL
 */
export async function getDownloadUrl(
  key: string,
  expiresIn: number = 3600
): Promise<string> {
  const client = getS3Client();
  
  const command = new GetObjectCommand({
    Bucket: config.aws.s3Bucket,
    Key: key,
  });
  
  try {
    const url = await getSignedUrl(client, command, { expiresIn });
    return url;
  } catch (error) {
    console.error('S3 presigned URL error:', error);
    throw ApiError.internal('Failed to generate download URL');
  }
}

/**
 * Generate a unique file key for S3
 * 
 * @param filename - Original filename
 * @param prefix - Optional folder prefix
 * @returns Unique S3 key
 */
export function generateFileKey(filename: string, prefix: string = 'uploads'): string {
  const timestamp = Date.now();
  const randomId = Math.random().toString(36).substring(2, 15);
  const safeFilename = filename.replace(/[^a-zA-Z0-9.-]/g, '_');
  
  return `${prefix}/${timestamp}-${randomId}-${safeFilename}`;
}

/**
 * Check if S3 service is available
 */
export function isS3Available(): boolean {
  return !!(config.aws.accessKeyId && config.aws.secretAccessKey);
}
