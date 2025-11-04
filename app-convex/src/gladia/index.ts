import {
  upload,
  initiate as initiatePreRecorded,
  get as getPreRecorded,
} from './async';
import { initiate as initiateLive, get as getLive } from './live';

export type { CallbackLiveMessage } from './types';

export default {
  upload,
  preRecorded: {
    initiate: initiatePreRecorded,
    get: getPreRecorded,
  },
  live: {
    initiate: initiateLive,
    get: getLive,
  },
};
