import { inject } from '@loopback/core';
import { get, param, post, Request, requestBody, Response, RestBindings } from '@loopback/rest';
import { FileUploadService } from '../services';
import {CompleteMultipartUploadCommand, CreateMultipartUploadCommand, GetObjectCommand, GetObjectCommandInput, S3Client, UploadPartCommand} from '@aws-sdk/client-s3';
import {getSignedUrl} from '@aws-sdk/s3-request-presigner';
import { authenticate } from '@loopback/authentication';
/**
 * A controller to handle file uploads using multipart/form-data media type
 */
export class FileUploadController {
  /**
   * Constructor
   * @param handler - Inject an express request handler to deal with the request
   */
  private s3Client: S3Client;
  constructor(
    @inject('services.FileUploadService')
    public fileUploadService: FileUploadService,
  ) { 
    this.s3Client = new S3Client({
      region: process.env.AWS_REGION ?? "",
      credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID ?? "",
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY ?? "",
      },
    });
  }

  /**
   * Upload a file
   * @param additionalData - Additional data to pass to the upload service
   */
  @post('/files', {
    responses: {
      200: {
        content: {
          'application/json': {
            schema: {
              type: 'object',
            },
          },
        },
        description: 'Files and fields',
      },
    },
  })
  async fileUpload(
    @requestBody.file()
    request: Request,
    @inject(RestBindings.Http.RESPONSE) response: Response,
  ): Promise<object> {
    return new Promise<object>((resolve, reject) => {
      this.fileUploadService.configureFileUpload()(request, response, (err: unknown) => {
        if (err) reject(err);
        else {
          resolve(FileUploadController.getFiles(request));
        }
      });
    });
  }

  /**
   * Get files and fields for the request
   * @param requestBody - Http request
   */
  private static getFiles(requestBody: Request) {
    const uploadedFiles = requestBody.files;
    let absoluteDest = process.env.DOC_RELATIVE_PATH != undefined ? process.env.DOC_RELATIVE_PATH : '';
    const mapper = (f: globalThis.Express.Multer.File) => ({
      fieldname: f.fieldname,
      originalname: f.originalname,
      filename: f.filename,
      encoding: f.encoding,
      mimetype: f.mimetype,
      size: f.size,
      destination: f.destination,
      url: process.env.DOC_ABSOLUTE_PATH + f.destination.replace(absoluteDest, '') + f.filename,
    });
    let files: object[] = [];
    if (Array.isArray(uploadedFiles)) {
      files = uploadedFiles.map(mapper);
    } else {
      for (const filename in uploadedFiles) {
        files.push(...uploadedFiles[filename].map(mapper));
      }
    }
    let response: any = files.length == 1 ? files[0] : files;
    return response;
  }

  @post('/upload/initiate')
  async initiateUpload(
    @requestBody() body: {fileName: string},
  ) {
    const command = new CreateMultipartUploadCommand({
      Bucket: process.env.AWS_S3_BUCKET_NAME,
      Key: `uploads/${body.fileName}`,
    });

    const response = await this.s3Client.send(command);

    return {uploadId: response.UploadId, key: `uploads/${body.fileName}`};
  }

  @post('/upload/part')
  async uploadPart(
    @requestBody({
      description: 'Chunk upload',
      required: true,
      content: {
        'multipart/form-data': {
          'x-parser': 'stream',
          schema: {
            type: 'object'
          },
        },
      },
    }) request: any,
  ) {
    const uploadMiddleware = this.fileUploadService.configureFileUpload();

    return new Promise((resolve, reject) => {
      uploadMiddleware(request, {}, async (err: any, fileName: string) => {
        if (err) {
          return reject({statusCode: 400, message: 'Chunk upload failed', error: err});
        }

        const {uploadId, partNumber, key} = request.body;
        const fileChunk = request.files[0];

        if (!fileChunk) {
          return reject({statusCode: 400, message: 'No chunk uploaded'});
        }

        const command = new UploadPartCommand({
          Bucket: process.env.AWS_S3_BUCKET_NAME,
          Key: key,
          UploadId: uploadId,
          PartNumber: parseInt(partNumber, 10),
          Body: fileChunk.buffer,
        });

        try {
          const response = await this.s3Client.send(command);
          resolve({etag: response.ETag, partNumber});
        } catch (error) {
          reject({statusCode: 500, message: 'Chunk upload failed', error});
        }
      });
    });
  }

  @post('/upload/complete')
  async completeUpload(
    @requestBody() body: {uploadId: string; key: string; parts: {etag: string; partNumber: number}[]},
  ) {
    const command = new CompleteMultipartUploadCommand({
      Bucket: process.env.AWS_S3_BUCKET_NAME,
      Key: body.key,
      UploadId: body.uploadId,
      MultipartUpload: {
        Parts: body.parts
          .sort((a, b) => a.partNumber - b.partNumber)
          .map(part => ({
            ETag: part.etag,
            PartNumber: part.partNumber,
          })),
      },
    });
    const response = await this.s3Client.send(command);

    const params2: GetObjectCommandInput = {
      Bucket: process.env.AWS_S3_BUCKET_NAME,
      Key: body.key,
    };
    const command2 = new GetObjectCommand(params2);
    const presignedUrl = await getSignedUrl(this.s3Client, command2, {expiresIn: 3600});

    return {message: 'Upload completed successfully', key: body.key.substring(body.key.indexOf("/") + 1), url: presignedUrl};
  }
  
  @get('/files/signed-url')
  async getSignedUrlForKey(
    @param.query.string('key') key: string,
  ): Promise<{url: string}> {
    if (!key) {
      throw new Error('S3 key required.');
    }

    let url = await this.fileUploadService.getSignedUrl(key)
    return {url};
  }

}
