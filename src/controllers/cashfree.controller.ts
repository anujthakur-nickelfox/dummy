// Uncomment these imports to begin using these cool features!

import { inject } from "@loopback/core";
import { get, HttpErrors, JsonBodyParser, param, post, Request, requestBody, RequestContext, response, Response, RestBindings } from "@loopback/rest";
import { CommonRequestBody } from "./specs/request.spec";
import { CommonResponse } from "./specs/response.spec";
import { CashfreeService, FileUploadService } from "../services";

// import {inject} from '@loopback/core';
import { v4 as uuidv4 } from 'uuid';
import { getDocumentDirectory, getTempDirectory, moveNewDir } from "../utils";
import fs from 'fs';
import FormData from "form-data";
import axios from "axios";
export class CashfreeController {
  constructor(
    @inject('services.CashfreeService')
    public cashfreeService: CashfreeService,
    @inject('services.FileUploadService')
    public fileUploadService: FileUploadService,
  ) { }

  @post('/cashfree/authorize')
  @response(200, CommonResponse)
  async authorize(
  ): Promise<any> {
    return await this.cashfreeService.authorize();
  }

  @get('/cashfree/payout/v1/ifsc/{ifsc}')
  @response(200, CommonResponse)
  async ifscVerification(
    @param.path.string('ifsc') ifsc: string,
  ): Promise<any> {
    return await this.cashfreeService.ifscVerification(ifsc);
  }

  @post('/cashfree/verification/vehicle-rc')
  @response(200, CommonResponse)
  async vehicleRCVerification(
    @requestBody(CommonRequestBody)
    requestBody: any,
  ): Promise<any> {
    try {
      let data = {
        verification_id: uuidv4(),
        vehicle_number: requestBody.vehicleNumber,
      }
      const verification = await this.cashfreeService.vehicleRCVerification(data);
      return verification;
    } catch (error) {
      return Promise.reject(error);
    }

  }

  @post('/cashfree/verification/liveliness')
  @response(200, CommonResponse)
  async liveliness(
    @requestBody(CommonRequestBody)
    requestBody: any,
  ): Promise<any> {
    try {
      let oldPath = process.env.DOC_RELATIVE_PATH + getTempDirectory() + requestBody.image;
      // let newDir = process.env.DOC_RELATIVE_PATH + getDocumentDirectory();
      // let newPath = newDir + requestBody.image;
      // moveNewDir(oldPath, newDir, newPath);
      // const fileContent = fs.readFileSync(newPath);
      const formData = new FormData();
      formData.append('image', fs.createReadStream(oldPath), { filename: requestBody.image });
      formData.append('verification_id', uuidv4());
      console.log("FORMS DATA")
      console.log(formData)
      // const livelinessVerification = await this.cashfreeService.livelinessVerification(formData);
      const response = await axios.post(process.env.CASHFREE_API + 'verification/liveliness', formData, {
        headers: {
          'accept': 'application/json',
          'Content-Type': 'multipart/form-data',
          "x-client-id": process.env.CASHFREE_CLIENT_ID,
          "x-client-secret": process.env.CASHFREE_CLIENT_SECRET
        },
      });
      console.log("RESULT ON LIVELINESS VERIFICATION")
      console.log(response.data)

      if (response.status == 200 && response?.data && response.data.status == 'SUCCESS') {
        console.log(response.data)
        return Promise.resolve(response.data);
      } else {
        throw new HttpErrors.BadRequest('Inavlid image');
      }
    } catch (error) {
      return error;
      // console.log(error);
      // return Promise.reject(error);
    }
  }

