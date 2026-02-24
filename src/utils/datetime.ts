const dayjs = require("dayjs");
var utc = require('dayjs/plugin/utc')
dayjs.extend(utc)

export function getUnixTimestamp(datetime?: string) {
  let timestamp = datetime != undefined ? dayjs(datetime).utc().unix() : dayjs.utc().unix();
  return timestamp;
}

export function convertTimestampToDateFormat(timestamp?: number, format: string = 'YYYY/MM/DD', daysToAdd: number = 0) {
  let unixTimeStamp = timestamp != undefined ? timestamp : dayjs.utc().unix();
  unixTimeStamp += daysToAdd * 24 * 60 * 60;
  const date = dayjs.unix(unixTimeStamp).format(format);
  return date;
}

export function getYear(timestamp: number) {
  const date = dayjs(timestamp);
  const year = date.year();
  return year;
}

export function convertTimestampToDateAndTimeFormat(timestamp: number) {
  let formattedDate = dayjs.unix(timestamp).format('DD/MM/YYYY hh:mm A');
  return formattedDate;
}

