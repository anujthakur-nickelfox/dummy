import { BindingScope, inject, injectable } from '@loopback/core';
import { repository } from '@loopback/repository';
import { SettingRepository } from '../repositories';
import { getUnixTimestamp } from '../utils';
import _ from 'lodash';
import { tSettingFilter } from '../types';


@injectable({ scope: BindingScope.TRANSIENT })
export class SettingService {
  constructor(
    @repository(SettingRepository)
    public settingRepository: SettingRepository,
  ) { }


  /**
   * Save settings
   * @param settingData - setting data
   * @param transaction - transaction
   */
  async saveSettings(
    settingData: any,
  ): Promise<boolean> {
    try {
      let timestamp = getUnixTimestamp();
      let settings = settingData.settings;
      let settingKeys = Object.keys(settings);
      let findWhere: any = {
        settingKey: { inq: settingKeys }
      };
      if (settingData.relatedId) findWhere.relatedId = settingData.relatedId;
      if (settingData.relatedType) findWhere.relatedType = settingData.relatedType;
      //+ find existng settings
      const findSettings = await this.settingRepository.find({
        where: findWhere
      });
      let existingSettingKeys: any[] = [];
      if (findSettings.length > 0) {
        for (const iterator of findSettings) {
          existingSettingKeys.push(iterator.settingKey);
        }
      }
      //- find existng settings
      //+ save settings
      for (const [key, value] of Object.entries(settings)) {
        let prepareData: any = {
          settingKey: key,
          settingValue: value,
          status: 1
        };
        if (settingData.relatedId) prepareData.relatedId = settingData.relatedId;
        if (settingData.relatedType) prepareData.relatedType = settingData.relatedType;
        if (existingSettingKeys.includes(key)) {
          prepareData.updated = timestamp;
          let where = {
            settingKey: key
          };
          const update = await this.settingRepository.updateAll(prepareData, where);
        } else {
          if (typeof value == 'string' && value == '') continue;
          prepareData.created = timestamp;
          prepareData.settingRef = settingData.settingRef;
          await this.settingRepository.create(prepareData);
        }
      }
      //+ save settings
      return Promise.resolve(true);
    } catch (error) {
      return Promise.reject(error);
    }
  }


  /**
   * Get settings
   * @param filter - filter
   * @param origin - origin ('l' or 'g')
   */
  async getSettings(filter?: tSettingFilter) {
    let settings: any = {};
    //+ add filter
    let where: any = {
      status: 1
    };
    if (filter?.settingKey && filter.settingKey != '') {
      where.settingKey = filter.settingKey;
    }
    if (filter?.settingRef && filter.settingRef != '') {
      where.settingRef = filter.settingRef;
    }
    if (filter?.settingRef && filter.settingRef != '') {
      where.settingRef = filter.settingRef;
    }
    //- add filter
    //+ find records
    const findSettings = await this.settingRepository.find({
      where: where
    });
    //- find records
    //+ prepare response according to master(super admin) settings
    for (const iterator of findSettings) {
      let settingKey: any = iterator.settingKey;
      settings[settingKey] = iterator.settingValue;
    }
    //- prepare response according to master(super admin) settings
    return Promise.resolve(settings);
  }

}