  @post('/cashfree/verification/document/aadhaar')
  @response(200, CommonResponse)
  async aadhaarVerificationViaOcr(
    @requestBody(CommonRequestBody)
    requestBody: any,
  ): Promise<any> {
    try {
      let tempDir = process.env.DOC_RELATIVE_PATH + getTempDirectory();
      let frontImageOldPath = tempDir + requestBody.frontImage;
      let backImageOldPath = tempDir + requestBody.backImage;
      // let newDir = process.env.DOC_RELATIVE_PATH + getDocumentDirectory();
      // let frontImageNewPath = newDir + requestBody.frontImage;
      // let backImageNewPath = newDir + requestBody.backImage;
      // moveNewDir(frontImageOldPath, newDir, frontImageNewPath);
      // moveNewDir(backImageOldPath, newDir, backImageNewPath);
      const formData = new FormData();
      formData.append('front_image', fs.createReadStream(frontImageOldPath), { filename: requestBody.frontImage });
      formData.append('back_image', fs.createReadStream(backImageOldPath), { filename: requestBody.backImage });
      formData.append('verification_id', uuidv4());
      // console.log("FORMS DATA")
      // console.log(formData)
      const response = await axios.post(process.env.CASHFREE_API + 'verification/document/aadhaar', formData, {
        headers: {
          'accept': 'application/json',
          'Content-Type': 'multipart/form-data',
          "x-client-id": process.env.CASHFREE_CLIENT_ID,
          "x-client-secret": process.env.CASHFREE_CLIENT_SECRET
        },
      });
      // console.log("RESULT ON LIVELINESS VERIFICATION")
      // console.log(response.data)
      return response.data;
    } catch (error) {
      // console.log(error)
      return Promise.reject(error);

    }
  }

  @post('/cashfree/verification/document/pan')
  @response(200, CommonResponse)
  async panVerificationViaOcr(
    @requestBody(CommonRequestBody)
    requestBody: any,
  ): Promise<any> {
    try {
      let tempDir = process.env.DOC_RELATIVE_PATH + getTempDirectory();
      let frontImageOldPath = tempDir + requestBody.frontImage;
      // let newDir = process.env.DOC_RELATIVE_PATH + getDocumentDirectory();
      // let frontImageNewPath = newDir + requestBody.frontImage;
      // moveNewDir(frontImageOldPath, newDir, frontImageNewPath);
      const formData = new FormData();
      formData.append('front_image', fs.createReadStream(frontImageOldPath), { filename: requestBody.frontImage });
      formData.append('verification_id', uuidv4());
      // console.log("FORMS DATA")
      // console.log(formData)
      const response = await axios.post(process.env.CASHFREE_API + 'verification/document/pan', formData, {
        headers: {
          'accept': 'application/json',
          'Content-Type': 'multipart/form-data',
          "x-client-id": process.env.CASHFREE_CLIENT_ID,
          "x-client-secret": process.env.CASHFREE_CLIENT_SECRET
        },
      });
      // console.log("RESULT ON LIVELINESS VERIFICATION")
      // console.log(response.data)
      return response.data;
    } catch (error) {
      // console.log(error)
      return Promise.reject(error);

    }
  }

  @post('/cashfree/verification/bank-account/sync')
  @response(200, CommonResponse)
  async bankAccountVerification(
    @requestBody(CommonRequestBody)
    requestBody: any,
  ): Promise<any> {
    try {
      const verification = await this.cashfreeService.bankAccountVerification(requestBody);
      return verification;
    } catch (error) {
      return Promise.reject(error);
    }

  }

  @post('/cashfree/verification/face-match')
  @response(200, CommonResponse)
  async faceMatch(
    @requestBody(CommonRequestBody)
    requestBody: any,
  ): Promise<any> {
    try {
      let tempDir = process.env.DOC_RELATIVE_PATH + getTempDirectory();
      let firstImageOldPath = tempDir + requestBody.firstImage;
      let secondImageOldPath = tempDir + requestBody.secondImage;
      const formData = new FormData();
      formData.append('first_image', fs.createReadStream(firstImageOldPath), { filename: requestBody.firstImage });
      formData.append('second_image', fs.createReadStream(secondImageOldPath), { filename: requestBody.secondImage });
      formData.append('verification_id', uuidv4());
      const response = await axios.post(process.env.CASHFREE_API + 'verification/face-match', formData, {
        headers: {
          'accept': 'application/json',
          'Content-Type': 'multipart/form-data',
          "x-client-id": process.env.CASHFREE_CLIENT_ID,
          "x-client-secret": process.env.CASHFREE_CLIENT_SECRET
        },
      });
      return response.data;
    } catch (error) {
      // console.log(error)
      return Promise.reject(error);

    }
  }

  @post('/cashfree/verification/gstin')
  @response(200, CommonResponse)
  async gstinVerification(
    @requestBody(CommonRequestBody)
    requestBody: any,
  ): Promise<any> {
    try {
      const verification = await this.cashfreeService.gstinVerification(requestBody);
      return verification;
    } catch (error) {
      return Promise.reject(error);
    }

  }
}
