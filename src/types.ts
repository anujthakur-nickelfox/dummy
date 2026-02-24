
import {RequestHandler} from 'express-serve-static-core';

export type tFileUploadHandler = RequestHandler;

export interface iUploadFile {
  destination?: string;
  fileName?: string;
}

export type tRoleFilter = {
  status: number
}

export type tCustomerFilter = {
  status: number;
}

export type tFaqFilter = {
  status: number;
  faqcategoryId: number
}

export type tFaqcategoryFilter = {
  status: number
}

export type tSettingFilter = {
  settingRef: string;
  settingKey: string;
}

export type tCutoftimeFilter = {
  status: number;
  mealtypeId: number;
}