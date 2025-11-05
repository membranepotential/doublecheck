import {
  upload,
  uploadStream,
  initiate as initiatePreRecorded,
  get as getPreRecorded,
} from './async';
import { initiate as initiateLive, get as getLive } from './live';

export type { CallbackLiveMessage, CallbackRecordedMessage } from './types';

export default {
  upload,
  uploadStream,
  recorded: {
    initiate: initiatePreRecorded,
    get: getPreRecorded,
  },
  live: {
    initiate: initiateLive,
    get: getLive,
  },
};
