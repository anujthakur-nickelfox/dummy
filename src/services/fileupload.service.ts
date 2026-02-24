import {GetObjectCommand, GetObjectCommandInput, S3Client} from '@aws-sdk/client-s3';
import {getSignedUrl} from '@aws-sdk/s3-request-presigner';
import {BindingScope, bind} from '@loopback/core';
import multer from 'multer';
import {getUnixTimestamp, sanitizeFileName} from '../utils';

@bind({scope: BindingScope.TRANSIENT})
export class FileUploadService {
  private s3Client: S3Client;

  constructor() {
    // Directly pass the configuration object (no array needed)
    this.s3Client = new S3Client({
      credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID ?? "",
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY ?? ""
      },
      region: process.env.AWS_REGION,
    });
  }

  /**
   * Configure `multer` options for file upload to S3 using AWS SDK v3
   */
  configureFileUpload() {
    let timestamp = getUnixTimestamp();
    const multerStorage = multer.memoryStorage(); // Store file in memory temporarily

    const upload = multer({storage: multerStorage}).any(); // Initialize multer middleware

    return (req: any, res: any, next: any) => {
      upload(req, res, async (err) => {
        if (err) {
          return next(err);
        }

        // Iterate over the files in the request
        for (const file of req.files) {
          let sanitizedFileName = sanitizeFileName(file.originalname);
          const extractedFileName = sanitizedFileName.split('.').slice(0, -1).join('.');
          const fileExtension = sanitizedFileName.split('.').pop();
          const fileName = `${extractedFileName}_${timestamp}.${fileExtension}`;
          return next(null, fileName);
          // // Prepare the S3 upload params
          // const params: PutObjectRequest = {
          //   Bucket: process.env.AWS_S3_BUCKET_NAME, // Your S3 bucket name
          //   Key: 'uploads/' + fileName, // S3 file path
          //   Body: Readable.from(file.buffer), // Stream the file content
          //   //  ACL: 'public-read', // Adjust ACL as needed
          //   ContentType: file.mimetype, // Set content type of the file
          //   ContentLength: file.size, // Explicitly set the content length

          // };

          // try {
          //   // Upload file to S3
          //   await this.s3Client.send(new PutObjectCommand(params));
          //   console.log(`File uploaded to S3: ${fileName}`);
          //   return next(null, fileName);  // FileName will be passed to the controller

          // } catch (uploadError) {
          //   console.error('Error uploading file to S3', uploadError);
          //   return next(uploadError);
          // }
        }

        // Proceed to the next middleware or route handler
        next();
      });
    };
  }

  async getSignedUrl(key: string) {
    // Generate a presigned URL for the file
    const params: GetObjectCommandInput = {
      Bucket: process.env.AWS_S3_BUCKET_NAME,
      Key: 'uploads/' + key,
    };

    const command = new GetObjectCommand(params);

    // Presigned URL with an expiration of 1 hour
    const presignedUrl = await getSignedUrl(this.s3Client, command, {expiresIn: 3600});
    return presignedUrl;
  }
}
