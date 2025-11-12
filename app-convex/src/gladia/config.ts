export default {
  region: 'eu-west', // Should make this dependent on where the client comes from
  endpointing: 0.1, // How many seconds of silence before an utterance gets closed
  maximumDurationWithoutEndpointing: 10, // How long an utterance is at most
  codeSwitching: false, // Do we support multiple languages in the same utterance
  languages: [], // Which languages are supported, leave empty for auto-detect
  audioEnhancer: false, // Not sure what that does
  speechThreshold: 0.8, // Not sure what that does
  chapterization: false, // Maybe useful for topic detection
};
