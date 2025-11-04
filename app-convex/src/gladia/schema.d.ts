export interface paths {
    "/v2/upload": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Upload an audio file or provide an audio URL for processing */
        post: operations["FileController_upload_v2"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/audio/text/audio-transcription": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["AudioToTextController_audioTranscription"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v2/transcription": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get transcription jobs based on query parameters */
        get: operations["TranscriptionController_list_v2"];
        put?: never;
        /** Initiate a new transcription job */
        post: operations["TranscriptionController_initPreRecordedJob_v2"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v2/transcription/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get the transcription job's metadata */
        get: operations["TranscriptionController_getTranscript_v2"];
        put?: never;
        post?: never;
        /** Delete the transcription job */
        delete: operations["TranscriptionController_deleteTranscript_v2"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v2/transcription/{id}/file": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Download the audio file used for this transcription job */
        get: operations["TranscriptionController_getAudio_v2"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/video/text/video-transcription": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["VideoToTextController_videoTranscription"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/history": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get the history of all your jobs */
        get: operations["HistoryController_getList_v1"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v2/pre-recorded": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get pre recorded jobs based on query parameters */
        get: operations["PreRecordedController_getPreRecordedJobs_v2"];
        put?: never;
        /** Initiate a new pre recorded job */
        post: operations["PreRecordedController_initPreRecordedJob_v2"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v2/pre-recorded/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get the pre recorded job's metadata */
        get: operations["PreRecordedController_getPreRecordedJob_v2"];
        put?: never;
        post?: never;
        /** Delete the pre recorded job */
        delete: operations["PreRecordedController_deletePreRecordedJob_v2"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v2/pre-recorded/{id}/file": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Download the audio file used for this pre recorded job */
        get: operations["PreRecordedController_getAudio_v2"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v2/live": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get live jobs based on query parameters */
        get: operations["StreamingController_getStreamingJobs_v2"];
        put?: never;
        /** Initiate a new live job */
        post: operations["StreamingController_initStreamingSession_v2"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v2/live/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get the live job's metadata */
        get: operations["StreamingController_getStreamingJob_v2"];
        put?: never;
        post?: never;
        /** Delete the live job */
        delete: operations["StreamingController_deleteStreamingJob_v2"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v2/live/{id}/file": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Download the audio file used for this live job */
        get: operations["StreamingController_getAudio_v2"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
}
export interface webhooks {
    "transcription.created": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** @description Sent when a pre-recorded transcription job has been created */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: {
                content: {
                    "application/json": components["schemas"]["WebhookTranscriptionCreatedPayload"];
                };
            };
            responses: never;
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "transcription.success": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** @description Sent when a pre-recorded transcription job is done and its results are available */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: {
                content: {
                    "application/json": components["schemas"]["WebhookTranscriptionSuccessPayload"];
                };
            };
            responses: never;
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "transcription.error": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** @description Sent when an error occurred on a pre-recorded transcription job */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: {
                content: {
                    "application/json": components["schemas"]["WebhookTranscriptionErrorPayload"];
                };
            };
            responses: never;
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "live.start_session": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** @description Sent when a live session has been initiated */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: {
                content: {
                    "application/json": components["schemas"]["WebhookLiveStartSessionPayload"];
                };
            };
            responses: never;
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "live.start_recording": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** @description Sent when we received the first audio chunk of a live session */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: {
                content: {
                    "application/json": components["schemas"]["WebhookLiveStartRecordingPayload"];
                };
            };
            responses: never;
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "live.end_recording": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** @description Sent when the live session recording has ended */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: {
                content: {
                    "application/json": components["schemas"]["WebhookLiveEndRecordingPayload"];
                };
            };
            responses: never;
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "live.end_session": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** @description Sent when the live session post-processing has ended and the results are available */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: {
                content: {
                    "application/json": components["schemas"]["WebhookLiveEndSessionPayload"];
                };
            };
            responses: never;
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
}
export interface components {
    schemas: {
        UploadBody: Record<string, never>;
        AudioUploadMetadataDTO: {
            /**
             * Format: uuid
             * @description Uploaded audio file ID
             * @example 6c09400e-23d2-4bd2-be55-96a5ececfa3b
             */
            id: string;
            /**
             * @description Uploaded audio filename
             * @example short-audio-en-16000.wav
             */
            filename: string;
            /**
             * Format: uri
             * @description Uploaded audio source
             * @example http://files.gladia.io/example/audio-transcription/split_infinity.wav
             */
            source?: string;
            /**
             * Format: uuid
             * @description Uploaded audio detected extension
             * @example wav
             */
            extension: string;
            /**
             * @description Uploaded audio size
             * @example 365702
             */
            size: number;
            /**
             * @description Uploaded audio duration
             * @example 4.145782
             */
            audio_duration: number;
            /**
             * @description Uploaded audio channel numbers
             * @example 1
             */
            number_of_channels: number;
        };
        AudioUploadResponse: {
            /**
             * Format: uri
             * @description Uploaded audio file Gladia URL
             * @example https://api.gladia.io/file/6c09400e-23d2-4bd2-be55-96a5ececfa3b
             */
            audio_url: string;
            /** @description Uploaded audio file detected metadata */
            audio_metadata: components["schemas"]["AudioUploadMetadataDTO"];
        };
        TranscriptionMetadataDTO: {
            /**
             * @description Duration of the transcribed audio file
             * @example 3600
             */
            audio_duration: number;
            /**
             * @description Number of distinct channels in the transcribed audio file
             * @example 1
             */
            number_of_distinct_channels: number;
            /**
             * @description Billed duration in seconds (audio_duration * number_of_distinct_channels)
             * @example 3600
             */
            billing_time: number;
            /**
             * @description Duration of the transcription in seconds
             * @example 20
             */
            transcription_time: number;
        };
        /** @enum {string} */
        TranscriptionLanguageCodeEnum: "af" | "am" | "ar" | "as" | "az" | "ba" | "be" | "bg" | "bn" | "bo" | "br" | "bs" | "ca" | "cs" | "cy" | "da" | "de" | "el" | "en" | "es" | "et" | "eu" | "fa" | "fi" | "fo" | "fr" | "gl" | "gu" | "ha" | "haw" | "he" | "hi" | "hr" | "ht" | "hu" | "hy" | "id" | "is" | "it" | "ja" | "jw" | "ka" | "kk" | "km" | "kn" | "ko" | "la" | "lb" | "ln" | "lo" | "lt" | "lv" | "mg" | "mi" | "mk" | "ml" | "mn" | "mr" | "ms" | "mt" | "my" | "ne" | "nl" | "nn" | "no" | "oc" | "pa" | "pl" | "ps" | "pt" | "ro" | "ru" | "sa" | "sd" | "si" | "sk" | "sl" | "sn" | "so" | "sq" | "sr" | "su" | "sv" | "sw" | "ta" | "te" | "tg" | "th" | "tk" | "tl" | "tr" | "tt" | "uk" | "ur" | "uz" | "vi" | "yi" | "yo" | "zh";
        AddonErrorDTO: {
            /**
             * @description Status code of the addon error
             * @example 500
             */
            status_code: number;
            /** @description Reason of the addon error */
            exception: string;
            /** @description Detailed message of the addon error */
            message: string;
        };
        SentencesDTO: {
            /** @description The audio intelligence model succeeded to get a valid output */
            success: boolean;
            /** @description The audio intelligence model returned an empty value */
            is_empty: boolean;
            /** @description Time audio intelligence model took to complete the task */
            exec_time: number;
            /** @description `null` if `success` is `true`. Contains the error details of the failed model */
            error: components["schemas"]["AddonErrorDTO"] | null;
            /** @description If `sentences` has been enabled, transcription as sentences. */
            results: string[] | null;
        };
        /** @enum {string} */
        SubtitlesFormatEnum: "srt" | "vtt";
        SubtitleDTO: {
            /**
             * @description Format of the current subtitle
             * @example srt
             */
            format: components["schemas"]["SubtitlesFormatEnum"];
            /** @description Transcription on the asked subtitle format */
            subtitles: string;
        };
        WordDTO: {
            /** @description Spoken word */
            word: string;
            /** @description Start timestamps in seconds of the spoken word */
            start: number;
            /** @description End timestamps in seconds of the spoken word */
            end: number;
            /** @description Confidence on the transcribed word (1 = 100% confident) */
            confidence: number;
        };
        UtteranceDTO: {
            /** @description Start timestamp in seconds of this utterance */
            start: number;
            /** @description End timestamp in seconds of this utterance */
            end: number;
            /** @description Confidence on the transcribed utterance (1 = 100% confident) */
            confidence: number;
            /** @description Audio channel of where this utterance has been transcribed from */
            channel: number;
            /** @description If `diarization` enabled, speaker identification number */
            speaker?: number;
            /** @description List of words of the utterance, split by timestamp */
            words: components["schemas"]["WordDTO"][];
            /** @description Transcription for this utterance */
            text: string;
            /**
             * @description Spoken language in this utterance
             * @example en
             */
            language: components["schemas"]["TranscriptionLanguageCodeEnum"];
        };
        TranscriptionDTO: {
            /** @description All transcription on text format without any other information */
            full_transcript: string;
            /**
             * @description All the detected languages in the audio sorted from the most detected to the less detected
             * @example [
             *       "en"
             *     ]
             */
            languages: components["schemas"]["TranscriptionLanguageCodeEnum"][];
            /** @description If `sentences` has been enabled, sentences results */
            sentences?: components["schemas"]["SentencesDTO"][];
            /** @description If `subtitles` has been enabled, subtitles results */
            subtitles?: components["schemas"]["SubtitleDTO"][];
            /** @description Transcribed speech utterances present in the audio */
            utterances: components["schemas"]["UtteranceDTO"][];
        };
        /** @enum {string} */
        TranslationLanguageCodeEnum: "af" | "am" | "ar" | "as" | "az" | "ba" | "be" | "bg" | "bn" | "bo" | "br" | "bs" | "ca" | "cs" | "cy" | "da" | "de" | "el" | "en" | "es" | "et" | "eu" | "fa" | "fi" | "fo" | "fr" | "gl" | "gu" | "ha" | "haw" | "he" | "hi" | "hr" | "ht" | "hu" | "hy" | "id" | "is" | "it" | "ja" | "jw" | "ka" | "kk" | "km" | "kn" | "ko" | "la" | "lb" | "ln" | "lo" | "lt" | "lv" | "mg" | "mi" | "mk" | "ml" | "mn" | "mr" | "ms" | "mt" | "my" | "ne" | "nl" | "nn" | "no" | "oc" | "pa" | "pl" | "ps" | "pt" | "ro" | "ru" | "sa" | "sd" | "si" | "sk" | "sl" | "sn" | "so" | "sq" | "sr" | "su" | "sv" | "sw" | "ta" | "te" | "tg" | "th" | "tk" | "tl" | "tr" | "tt" | "uk" | "ur" | "uz" | "vi" | "wo" | "yi" | "yo" | "zh";
        TranslationResultDTO: {
            /** @description Contains the error details of the failed addon */
            error: components["schemas"]["AddonErrorDTO"] | null;
            /** @description All transcription on text format without any other information */
            full_transcript: string;
            /**
             * @description All the detected languages in the audio sorted from the most detected to the less detected
             * @example [
             *       "en"
             *     ]
             */
            languages: components["schemas"]["TranslationLanguageCodeEnum"][];
            /** @description If `sentences` has been enabled, sentences results for this translation */
            sentences?: components["schemas"]["SentencesDTO"][];
            /** @description If `subtitles` has been enabled, subtitles results for this translation */
            subtitles?: components["schemas"]["SubtitleDTO"][];
            /** @description Transcribed speech utterances present in the audio */
            utterances: components["schemas"]["UtteranceDTO"][];
        };
        TranslationDTO: {
            /** @description The audio intelligence model succeeded to get a valid output */
            success: boolean;
            /** @description The audio intelligence model returned an empty value */
            is_empty: boolean;
            /** @description Time audio intelligence model took to complete the task */
            exec_time: number;
            /** @description `null` if `success` is `true`. Contains the error details of the failed model */
            error: components["schemas"]["AddonErrorDTO"] | null;
            /** @description List of translated transcriptions, one for each `target_languages` */
            results: components["schemas"]["TranslationResultDTO"][] | null;
        };
        SummarizationDTO: {
            /** @description The audio intelligence model succeeded to get a valid output */
            success: boolean;
            /** @description The audio intelligence model returned an empty value */
            is_empty: boolean;
            /** @description Time audio intelligence model took to complete the task */
            exec_time: number;
            /** @description `null` if `success` is `true`. Contains the error details of the failed model */
            error: components["schemas"]["AddonErrorDTO"] | null;
            /** @description If `summarization` has been enabled, summary of the transcription */
            results: string | null;
        };
        ModerationDTO: {
            /** @description The audio intelligence model succeeded to get a valid output */
            success: boolean;
            /** @description The audio intelligence model returned an empty value */
            is_empty: boolean;
            /** @description Time audio intelligence model took to complete the task */
            exec_time: number;
            /** @description `null` if `success` is `true`. Contains the error details of the failed model */
            error: components["schemas"]["AddonErrorDTO"] | null;
            /** @description If `moderation` has been enabled, moderated transcription */
            results: string | null;
        };
        NamedEntityRecognitionDTO: {
            /** @description The audio intelligence model succeeded to get a valid output */
            success: boolean;
            /** @description The audio intelligence model returned an empty value */
            is_empty: boolean;
            /** @description Time audio intelligence model took to complete the task */
            exec_time: number;
            /** @description `null` if `success` is `true`. Contains the error details of the failed model */
            error: components["schemas"]["AddonErrorDTO"] | null;
            /** @description If `named_entity_recognition` has been enabled, the detected entities. */
            entity: string;
        };
        NamesConsistencyDTO: {
            /** @description The audio intelligence model succeeded to get a valid output */
            success: boolean;
            /** @description The audio intelligence model returned an empty value */
            is_empty: boolean;
            /** @description Time audio intelligence model took to complete the task */
            exec_time: number;
            /** @description `null` if `success` is `true`. Contains the error details of the failed model */
            error: components["schemas"]["AddonErrorDTO"] | null;
            /** @description If `name_consistency` has been enabled, Gladia will improve the consistency of the names across the transcription */
            results: string;
        };
        SpeakerReidentificationDTO: {
            /** @description The audio intelligence model succeeded to get a valid output */
            success: boolean;
            /** @description The audio intelligence model returned an empty value */
            is_empty: boolean;
            /** @description Time audio intelligence model took to complete the task */
            exec_time: number;
            /** @description `null` if `success` is `true`. Contains the error details of the failed model */
            error: components["schemas"]["AddonErrorDTO"] | null;
            /** @description If `speaker_reidentification` has been enabled, results of the AI speaker reidentification. */
            results: string;
        };
        StructuredDataExtractionDTO: {
            /** @description The audio intelligence model succeeded to get a valid output */
            success: boolean;
            /** @description The audio intelligence model returned an empty value */
            is_empty: boolean;
            /** @description Time audio intelligence model took to complete the task */
            exec_time: number;
            /** @description `null` if `success` is `true`. Contains the error details of the failed model */
            error: components["schemas"]["AddonErrorDTO"] | null;
            /** @description If `structured_data_extraction` has been enabled, results of the AI structured data extraction for the defined classes. */
            results: string;
        };
        SentimentAnalysisDTO: {
            /** @description The audio intelligence model succeeded to get a valid output */
            success: boolean;
            /** @description The audio intelligence model returned an empty value */
            is_empty: boolean;
            /** @description Time audio intelligence model took to complete the task */
            exec_time: number;
            /** @description `null` if `success` is `true`. Contains the error details of the failed model */
            error: components["schemas"]["AddonErrorDTO"] | null;
            /** @description If `sentiment_analysis` has been enabled, Gladia will analyze the sentiments and emotions of the audio */
            results: string;
        };
        AudioToLlmResultDTO: {
            /** @description The prompt used */
            prompt: string | null;
            /** @description The result of the AI analysis */
            response: string | null;
        };
        AudioToLlmDTO: {
            /** @description The audio intelligence model succeeded to get a valid output */
            success: boolean;
            /** @description The audio intelligence model returned an empty value */
            is_empty: boolean;
            /** @description Time audio intelligence model took to complete the task */
            exec_time: number;
            /** @description `null` if `success` is `true`. Contains the error details of the failed model */
            error: components["schemas"]["AddonErrorDTO"] | null;
            /** @description The result from a specific prompt */
            results: components["schemas"]["AudioToLlmResultDTO"] | null;
        };
        AudioToLlmListDTO: {
            /** @description The audio intelligence model succeeded to get a valid output */
            success: boolean;
            /** @description The audio intelligence model returned an empty value */
            is_empty: boolean;
            /** @description Time audio intelligence model took to complete the task */
            exec_time: number;
            /** @description `null` if `success` is `true`. Contains the error details of the failed model */
            error: components["schemas"]["AddonErrorDTO"] | null;
            /** @description If `audio_to_llm` has been enabled, results of the AI custom analysis */
            results: components["schemas"]["AudioToLlmDTO"][] | null;
        };
        DisplayModeDTO: {
            /** @description The audio intelligence model succeeded to get a valid output */
            success: boolean;
            /** @description The audio intelligence model returned an empty value */
            is_empty: boolean;
            /** @description Time audio intelligence model took to complete the task */
            exec_time: number;
            /** @description `null` if `success` is `true`. Contains the error details of the failed model */
            error: components["schemas"]["AddonErrorDTO"] | null;
            /** @description If `display_mode` has been enabled, proposes an alternative display output. */
            results: string[] | null;
        };
        ChapterizationDTO: {
            /** @description The audio intelligence model succeeded to get a valid output */
            success: boolean;
            /** @description The audio intelligence model returned an empty value */
            is_empty: boolean;
            /** @description Time audio intelligence model took to complete the task */
            exec_time: number;
            /** @description `null` if `success` is `true`. Contains the error details of the failed model */
            error: components["schemas"]["AddonErrorDTO"] | null;
            /** @description If `chapterization` has been enabled, will generate chapters name for different parts of the given audio. */
            results: {
                [key: string]: unknown;
            };
        };
        DiarizationDTO: {
            /** @description The audio intelligence model succeeded to get a valid output */
            success: boolean;
            /** @description The audio intelligence model returned an empty value */
            is_empty: boolean;
            /** @description Time audio intelligence model took to complete the task */
            exec_time: number;
            /** @description `null` if `success` is `true`. Contains the error details of the failed model */
            error: components["schemas"]["AddonErrorDTO"] | null;
            /** @description [Deprecated] If `diarization` has been enabled, the diarization result will appear here */
            results: components["schemas"]["UtteranceDTO"][];
        };
        TranscriptionResultDTO: {
            /** @description Metadata for the given transcription & audio file */
            metadata: components["schemas"]["TranscriptionMetadataDTO"];
            /** @description Transcription of the audio speech */
            transcription?: components["schemas"]["TranscriptionDTO"];
            /** @description If `translation` has been enabled, translation of the audio speech transcription */
            translation?: components["schemas"]["TranslationDTO"];
            /** @description If `summarization` has been enabled, summarization of the audio speech transcription */
            summarization?: components["schemas"]["SummarizationDTO"];
            /** @description If `moderation` has been enabled, moderation of the audio speech transcription */
            moderation?: components["schemas"]["ModerationDTO"];
            /** @description If `named_entity_recognition` has been enabled, the detected entities */
            named_entity_recognition?: components["schemas"]["NamedEntityRecognitionDTO"];
            /** @description If `name_consistency` has been enabled, Gladia will improve consistency of the names accross the transcription */
            name_consistency?: components["schemas"]["NamesConsistencyDTO"];
            /** @description If `speaker_reidentification` has been enabled, results of the AI speaker reidentification. */
            speaker_reidentification?: components["schemas"]["SpeakerReidentificationDTO"];
            /** @description If `structured_data_extraction` has been enabled, structured data extraction results */
            structured_data_extraction?: components["schemas"]["StructuredDataExtractionDTO"];
            /** @description If `sentiment_analysis` has been enabled, sentiment analysis of the audio speech transcription */
            sentiment_analysis?: components["schemas"]["SentimentAnalysisDTO"];
            /** @description If `audio_to_llm` has been enabled, audio to llm results of the audio speech transcription */
            audio_to_llm?: components["schemas"]["AudioToLlmListDTO"];
            /**
             * @deprecated
             * @description If `sentences` has been enabled, sentences of the audio speech transcription. Deprecated: content will move to the `transcription` object.
             */
            sentences?: components["schemas"]["SentencesDTO"];
            /** @description If `display_mode` has been enabled, the output will be reordered, creating new utterances when speakers overlapped */
            display_mode?: components["schemas"]["DisplayModeDTO"];
            /** @description If `chapterization` has been enabled, will generate chapters name for different parts of the given audio. */
            chapterization?: components["schemas"]["ChapterizationDTO"];
            /** @description If `diarization` has been requested and an error has occurred, the result will appear here */
            diarization?: components["schemas"]["DiarizationDTO"];
        };
        CallbackTranscriptionSuccessPayload: {
            /**
             * Format: uuid
             * @description Id of the job
             * @example 45463597-20b7-4af7-b3b3-f5fb778203ab
             */
            id: string;
            /**
             * @description Type of event
             * @default transcription.success
             * @example transcription.success
             * @enum {string}
             */
            event?: "transcription.success";
            /** @description Result of the transcription */
            payload: components["schemas"]["TranscriptionResultDTO"];
            /**
             * @description Custom metadata given in the initial request
             * @example {
             *       "user": "John Doe"
             *     }
             */
            custom_metadata?: {
                [key: string]: unknown;
            } | null;
        };
        ErrorDTO: {
            /**
             * @description Error code
             * @example 400
             */
            code: number;
            /**
             * @description Error message
             * @example Bad Request
             */
            message: string;
        };
        CallbackTranscriptionErrorPayload: {
            /**
             * Format: uuid
             * @description Id of the job
             * @example 45463597-20b7-4af7-b3b3-f5fb778203ab
             */
            id: string;
            /**
             * @description Type of event
             * @default transcription.error
             * @example transcription.error
             * @enum {string}
             */
            event?: "transcription.error";
            /** @description The error that occurred during the transcription */
            error: components["schemas"]["ErrorDTO"];
            /**
             * @description Custom metadata given in the initial request
             * @example {
             *       "user": "John Doe"
             *     }
             */
            custom_metadata?: {
                [key: string]: unknown;
            } | null;
        };
        CustomVocabularyEntryDTO: {
            /**
             * @description The text used to replace in the transcription.
             * @example Gladia
             */
            value: string;
            /**
             * @description The global intensity of the feature.
             * @example 0.5
             */
            intensity?: number;
            /** @description The pronunciations used in the transcription. */
            pronunciations?: string[];
            /**
             * @description Specify the language in which it will be pronounced when sound comparison occurs. Default to transcription language.
             * @example en
             */
            language?: components["schemas"]["TranscriptionLanguageCodeEnum"];
        };
        CustomVocabularyConfigDTO: {
            /**
             * @description Specific vocabulary list to feed the transcription model with. Each item can be a string or an object with the following properties: value, intensity, pronunciations, language.
             * @example [
             *       "Westeros",
             *       {
             *         "value": "Stark"
             *       },
             *       {
             *         "value": "Night's Watch",
             *         "pronunciations": [
             *           "Nightz Watch"
             *         ],
             *         "intensity": 0.4,
             *         "language": "en"
             *       }
             *     ]
             */
            vocabulary: (components["schemas"]["CustomVocabularyEntryDTO"] | string)[];
            /**
             * @description Default intensity for the custom vocabulary
             * @example 0.5
             */
            default_intensity?: number;
        };
        CodeSwitchingConfigDTO: {
            /**
             * @description Specify the languages you want to use when detecting multiple languages
             * @default []
             */
            languages?: components["schemas"]["TranscriptionLanguageCodeEnum"][];
        };
        /** @enum {string} */
        CallbackMethodEnum: "POST" | "PUT";
        CallbackConfigDto: {
            /**
             * Format: uri
             * @description The URL to be called with the result of the transcription
             * @example http://callback.example
             */
            url: string;
            /**
             * @description The HTTP method to be used. Allowed values are `POST` or `PUT` (default: `POST`)
             * @default POST
             * @example POST
             */
            method?: components["schemas"]["CallbackMethodEnum"];
        };
        /** @enum {string} */
        SubtitlesStyleEnum: "default" | "compliance";
        SubtitlesConfigDTO: {
            /**
             * @description Subtitles formats you want your transcription to be formatted to
             * @default [
             *       "srt"
             *     ]
             * @example [
             *       "srt"
             *     ]
             */
            formats?: components["schemas"]["SubtitlesFormatEnum"][];
            /** @description Minimum duration of a subtitle in seconds */
            minimum_duration?: number;
            /** @description Maximum duration of a subtitle in seconds */
            maximum_duration?: number;
            /** @description Maximum number of characters per row in a subtitle */
            maximum_characters_per_row?: number;
            /** @description Maximum number of rows per caption */
            maximum_rows_per_caption?: number;
            /**
             * @description Style of the subtitles. Compliance mode refers to : https://loc.gov/preservation/digital/formats//fdd/fdd000569.shtml#:~:text=SRT%20files%20are%20basic%20text,alongside%2C%20example%3A%20%22MyVideo123
             * @default default
             */
            style?: components["schemas"]["SubtitlesStyleEnum"];
        };
        DiarizationConfigDTO: {
            /**
             * @description Exact number of speakers in the audio
             * @example 3
             */
            number_of_speakers?: number;
            /**
             * @description Minimum number of speakers in the audio
             * @example 1
             */
            min_speakers?: number;
            /**
             * @description Maximum number of speakers in the audio
             * @example 2
             */
            max_speakers?: number;
        };
        /** @enum {string} */
        TranslationModelEnum: "base" | "enhanced";
        TranslationConfigDTO: {
            /**
             * @description Target language in `iso639-1` format you want the transcription translated to
             * @example [
             *       "en"
             *     ]
             */
            target_languages: components["schemas"]["TranslationLanguageCodeEnum"][];
            /**
             * @description Model you want the translation model to use to translate
             * @default base
             */
            model?: components["schemas"]["TranslationModelEnum"];
            /**
             * @description Align translated utterances with the original ones
             * @default true
             */
            match_original_utterances?: boolean;
            /**
             * @description Whether to apply lipsync to the translated transcription.
             * @default true
             */
            lipsync?: boolean;
            /**
             * @description Enables or disables context-aware translation features that allow the model to adapt translations based on provided context.
             * @default true
             */
            context_adaptation?: boolean;
            /** @description Context information to improve translation accuracy */
            context?: string;
            /**
             * @description Forces the translation to use informal language forms when available in the target language.
             * @default false
             */
            informal?: boolean;
        };
        /** @enum {string} */
        SummaryTypesEnum: "general" | "bullet_points" | "concise";
        SummarizationConfigDTO: {
            /**
             * @description The type of summarization to apply
             * @default general
             */
            type?: components["schemas"]["SummaryTypesEnum"];
        };
        CustomSpellingConfigDTO: {
            /**
             * @description The list of spelling applied on the audio transcription
             * @example {
             *       "Gettleman": [
             *         "gettleman"
             *       ],
             *       "SQL": [
             *         "Sequel"
             *       ]
             *     }
             */
            spelling_dictionary: {
                [key: string]: string[];
            };
        };
        StructuredDataExtractionConfigDTO: {
            /**
             * @description The list of classes to extract from the audio transcription
             * @example [
             *       "Persons",
             *       "Organizations"
             *     ]
             */
            classes: unknown[][];
        };
        AudioToLlmListConfigDTO: {
            /**
             * @description The list of prompts applied on the audio transcription
             * @example [
             *       "Extract the key points from the transcription"
             *     ]
             */
            prompts: unknown[][];
        };
        LanguageConfig: {
            /**
             * @description If one language is set, it will be used for the transcription. Otherwise, language will be auto-detected by the model.
             * @default []
             */
            languages?: components["schemas"]["TranscriptionLanguageCodeEnum"][];
            /**
             * @description If true, language will be auto-detected on each utterance. Otherwise, language will be auto-detected on first utterance and then used for the rest of the transcription. If one language is set, this option will be ignored.
             * @default false
             */
            code_switching?: boolean;
        };
        InitTranscriptionRequest: {
            /**
             * @deprecated
             * @description **[Deprecated]** Context to feed the transcription model with for possible better accuracy
             */
            context_prompt?: string;
            /**
             * @description **[Beta]** Can be either boolean to enable custom_vocabulary for this audio or an array with specific vocabulary list to feed the transcription model with
             * @default false
             */
            custom_vocabulary?: boolean;
            /** @description **[Beta]** Custom vocabulary configuration, if `custom_vocabulary` is enabled */
            custom_vocabulary_config?: components["schemas"]["CustomVocabularyConfigDTO"];
            /**
             * @deprecated
             * @description **[Deprecated]** Use `language_config` instead. Detect the language from the given audio
             * @default true
             */
            detect_language?: boolean;
            /**
             * @deprecated
             * @description **[Deprecated]** Use `language_config` instead.Detect multiple languages in the given audio
             * @default false
             */
            enable_code_switching?: boolean;
            /**
             * @deprecated
             * @description **[Deprecated]** Use `language_config` instead. Specify the configuration for code switching
             */
            code_switching_config?: components["schemas"]["CodeSwitchingConfigDTO"];
            /**
             * @deprecated
             * @description **[Deprecated]** Use `language_config` instead. Set the spoken language for the given audio (ISO 639 standard)
             * @example en
             */
            language?: components["schemas"]["TranscriptionLanguageCodeEnum"];
            /**
             * Format: uri
             * @deprecated
             * @description **[Deprecated]** Use `callback`/`callback_config` instead. Callback URL we will do a `POST` request to with the result of the transcription
             * @example http://callback.example
             */
            callback_url?: string;
            /**
             * @description Enable callback for this transcription. If true, the `callback_config` property will be used to customize the callback behaviour
             * @default false
             */
            callback?: boolean;
            /** @description Customize the callback behaviour (url and http method) */
            callback_config?: components["schemas"]["CallbackConfigDto"];
            /**
             * @description Enable subtitles generation for this transcription
             * @default false
             */
            subtitles?: boolean;
            /** @description Configuration for subtitles generation if `subtitles` is enabled */
            subtitles_config?: components["schemas"]["SubtitlesConfigDTO"];
            /**
             * @description Enable speaker recognition (diarization) for this audio
             * @default false
             */
            diarization?: boolean;
            /** @description Speaker recognition configuration, if `diarization` is enabled */
            diarization_config?: components["schemas"]["DiarizationConfigDTO"];
            /**
             * @description **[Beta]** Enable translation for this audio
             * @default false
             */
            translation?: boolean;
            /** @description **[Beta]** Translation configuration, if `translation` is enabled */
            translation_config?: components["schemas"]["TranslationConfigDTO"];
            /**
             * @description **[Beta]** Enable summarization for this audio
             * @default false
             */
            summarization?: boolean;
            /** @description **[Beta]** Summarization configuration, if `summarization` is enabled */
            summarization_config?: components["schemas"]["SummarizationConfigDTO"];
            /**
             * @description **[Alpha]** Enable moderation for this audio
             * @default false
             */
            moderation?: boolean;
            /**
             * @description **[Alpha]** Enable named entity recognition for this audio
             * @default false
             */
            named_entity_recognition?: boolean;
            /**
             * @description **[Alpha]** Enable chapterization for this audio
             * @default false
             */
            chapterization?: boolean;
            /**
             * @description **[Alpha]** Enable names consistency for this audio
             * @default false
             */
            name_consistency?: boolean;
            /**
             * @description **[Alpha]** Enable custom spelling for this audio
             * @default false
             */
            custom_spelling?: boolean;
            /** @description **[Alpha]** Custom spelling configuration, if `custom_spelling` is enabled */
            custom_spelling_config?: components["schemas"]["CustomSpellingConfigDTO"];
            /**
             * @description **[Alpha]** Enable structured data extraction for this audio
             * @default false
             */
            structured_data_extraction?: boolean;
            /** @description **[Alpha]** Structured data extraction configuration, if `structured_data_extraction` is enabled */
            structured_data_extraction_config?: components["schemas"]["StructuredDataExtractionConfigDTO"];
            /**
             * @description Enable sentiment analysis for this audio
             * @default false
             */
            sentiment_analysis?: boolean;
            /**
             * @description **[Alpha]** Enable audio to llm processing for this audio
             * @default false
             */
            audio_to_llm?: boolean;
            /** @description **[Alpha]** Audio to llm configuration, if `audio_to_llm` is enabled */
            audio_to_llm_config?: components["schemas"]["AudioToLlmListConfigDTO"];
            /**
             * @description Custom metadata you can attach to this transcription
             * @example {
             *       "user": "John Doe"
             *     }
             */
            custom_metadata?: {
                [key: string]: unknown;
            };
            /**
             * @description Enable sentences for this audio
             * @default false
             */
            sentences?: boolean;
            /**
             * @description **[Alpha]** Allows to change the output display_mode for this audio. The output will be reordered, creating new utterances when speakers overlapped
             * @default false
             */
            display_mode?: boolean;
            /**
             * @description **[Alpha]** Use enhanced punctuation for this audio
             * @default false
             */
            punctuation_enhanced?: boolean;
            /** @description Specify the language configuration */
            language_config?: components["schemas"]["LanguageConfig"];
            /**
             * Format: uri
             * @description URL to a Gladia file or to an external audio or video file
             * @example http://files.gladia.io/example/audio-transcription/split_infinity.wav
             */
            audio_url: string;
        };
        InitPreRecordedTranscriptionResponse: {
            /**
             * Format: uuid
             * @description Id of the job
             * @example 45463597-20b7-4af7-b3b3-f5fb778203ab
             */
            id: string;
            /**
             * Format: uri
             * @description Prebuilt URL with your transcription `id` to fetch the result
             * @example https://api.gladia.io/v2/transcription/45463597-20b7-4af7-b3b3-f5fb778203ab
             */
            result_url: string;
        };
        BadRequestErrorResponse: {
            /**
             * @description Date of when the error occurred
             * @example 2023-12-28T09:04:17.210Z
             */
            timestamp: string;
            /**
             * @description Path to the API endpoint
             * @example /v2/transcription/45463597-20b7-4af7-b3b3-f5fb778203ab
             */
            path: string;
            /**
             * @description Debug id
             * @example G-821fe9df
             */
            request_id: string;
            /**
             * @description HTTP status code of the error
             * @example 400
             */
            statusCode: number;
            /**
             * @description Error message
             * @example Content-Type is missing Multipart Boundary.
             */
            message: string;
            /**
             * @description List of validation errors, if any
             * @example [
             *       "Field \"language\" must be a string",
             *       "Field \"min_speakers\" must be a number"
             *     ]
             */
            validation_errors?: string[];
        };
        UnauthorizedErrorResponse: {
            /**
             * @description Date of when the error occurred
             * @example 2023-12-28T09:04:17.210Z
             */
            timestamp: string;
            /**
             * @description Path to the API endpoint
             * @example /v2/transcription/45463597-20b7-4af7-b3b3-f5fb778203ab
             */
            path: string;
            /**
             * @description Debug id
             * @example G-821fe9df
             */
            request_id: string;
            /**
             * @description HTTP status code of the error
             * @example 401
             */
            statusCode: number;
            /**
             * @description Error message
             * @example gladia key not found
             */
            message: string;
        };
        UnprocessableEntityErrorResponse: {
            /**
             * @description Date of when the error occurred
             * @example 2023-12-28T09:04:17.210Z
             */
            timestamp: string;
            /**
             * @description Path to the API endpoint
             * @example /v2/transcription/45463597-20b7-4af7-b3b3-f5fb778203ab
             */
            path: string;
            /**
             * @description Debug id
             * @example G-821fe9df
             */
            request_id: string;
            /**
             * @description HTTP status code of the error
             * @example 422
             */
            statusCode: number;
            /**
             * @description Error message
             * @example Invalid parameter
             */
            message: string;
        };
        FileResponse: {
            /** @description The file id */
            id: string;
            /** @description The name of the uploaded file */
            filename: string | null;
            /** @description The link used to download the file if audio_url was used */
            source: string | null;
            /**
             * @description Duration of the audio file
             * @example 3600
             */
            audio_duration: number | null;
            /**
             * @description Number of channels in the audio file
             * @example 1
             */
            number_of_channels: number | null;
        };
        /** @enum {string} */
        StreamingSupportedEncodingEnum: "wav/pcm" | "wav/alaw" | "wav/ulaw";
        /** @enum {number} */
        StreamingSupportedBitDepthEnum: 8 | 16 | 24 | 32;
        /** @enum {number} */
        StreamingSupportedSampleRateEnum: 8000 | 16000 | 32000 | 44100 | 48000;
        /** @enum {string} */
        StreamingSupportedModels: "solaria-1";
        PreProcessingConfig: {
            /**
             * @description If true, apply pre-processing to the audio stream to enhance the quality.
             * @default false
             */
            audio_enhancer?: boolean;
            /**
             * @description Sensitivity configuration for Speech Threshold. A value close to 1 will apply stricter thresholds, making it less likely to detect background sounds as speech.
             * @default 0.6
             */
            speech_threshold?: number;
        };
        RealtimeProcessingConfig: {
            /**
             * @description If true, enable custom vocabulary for the transcription.
             * @default false
             */
            custom_vocabulary?: boolean;
            /** @description Custom vocabulary configuration, if `custom_vocabulary` is enabled */
            custom_vocabulary_config?: components["schemas"]["CustomVocabularyConfigDTO"];
            /**
             * @description If true, enable custom spelling for the transcription.
             * @default false
             */
            custom_spelling?: boolean;
            /** @description Custom spelling configuration, if `custom_spelling` is enabled */
            custom_spelling_config?: components["schemas"]["CustomSpellingConfigDTO"];
            /**
             * @description If true, enable translation for the transcription
             * @default false
             */
            translation?: boolean;
            /** @description Translation configuration, if `translation` is enabled */
            translation_config?: components["schemas"]["TranslationConfigDTO"];
            /**
             * @description If true, enable named entity recognition for the transcription.
             * @default false
             */
            named_entity_recognition?: boolean;
            /**
             * @description If true, enable sentiment analysis for the transcription.
             * @default false
             */
            sentiment_analysis?: boolean;
        };
        PostProcessingConfig: {
            /**
             * @description If true, generates summarization for the whole transcription.
             * @default false
             */
            summarization?: boolean;
            /** @description Summarization configuration, if `summarization` is enabled */
            summarization_config?: components["schemas"]["SummarizationConfigDTO"];
            /**
             * @description If true, generates chapters for the whole transcription.
             * @default false
             */
            chapterization?: boolean;
        };
        MessagesConfig: {
            /**
             * @description If true, partial transcript will be sent to websocket.
             * @default false
             */
            receive_partial_transcripts?: boolean;
            /**
             * @description If true, final transcript will be sent to websocket.
             * @default true
             */
            receive_final_transcripts?: boolean;
            /**
             * @description If true, begin and end speech events will be sent to websocket.
             * @default true
             */
            receive_speech_events?: boolean;
            /**
             * @description If true, pre-processing events will be sent to websocket.
             * @default true
             */
            receive_pre_processing_events?: boolean;
            /**
             * @description If true, realtime processing events will be sent to websocket.
             * @default true
             */
            receive_realtime_processing_events?: boolean;
            /**
             * @description If true, post-processing events will be sent to websocket.
             * @default true
             */
            receive_post_processing_events?: boolean;
            /**
             * @description If true, acknowledgments will be sent to websocket.
             * @default true
             */
            receive_acknowledgments?: boolean;
            /**
             * @description If true, errors will be sent to websocket.
             * @default true
             */
            receive_errors?: boolean;
            /**
             * @description If true, lifecycle events will be sent to websocket.
             * @default false
             */
            receive_lifecycle_events?: boolean;
        };
        CallbackConfig: {
            /**
             * Format: uri
             * @description URL on which we will do a `POST` request with configured messages
             * @example https://callback.example
             */
            url?: string;
            /**
             * @description If true, partial transcript will be sent to the defined callback.
             * @default false
             */
            receive_partial_transcripts?: boolean;
            /**
             * @description If true, final transcript will be sent to the defined callback.
             * @default true
             */
            receive_final_transcripts?: boolean;
            /**
             * @description If true, begin and end speech events will be sent to the defined callback.
             * @default false
             */
            receive_speech_events?: boolean;
            /**
             * @description If true, pre-processing events will be sent to the defined callback.
             * @default true
             */
            receive_pre_processing_events?: boolean;
            /**
             * @description If true, realtime processing events will be sent to the defined callback.
             * @default true
             */
            receive_realtime_processing_events?: boolean;
            /**
             * @description If true, post-processing events will be sent to the defined callback.
             * @default true
             */
            receive_post_processing_events?: boolean;
            /**
             * @description If true, acknowledgments will be sent to the defined callback.
             * @default false
             */
            receive_acknowledgments?: boolean;
            /**
             * @description If true, errors will be sent to the defined callback.
             * @default false
             */
            receive_errors?: boolean;
            /**
             * @description If true, lifecycle events will be sent to the defined callback.
             * @default true
             */
            receive_lifecycle_events?: boolean;
        };
        StreamingRequestParamsResponse: {
            /**
             * @description The encoding format of the audio stream. Supported formats:
             *     - PCM: 8, 16, 24, and 32 bits
             *     - A-law: 8 bits
             *     - μ-law: 8 bits
             *
             *     Note: No need to add WAV headers to raw audio as the API supports both formats.
             * @default wav/pcm
             */
            encoding?: components["schemas"]["StreamingSupportedEncodingEnum"];
            /**
             * @description The bit depth of the audio stream
             * @default 16
             */
            bit_depth?: components["schemas"]["StreamingSupportedBitDepthEnum"];
            /**
             * @description The sample rate of the audio stream
             * @default 16000
             */
            sample_rate?: components["schemas"]["StreamingSupportedSampleRateEnum"];
            /**
             * @description The number of channels of the audio stream
             * @default 1
             */
            channels?: number;
            /**
             * @description The model used to process the audio. "solaria-1" is used by default.
             * @default solaria-1
             */
            model?: components["schemas"]["StreamingSupportedModels"];
            /**
             * @description The endpointing duration in seconds. Endpointing is the duration of silence which will cause an utterance to be considered as finished
             * @default 0.05
             */
            endpointing?: number;
            /**
             * @description The maximum duration in seconds without endpointing. If endpointing is not detected after this duration, current utterance will be considered as finished
             * @default 5
             */
            maximum_duration_without_endpointing?: number;
            /** @description Specify the language configuration */
            language_config?: components["schemas"]["LanguageConfig"];
            /** @description Specify the pre-processing configuration */
            pre_processing?: components["schemas"]["PreProcessingConfig"];
            /** @description Specify the realtime processing configuration */
            realtime_processing?: components["schemas"]["RealtimeProcessingConfig"];
            /** @description Specify the post-processing configuration */
            post_processing?: components["schemas"]["PostProcessingConfig"];
            /** @description Specify the websocket messages configuration */
            messages_config?: components["schemas"]["MessagesConfig"];
            /**
             * @description If true, messages will be sent to configured url.
             * @default false
             */
            callback?: boolean;
            /** @description Specify the callback configuration */
            callback_config?: components["schemas"]["CallbackConfig"];
        };
        StreamingTranscriptionResultWithMessagesDTO: {
            /** @description Metadata for the given transcription & audio file */
            metadata: components["schemas"]["TranscriptionMetadataDTO"];
            /** @description Transcription of the audio speech */
            transcription?: components["schemas"]["TranscriptionDTO"];
            /** @description If `translation` has been enabled, translation of the audio speech transcription */
            translation?: components["schemas"]["TranslationDTO"];
            /** @description If `summarization` has been enabled, summarization of the audio speech transcription */
            summarization?: components["schemas"]["SummarizationDTO"];
            /** @description If `named_entity_recognition` has been enabled, the detected entities */
            named_entity_recognition?: components["schemas"]["NamedEntityRecognitionDTO"];
            /** @description If `sentiment_analysis` has been enabled, sentiment analysis of the audio speech transcription */
            sentiment_analysis?: components["schemas"]["SentimentAnalysisDTO"];
            /** @description If `chapterization` has been enabled, will generate chapters name for different parts of the given audio. */
            chapterization?: components["schemas"]["ChapterizationDTO"];
            /** @description Real-Time messages sent by the server during the live transcription */
            messages?: string[];
        };
        StreamingResponse: {
            /**
             * Format: uuid
             * @description Id of the job
             * @example 45463597-20b7-4af7-b3b3-f5fb778203ab
             */
            id: string;
            /**
             * @description Debug id
             * @example G-45463597
             */
            request_id: string;
            /**
             * @description API version
             * @example 2
             */
            version: number;
            /**
             * @description "queued": the job has been queued. "processing": the job is being processed. "done": the job has been processed and the result is available. "error": an error occurred during the job's processing.
             * @enum {string}
             */
            status: "queued" | "processing" | "done" | "error";
            /**
             * Format: date-time
             * @description Creation date
             * @example 2023-12-28T09:04:17.210Z
             */
            created_at: Date;
            /**
             * Format: date-time
             * @description Completion date when status is "done" or "error"
             * @example 2023-12-28T09:04:37.210Z
             */
            completed_at?: Date | null;
            /**
             * @description Custom metadata given in the initial request
             * @example {
             *       "user": "John Doe"
             *     }
             */
            custom_metadata?: {
                [key: string]: unknown;
            };
            /**
             * @description HTTP status code of the error if status is "error"
             * @example 500
             */
            error_code?: number | null;
            /**
             * @description discriminator enum property added by openapi-typescript
             * @enum {string}
             */
            kind: "live";
            /** @description The file data you uploaded. Can be null if status is "error" */
            file?: components["schemas"]["FileResponse"] | null;
            /** @description Parameters used for this live transcription. Can be null if status is "error" */
            request_params?: components["schemas"]["StreamingRequestParamsResponse"] | null;
            /** @description Live transcription's result when status is "done" */
            result?: components["schemas"]["StreamingTranscriptionResultWithMessagesDTO"] | null;
        };
        PreRecordedRequestParamsResponse: {
            /**
             * @deprecated
             * @description **[Deprecated]** Context to feed the transcription model with for possible better accuracy
             */
            context_prompt?: string;
            /**
             * @description **[Beta]** Can be either boolean to enable custom_vocabulary for this audio or an array with specific vocabulary list to feed the transcription model with
             * @default false
             */
            custom_vocabulary?: boolean;
            /** @description **[Beta]** Custom vocabulary configuration, if `custom_vocabulary` is enabled */
            custom_vocabulary_config?: components["schemas"]["CustomVocabularyConfigDTO"];
            /**
             * @deprecated
             * @description **[Deprecated]** Use `language_config` instead. Detect the language from the given audio
             * @default true
             */
            detect_language?: boolean;
            /**
             * @deprecated
             * @description **[Deprecated]** Use `language_config` instead.Detect multiple languages in the given audio
             * @default false
             */
            enable_code_switching?: boolean;
            /**
             * @deprecated
             * @description **[Deprecated]** Use `language_config` instead. Specify the configuration for code switching
             */
            code_switching_config?: components["schemas"]["CodeSwitchingConfigDTO"];
            /**
             * @deprecated
             * @description **[Deprecated]** Use `language_config` instead. Set the spoken language for the given audio (ISO 639 standard)
             * @example en
             */
            language?: components["schemas"]["TranscriptionLanguageCodeEnum"];
            /**
             * Format: uri
             * @deprecated
             * @description **[Deprecated]** Use `callback`/`callback_config` instead. Callback URL we will do a `POST` request to with the result of the transcription
             * @example http://callback.example
             */
            callback_url?: string;
            /**
             * @description Enable callback for this transcription. If true, the `callback_config` property will be used to customize the callback behaviour
             * @default false
             */
            callback?: boolean;
            /** @description Customize the callback behaviour (url and http method) */
            callback_config?: components["schemas"]["CallbackConfigDto"];
            /**
             * @description Enable subtitles generation for this transcription
             * @default false
             */
            subtitles?: boolean;
            /** @description Configuration for subtitles generation if `subtitles` is enabled */
            subtitles_config?: components["schemas"]["SubtitlesConfigDTO"];
            /**
             * @description Enable speaker recognition (diarization) for this audio
             * @default false
             */
            diarization?: boolean;
            /** @description Speaker recognition configuration, if `diarization` is enabled */
            diarization_config?: components["schemas"]["DiarizationConfigDTO"];
            /**
             * @description **[Beta]** Enable translation for this audio
             * @default false
             */
            translation?: boolean;
            /** @description **[Beta]** Translation configuration, if `translation` is enabled */
            translation_config?: components["schemas"]["TranslationConfigDTO"];
            /**
             * @description **[Beta]** Enable summarization for this audio
             * @default false
             */
            summarization?: boolean;
            /** @description **[Beta]** Summarization configuration, if `summarization` is enabled */
            summarization_config?: components["schemas"]["SummarizationConfigDTO"];
            /**
             * @description **[Alpha]** Enable moderation for this audio
             * @default false
             */
            moderation?: boolean;
            /**
             * @description **[Alpha]** Enable named entity recognition for this audio
             * @default false
             */
            named_entity_recognition?: boolean;
            /**
             * @description **[Alpha]** Enable chapterization for this audio
             * @default false
             */
            chapterization?: boolean;
            /**
             * @description **[Alpha]** Enable names consistency for this audio
             * @default false
             */
            name_consistency?: boolean;
            /**
             * @description **[Alpha]** Enable custom spelling for this audio
             * @default false
             */
            custom_spelling?: boolean;
            /** @description **[Alpha]** Custom spelling configuration, if `custom_spelling` is enabled */
            custom_spelling_config?: components["schemas"]["CustomSpellingConfigDTO"];
            /**
             * @description **[Alpha]** Enable structured data extraction for this audio
             * @default false
             */
            structured_data_extraction?: boolean;
            /** @description **[Alpha]** Structured data extraction configuration, if `structured_data_extraction` is enabled */
            structured_data_extraction_config?: components["schemas"]["StructuredDataExtractionConfigDTO"];
            /**
             * @description Enable sentiment analysis for this audio
             * @default false
             */
            sentiment_analysis?: boolean;
            /**
             * @description **[Alpha]** Enable audio to llm processing for this audio
             * @default false
             */
            audio_to_llm?: boolean;
            /** @description **[Alpha]** Audio to llm configuration, if `audio_to_llm` is enabled */
            audio_to_llm_config?: components["schemas"]["AudioToLlmListConfigDTO"];
            /**
             * @description Enable sentences for this audio
             * @default false
             */
            sentences?: boolean;
            /**
             * @description **[Alpha]** Allows to change the output display_mode for this audio. The output will be reordered, creating new utterances when speakers overlapped
             * @default false
             */
            display_mode?: boolean;
            /**
             * @description **[Alpha]** Use enhanced punctuation for this audio
             * @default false
             */
            punctuation_enhanced?: boolean;
            /** @description Specify the language configuration */
            language_config?: components["schemas"]["LanguageConfig"];
            /** Format: uri */
            audio_url: string | null;
        };
        PreRecordedResponse: {
            /**
             * Format: uuid
             * @description Id of the job
             * @example 45463597-20b7-4af7-b3b3-f5fb778203ab
             */
            id: string;
            /**
             * @description Debug id
             * @example G-45463597
             */
            request_id: string;
            /**
             * @description API version
             * @example 2
             */
            version: number;
            /**
             * @description "queued": the job has been queued. "processing": the job is being processed. "done": the job has been processed and the result is available. "error": an error occurred during the job's processing.
             * @enum {string}
             */
            status: "queued" | "processing" | "done" | "error";
            /**
             * Format: date-time
             * @description Creation date
             * @example 2023-12-28T09:04:17.210Z
             */
            created_at: Date;
            /**
             * Format: date-time
             * @description Completion date when status is "done" or "error"
             * @example 2023-12-28T09:04:37.210Z
             */
            completed_at?: Date | null;
            /**
             * @description Custom metadata given in the initial request
             * @example {
             *       "user": "John Doe"
             *     }
             */
            custom_metadata?: {
                [key: string]: unknown;
            };
            /**
             * @description HTTP status code of the error if status is "error"
             * @example 500
             */
            error_code?: number | null;
            /**
             * @description discriminator enum property added by openapi-typescript
             * @enum {string}
             */
            kind: "pre-recorded";
            /** @description The file data you uploaded. Can be null if status is "error" */
            file?: components["schemas"]["FileResponse"] | null;
            /** @description Parameters used for this pre-recorded transcription. Can be null if status is "error" */
            request_params?: components["schemas"]["PreRecordedRequestParamsResponse"] | null;
            /** @description Pre-recorded transcription's result when status is "done" */
            result?: components["schemas"]["TranscriptionResultDTO"] | null;
        };
        NotFoundErrorResponse: {
            /**
             * @description Date of when the error occurred
             * @example 2023-12-28T09:04:17.210Z
             */
            timestamp: string;
            /**
             * @description Path to the API endpoint
             * @example /v2/transcription/45463597-20b7-4af7-b3b3-f5fb778203ab
             */
            path: string;
            /**
             * @description Debug id
             * @example G-821fe9df
             */
            request_id: string;
            /**
             * @description HTTP status code of the error
             * @example 404
             */
            statusCode: number;
            /**
             * @description Error message
             * @example Not found
             */
            message: string;
        };
        ListTranscriptionResponse: {
            /**
             * Format: uri
             * @description URL to fetch the first page
             * @example https://api.gladia.io/v2/transcription?status=done&offset=0&limit=20
             */
            first: string;
            /**
             * Format: uri
             * @description URL to fetch the current page
             * @example https://api.gladia.io/v2/transcription?status=done&offset=0&limit=20
             */
            current: string;
            /**
             * Format: uri
             * @description URL to fetch the next page
             * @example https://api.gladia.io/v2/transcription?status=done&offset=20&limit=20
             */
            next: string | null;
            /** @description List of transcriptions */
            items: (components["schemas"]["PreRecordedResponse"] | components["schemas"]["StreamingResponse"])[];
        };
        ForbiddenErrorResponse: {
            /**
             * @description Date of when the error occurred
             * @example 2023-12-28T09:04:17.210Z
             */
            timestamp: string;
            /**
             * @description Path to the API endpoint
             * @example /v2/transcription/45463597-20b7-4af7-b3b3-f5fb778203ab
             */
            path: string;
            /**
             * @description Debug id
             * @example G-821fe9df
             */
            request_id: string;
            /**
             * @description HTTP status code of the error
             * @example 403
             */
            statusCode: number;
            /**
             * @description Forbidden request
             * @example Invalid parameter
             */
            message: string;
        };
        PreRecordedEventPayload: {
            /**
             * Format: uuid
             * @description Id of the job
             * @example 45463597-20b7-4af7-b3b3-f5fb778203ab
             */
            id: string;
        };
        LiveEventPayload: {
            /**
             * Format: uuid
             * @description Id of the job
             * @example 45463597-20b7-4af7-b3b3-f5fb778203ab
             */
            id: string;
        };
        ListHistoryResponse: {
            /**
             * Format: uri
             * @description URL to fetch the first page
             * @example https://api.gladia.io/v2/transcription?status=done&offset=0&limit=20
             */
            first: string;
            /**
             * Format: uri
             * @description URL to fetch the current page
             * @example https://api.gladia.io/v2/transcription?status=done&offset=0&limit=20
             */
            current: string;
            /**
             * Format: uri
             * @description URL to fetch the next page
             * @example https://api.gladia.io/v2/transcription?status=done&offset=20&limit=20
             */
            next: string | null;
            /** @description List of jobs */
            items: (components["schemas"]["PreRecordedResponse"] | components["schemas"]["StreamingResponse"])[];
        };
        ListPreRecordedResponse: {
            /**
             * Format: uri
             * @description URL to fetch the first page
             * @example https://api.gladia.io/v2/transcription?status=done&offset=0&limit=20
             */
            first: string;
            /**
             * Format: uri
             * @description URL to fetch the current page
             * @example https://api.gladia.io/v2/transcription?status=done&offset=0&limit=20
             */
            current: string;
            /**
             * Format: uri
             * @description URL to fetch the next page
             * @example https://api.gladia.io/v2/transcription?status=done&offset=20&limit=20
             */
            next: string | null;
            /** @description List of pre-recorded transcriptions */
            items: components["schemas"]["PreRecordedResponse"][];
        };
        AudioChunkActionData: {
            /**
             * @description Chunk encoded in base64. The chunk must contains complete frames
             * @example aGVsbG8=
             */
            chunk: string;
        };
        AudioChunkAction: {
            /**
             * @default audio_chunk
             * @example audio_chunk
             * @enum {string}
             */
            type?: "audio_chunk";
            /** @description Payload of the audio chunk action */
            data: components["schemas"]["AudioChunkActionData"];
        };
        StopRecordingAction: {
            /**
             * @default stop_recording
             * @example stop_recording
             * @enum {string}
             */
            type?: "stop_recording";
        };
        Error: {
            /** @description The error message */
            message: string;
        };
        AudioChunkAckData: {
            /**
             * @description Range in bytes length of the audio chunk (relative to the whole session)
             * @example [
             *       1024,
             *       2048
             *     ]
             */
            byte_range: number[];
            /**
             * @description Range in seconds of the audio chunk (relative to the whole session)
             * @example [
             *       0.8,
             *       0.9
             *     ]
             */
            time_range: number[];
        };
        AudioChunkAckMessage: {
            /**
             * @description Id of the live session
             * @example 4a39145c-2844-4557-8f34-34883f7be7d9
             */
            session_id: string;
            /**
             * @description Date of creation of the message. The date is formatted as an ISO 8601 string
             * @example 2021-09-01T12:00:00.123Z
             */
            created_at: string;
            /**
             * @description Flag to indicate if the action was successfully acknowledged
             * @example true
             */
            acknowledged: boolean;
            /**
             * @description Error message if the action was not successfully acknowledged
             * @example null
             */
            error: components["schemas"]["Error"] | null;
            /**
             * @default audio_chunk
             * @example audio_chunk
             * @enum {string}
             */
            type?: "audio_chunk";
            /** @description The message data. "null" if the action was not successfully acknowledged */
            data: components["schemas"]["AudioChunkAckData"] | null;
        };
        CallbackLiveAudioChunkAckMessage: {
            /**
             * Format: uuid
             * @description Id of the job
             * @example 45463597-20b7-4af7-b3b3-f5fb778203ab
             */
            id: string;
            /**
             * @default live.audio_chunk
             * @example live.audio_chunk
             * @enum {string}
             */
            event?: "live.audio_chunk";
            /** @description The live message payload as sent to the WebSocket */
            payload: components["schemas"]["AudioChunkAckMessage"];
        };
        EndRecordingMessageData: {
            /**
             * @description Total audio duration in seconds
             * @example 344.45
             */
            recording_duration: number;
        };
        EndRecordingMessage: {
            /**
             * @description Id of the live session
             * @example 4a39145c-2844-4557-8f34-34883f7be7d9
             */
            session_id: string;
            /**
             * @description Date of creation of the message. The date is formatted as an ISO 8601 string
             * @example 2021-09-01T12:00:00.123Z
             */
            created_at: string;
            /**
             * @default end_recording
             * @example end_recording
             * @enum {string}
             */
            type?: "end_recording";
            /** @description The message data */
            data: components["schemas"]["EndRecordingMessageData"];
        };
        CallbackLiveEndRecordingMessage: {
            /**
             * Format: uuid
             * @description Id of the job
             * @example 45463597-20b7-4af7-b3b3-f5fb778203ab
             */
            id: string;
            /**
             * @default live.end_recording
             * @example live.end_recording
             * @enum {string}
             */
            event?: "live.end_recording";
            /** @description The live message payload as sent to the WebSocket */
            payload: components["schemas"]["EndRecordingMessage"];
        };
        EndSessionMessage: {
            /**
             * @description Id of the live session
             * @example 4a39145c-2844-4557-8f34-34883f7be7d9
             */
            session_id: string;
            /**
             * @description Date of creation of the message. The date is formatted as an ISO 8601 string
             * @example 2021-09-01T12:00:00.123Z
             */
            created_at: string;
            /**
             * @default end_session
             * @example end_session
             * @enum {string}
             */
            type?: "end_session";
        };
        CallbackLiveEndSessionMessage: {
            /**
             * Format: uuid
             * @description Id of the job
             * @example 45463597-20b7-4af7-b3b3-f5fb778203ab
             */
            id: string;
            /**
             * @default live.end_session
             * @example live.end_session
             * @enum {string}
             */
            event?: "live.end_session";
            /** @description The live message payload as sent to the WebSocket */
            payload: components["schemas"]["EndSessionMessage"];
        };
        TranslationData: {
            /**
             * @description Id of the utterance used for this result
             * @example 00-00000011
             */
            utterance_id: string;
            /** @description The transcribed utterance */
            utterance: components["schemas"]["UtteranceDTO"];
            /** @description The original language in `iso639-1` or `iso639-2` format depending on the language */
            original_language: components["schemas"]["TranscriptionLanguageCodeEnum"];
            /** @description The target language in `iso639-1` or `iso639-2` format depending on the language */
            target_language: components["schemas"]["TranslationLanguageCodeEnum"];
            /** @description The translated utterance */
            translated_utterance: components["schemas"]["UtteranceDTO"];
        };
        TranslationMessage: {
            /**
             * @description Id of the live session
             * @example 4a39145c-2844-4557-8f34-34883f7be7d9
             */
            session_id: string;
            /**
             * @description Date of creation of the message. The date is formatted as an ISO 8601 string
             * @example 2021-09-01T12:00:00.123Z
             */
            created_at: string;
            /**
             * @description Error message if the addon failed
             * @example null
             */
            error: components["schemas"]["Error"] | null;
            /**
             * @default translation
             * @example translation
             * @enum {string}
             */
            type?: "translation";
            /** @description The message data. "null" if the addon failed */
            data: components["schemas"]["TranslationData"] | null;
        };
        CallbackLiveTranslationMessage: {
            /**
             * Format: uuid
             * @description Id of the job
             * @example 45463597-20b7-4af7-b3b3-f5fb778203ab
             */
            id: string;
            /**
             * @default live.translation
             * @example live.translation
             * @enum {string}
             */
            event?: "live.translation";
            /** @description The live message payload as sent to the WebSocket */
            payload: components["schemas"]["TranslationMessage"];
        };
        NamedEntityRecognitionResult: {
            entity_type: string;
            text: string;
            start: number;
            end: number;
        };
        NamedEntityRecognitionData: {
            /**
             * @description Id of the utterance used for this result
             * @example 00-00000011
             */
            utterance_id: string;
            /** @description The transcribed utterance */
            utterance: components["schemas"]["UtteranceDTO"];
            /** @description The NER results */
            results: components["schemas"]["NamedEntityRecognitionResult"][];
        };
        NamedEntityRecognitionMessage: {
            /**
             * @description Id of the live session
             * @example 4a39145c-2844-4557-8f34-34883f7be7d9
             */
            session_id: string;
            /**
             * @description Date of creation of the message. The date is formatted as an ISO 8601 string
             * @example 2021-09-01T12:00:00.123Z
             */
            created_at: string;
            /**
             * @description Error message if the addon failed
             * @example null
             */
            error: components["schemas"]["Error"] | null;
            /**
             * @default named_entity_recognition
             * @example named_entity_recognition
             * @enum {string}
             */
            type?: "named_entity_recognition";
            /** @description The message data. "null" if the addon failed */
            data: components["schemas"]["NamedEntityRecognitionData"] | null;
        };
        CallbackLiveNamedEntityRecognitionMessage: {
            /**
             * Format: uuid
             * @description Id of the job
             * @example 45463597-20b7-4af7-b3b3-f5fb778203ab
             */
            id: string;
            /**
             * @default live.named_entity_recognition
             * @example live.named_entity_recognition
             * @enum {string}
             */
            event?: "live.named_entity_recognition";
            /** @description The live message payload as sent to the WebSocket */
            payload: components["schemas"]["NamedEntityRecognitionMessage"];
        };
        ChapterizationSentence: {
            sentence: string;
            start: number;
            end: number;
            words: components["schemas"]["WordDTO"][];
        };
        PostChapterizationResult: {
            abstractive_summary?: string;
            extractive_summary?: string;
            summary?: string;
            headline: string;
            gist: string;
            keywords: string[];
            start: number;
            end: number;
            sentences: components["schemas"]["ChapterizationSentence"][];
            text: string;
        };
        PostChapterizationMessageData: {
            /** @description The chapters */
            results: components["schemas"]["PostChapterizationResult"][];
        };
        PostChapterizationMessage: {
            /**
             * @description Id of the live session
             * @example 4a39145c-2844-4557-8f34-34883f7be7d9
             */
            session_id: string;
            /**
             * @description Date of creation of the message. The date is formatted as an ISO 8601 string
             * @example 2021-09-01T12:00:00.123Z
             */
            created_at: string;
            /**
             * @description Error message if the addon failed
             * @example null
             */
            error: components["schemas"]["Error"] | null;
            /**
             * @default post_chapterization
             * @example post_chapterization
             * @enum {string}
             */
            type?: "post_chapterization";
            /** @description The message data. "null" if the addon failed */
            data: components["schemas"]["PostChapterizationMessageData"] | null;
        };
        CallbackLivePostChapterizationMessage: {
            /**
             * Format: uuid
             * @description Id of the job
             * @example 45463597-20b7-4af7-b3b3-f5fb778203ab
             */
            id: string;
            /**
             * @default live.post_chapterization
             * @example live.post_chapterization
             * @enum {string}
             */
            event?: "live.post_chapterization";
            /** @description The live message payload as sent to the WebSocket */
            payload: components["schemas"]["PostChapterizationMessage"];
        };
        StreamingTranscriptionResultDTO: {
            /** @description Metadata for the given transcription & audio file */
            metadata: components["schemas"]["TranscriptionMetadataDTO"];
            /** @description Transcription of the audio speech */
            transcription?: components["schemas"]["TranscriptionDTO"];
            /** @description If `translation` has been enabled, translation of the audio speech transcription */
            translation?: components["schemas"]["TranslationDTO"];
            /** @description If `summarization` has been enabled, summarization of the audio speech transcription */
            summarization?: components["schemas"]["SummarizationDTO"];
            /** @description If `named_entity_recognition` has been enabled, the detected entities */
            named_entity_recognition?: components["schemas"]["NamedEntityRecognitionDTO"];
            /** @description If `sentiment_analysis` has been enabled, sentiment analysis of the audio speech transcription */
            sentiment_analysis?: components["schemas"]["SentimentAnalysisDTO"];
            /** @description If `chapterization` has been enabled, will generate chapters name for different parts of the given audio. */
            chapterization?: components["schemas"]["ChapterizationDTO"];
        };
        PostFinalTranscriptMessage: {
            /**
             * @description Id of the live session
             * @example 4a39145c-2844-4557-8f34-34883f7be7d9
             */
            session_id: string;
            /**
             * @description Date of creation of the message. The date is formatted as an ISO 8601 string
             * @example 2021-09-01T12:00:00.123Z
             */
            created_at: string;
            /**
             * @default post_final_transcript
             * @example post_final_transcript
             * @enum {string}
             */
            type?: "post_final_transcript";
            /** @description The message data */
            data: components["schemas"]["StreamingTranscriptionResultDTO"];
        };
        CallbackLivePostFinalTranscriptMessage: {
            /**
             * Format: uuid
             * @description Id of the job
             * @example 45463597-20b7-4af7-b3b3-f5fb778203ab
             */
            id: string;
            /**
             * @default live.post_final_transcript
             * @example live.post_final_transcript
             * @enum {string}
             */
            event?: "live.post_final_transcript";
            /** @description The live message payload as sent to the WebSocket */
            payload: components["schemas"]["PostFinalTranscriptMessage"];
        };
        PostSummarizationMessageData: {
            /** @description The summarization */
            results: string;
        };
        PostSummarizationMessage: {
            /**
             * @description Id of the live session
             * @example 4a39145c-2844-4557-8f34-34883f7be7d9
             */
            session_id: string;
            /**
             * @description Date of creation of the message. The date is formatted as an ISO 8601 string
             * @example 2021-09-01T12:00:00.123Z
             */
            created_at: string;
            /**
             * @description Error message if the addon failed
             * @example null
             */
            error: components["schemas"]["Error"] | null;
            /**
             * @default post_summarization
             * @example post_summarization
             * @enum {string}
             */
            type?: "post_summarization";
            /** @description The message data. "null" if the addon failed */
            data: components["schemas"]["PostSummarizationMessageData"] | null;
        };
        CallbackLivePostSummarizationMessage: {
            /**
             * Format: uuid
             * @description Id of the job
             * @example 45463597-20b7-4af7-b3b3-f5fb778203ab
             */
            id: string;
            /**
             * @default live.post_summarization
             * @example live.post_summarization
             * @enum {string}
             */
            event?: "live.post_summarization";
            /** @description The live message payload as sent to the WebSocket */
            payload: components["schemas"]["PostSummarizationMessage"];
        };
        PostTranscriptMessage: {
            /**
             * @description Id of the live session
             * @example 4a39145c-2844-4557-8f34-34883f7be7d9
             */
            session_id: string;
            /**
             * @description Date of creation of the message. The date is formatted as an ISO 8601 string
             * @example 2021-09-01T12:00:00.123Z
             */
            created_at: string;
            /**
             * @default post_transcript
             * @example post_transcript
             * @enum {string}
             */
            type?: "post_transcript";
            /** @description The message data */
            data: components["schemas"]["TranscriptionDTO"];
        };
        CallbackLivePostTranscriptMessage: {
            /**
             * Format: uuid
             * @description Id of the job
             * @example 45463597-20b7-4af7-b3b3-f5fb778203ab
             */
            id: string;
            /**
             * @default live.post_transcript
             * @example live.post_transcript
             * @enum {string}
             */
            event?: "live.post_transcript";
            /** @description The live message payload as sent to the WebSocket */
            payload: components["schemas"]["PostTranscriptMessage"];
        };
        SentimentAnalysisResult: {
            sentiment: string;
            emotion: string;
            text: string;
            start: number;
            end: number;
            channel: number;
        };
        SentimentAnalysisData: {
            /**
             * @description Id of the utterance used for this result
             * @example 00-00000011
             */
            utterance_id: string;
            /** @description The transcribed utterance */
            utterance: components["schemas"]["UtteranceDTO"];
            /** @description The sentiment analysis results */
            results: components["schemas"]["SentimentAnalysisResult"][];
        };
        SentimentAnalysisMessage: {
            /**
             * @description Id of the live session
             * @example 4a39145c-2844-4557-8f34-34883f7be7d9
             */
            session_id: string;
            /**
             * @description Date of creation of the message. The date is formatted as an ISO 8601 string
             * @example 2021-09-01T12:00:00.123Z
             */
            created_at: string;
            /**
             * @description Error message if the addon failed
             * @example null
             */
            error: components["schemas"]["Error"] | null;
            /**
             * @default sentiment_analysis
             * @example sentiment_analysis
             * @enum {string}
             */
            type?: "sentiment_analysis";
            /** @description The message data. "null" if the addon failed */
            data: components["schemas"]["SentimentAnalysisData"] | null;
        };
        CallbackLiveSentimentAnalysisMessage: {
            /**
             * Format: uuid
             * @description Id of the job
             * @example 45463597-20b7-4af7-b3b3-f5fb778203ab
             */
            id: string;
            /**
             * @default live.sentiment_analysis
             * @example live.sentiment_analysis
             * @enum {string}
             */
            event?: "live.sentiment_analysis";
            /** @description The live message payload as sent to the WebSocket */
            payload: components["schemas"]["SentimentAnalysisMessage"];
        };
        StartRecordingMessage: {
            /**
             * @description Id of the live session
             * @example 4a39145c-2844-4557-8f34-34883f7be7d9
             */
            session_id: string;
            /**
             * @description Date of creation of the message. The date is formatted as an ISO 8601 string
             * @example 2021-09-01T12:00:00.123Z
             */
            created_at: string;
            /**
             * @default start_recording
             * @example start_recording
             * @enum {string}
             */
            type?: "start_recording";
        };
        CallbackLiveStartRecordingMessage: {
            /**
             * Format: uuid
             * @description Id of the job
             * @example 45463597-20b7-4af7-b3b3-f5fb778203ab
             */
            id: string;
            /**
             * @default live.start_recording
             * @example live.start_recording
             * @enum {string}
             */
            event?: "live.start_recording";
            /** @description The live message payload as sent to the WebSocket */
            payload: components["schemas"]["StartRecordingMessage"];
        };
        StartSessionMessage: {
            /**
             * @description Id of the live session
             * @example 4a39145c-2844-4557-8f34-34883f7be7d9
             */
            session_id: string;
            /**
             * @description Date of creation of the message. The date is formatted as an ISO 8601 string
             * @example 2021-09-01T12:00:00.123Z
             */
            created_at: string;
            /**
             * @default start_session
             * @example start_session
             * @enum {string}
             */
            type?: "start_session";
        };
        CallbackLiveStartSessionMessage: {
            /**
             * Format: uuid
             * @description Id of the job
             * @example 45463597-20b7-4af7-b3b3-f5fb778203ab
             */
            id: string;
            /**
             * @default live.start_session
             * @example live.start_session
             * @enum {string}
             */
            event?: "live.start_session";
            /** @description The live message payload as sent to the WebSocket */
            payload: components["schemas"]["StartSessionMessage"];
        };
        StopRecordingAckData: {
            /**
             * @description Total audio duration in seconds
             * @example 344.45
             */
            recording_duration: number;
            /**
             * @description Audio duration left to process in seconds
             * @example 11.23
             */
            recording_left_to_process: number;
        };
        StopRecordingAckMessage: {
            /**
             * @description Id of the live session
             * @example 4a39145c-2844-4557-8f34-34883f7be7d9
             */
            session_id: string;
            /**
             * @description Date of creation of the message. The date is formatted as an ISO 8601 string
             * @example 2021-09-01T12:00:00.123Z
             */
            created_at: string;
            /**
             * @description Flag to indicate if the action was successfully acknowledged
             * @example true
             */
            acknowledged: boolean;
            /**
             * @description Error message if the action was not successfully acknowledged
             * @example null
             */
            error: components["schemas"]["Error"] | null;
            /**
             * @default stop_recording
             * @example stop_recording
             * @enum {string}
             */
            type?: "stop_recording";
            /** @description The message data. "null" if the action was not successfully acknowledged */
            data: components["schemas"]["StopRecordingAckData"] | null;
        };
        CallbackLiveStopRecordingAckMessage: {
            /**
             * Format: uuid
             * @description Id of the job
             * @example 45463597-20b7-4af7-b3b3-f5fb778203ab
             */
            id: string;
            /**
             * @default live.stop_recording
             * @example live.stop_recording
             * @enum {string}
             */
            event?: "live.stop_recording";
            /** @description The live message payload as sent to the WebSocket */
            payload: components["schemas"]["StopRecordingAckMessage"];
        };
        TranscriptMessageData: {
            /**
             * @description Id of the utterance
             * @example 00-00000011
             */
            id: string;
            /**
             * @description Flag to indicate if the transcript is final or not
             * @example true
             */
            is_final: boolean;
            /** @description The transcribed utterance */
            utterance: components["schemas"]["UtteranceDTO"];
        };
        TranscriptMessage: {
            /**
             * @description Id of the live session
             * @example 4a39145c-2844-4557-8f34-34883f7be7d9
             */
            session_id: string;
            /**
             * @description Date of creation of the message. The date is formatted as an ISO 8601 string
             * @example 2021-09-01T12:00:00.123Z
             */
            created_at: string;
            /**
             * @default transcript
             * @example transcript
             * @enum {string}
             */
            type?: "transcript";
            /** @description The message data */
            data: components["schemas"]["TranscriptMessageData"];
        };
        CallbackLiveTranscriptMessage: {
            /**
             * Format: uuid
             * @description Id of the job
             * @example 45463597-20b7-4af7-b3b3-f5fb778203ab
             */
            id: string;
            /**
             * @default live.transcript
             * @example live.transcript
             * @enum {string}
             */
            event?: "live.transcript";
            /** @description The live message payload as sent to the WebSocket */
            payload: components["schemas"]["TranscriptMessage"];
        };
        SpeechMessageData: {
            /**
             * @description Timestamp in seconds of the speech event
             * @example 12.56
             */
            time: number;
            /**
             * @description Channel of the speech event
             * @example 1
             */
            channel: number;
        };
        SpeechStartMessage: {
            /**
             * @description Id of the live session
             * @example 4a39145c-2844-4557-8f34-34883f7be7d9
             */
            session_id: string;
            /**
             * @description Date of creation of the message. The date is formatted as an ISO 8601 string
             * @example 2021-09-01T12:00:00.123Z
             */
            created_at: string;
            /**
             * @default speech_start
             * @example speech_start
             * @enum {string}
             */
            type?: "speech_start";
            /** @description The message data */
            data: components["schemas"]["SpeechMessageData"];
        };
        CallbackLiveSpeechStartMessage: {
            /**
             * Format: uuid
             * @description Id of the job
             * @example 45463597-20b7-4af7-b3b3-f5fb778203ab
             */
            id: string;
            /**
             * @default live.speech_start
             * @example live.speech_start
             * @enum {string}
             */
            event?: "live.speech_start";
            /** @description The live message payload as sent to the WebSocket */
            payload: components["schemas"]["SpeechStartMessage"];
        };
        SpeechEndMessage: {
            /**
             * @description Id of the live session
             * @example 4a39145c-2844-4557-8f34-34883f7be7d9
             */
            session_id: string;
            /**
             * @description Date of creation of the message. The date is formatted as an ISO 8601 string
             * @example 2021-09-01T12:00:00.123Z
             */
            created_at: string;
            /**
             * @default speech_end
             * @example speech_end
             * @enum {string}
             */
            type?: "speech_end";
            /** @description The message data */
            data: components["schemas"]["SpeechMessageData"];
        };
        CallbackLiveSpeechEndMessage: {
            /**
             * Format: uuid
             * @description Id of the job
             * @example 45463597-20b7-4af7-b3b3-f5fb778203ab
             */
            id: string;
            /**
             * @default live.speech_end
             * @example live.speech_end
             * @enum {string}
             */
            event?: "live.speech_end";
            /** @description The live message payload as sent to the WebSocket */
            payload: components["schemas"]["SpeechEndMessage"];
        };
        StreamingRequest: {
            /**
             * @description The encoding format of the audio stream. Supported formats:
             *     - PCM: 8, 16, 24, and 32 bits
             *     - A-law: 8 bits
             *     - μ-law: 8 bits
             *
             *     Note: No need to add WAV headers to raw audio as the API supports both formats.
             * @default wav/pcm
             */
            encoding?: components["schemas"]["StreamingSupportedEncodingEnum"];
            /**
             * @description The bit depth of the audio stream
             * @default 16
             */
            bit_depth?: components["schemas"]["StreamingSupportedBitDepthEnum"];
            /**
             * @description The sample rate of the audio stream
             * @default 16000
             */
            sample_rate?: components["schemas"]["StreamingSupportedSampleRateEnum"];
            /**
             * @description The number of channels of the audio stream
             * @default 1
             */
            channels?: number;
            /**
             * @description Custom metadata you can attach to this live transcription
             * @example {
             *       "user": "John Doe"
             *     }
             */
            custom_metadata?: {
                [key: string]: unknown;
            };
            /**
             * @description The model used to process the audio. "solaria-1" is used by default.
             * @default solaria-1
             */
            model?: components["schemas"]["StreamingSupportedModels"];
            /**
             * @description The endpointing duration in seconds. Endpointing is the duration of silence which will cause an utterance to be considered as finished
             * @default 0.05
             */
            endpointing?: number;
            /**
             * @description The maximum duration in seconds without endpointing. If endpointing is not detected after this duration, current utterance will be considered as finished
             * @default 5
             */
            maximum_duration_without_endpointing?: number;
            /** @description Specify the language configuration */
            language_config?: components["schemas"]["LanguageConfig"];
            /** @description Specify the pre-processing configuration */
            pre_processing?: components["schemas"]["PreProcessingConfig"];
            /** @description Specify the realtime processing configuration */
            realtime_processing?: components["schemas"]["RealtimeProcessingConfig"];
            /** @description Specify the post-processing configuration */
            post_processing?: components["schemas"]["PostProcessingConfig"];
            /** @description Specify the websocket messages configuration */
            messages_config?: components["schemas"]["MessagesConfig"];
            /**
             * @description If true, messages will be sent to configured url.
             * @default false
             */
            callback?: boolean;
            /** @description Specify the callback configuration */
            callback_config?: components["schemas"]["CallbackConfig"];
        };
        /** @enum {string} */
        StreamingSupportedRegions: "us-west" | "eu-west";
        InitStreamingResponse: {
            /**
             * Format: uuid
             * @description Id of the job
             * @example 45463597-20b7-4af7-b3b3-f5fb778203ab
             */
            id: string;
            /**
             * Format: date-time
             * @description Creation date
             * @example 2023-12-28T09:04:17.210Z
             */
            created_at: Date;
            /**
             * Format: uri
             * @description The websocket url to connect to for sending audio data. The url will contain the temporary token to authenticate the session.
             * @example wss://api.gladia.io/v2/live?token=4a39145c-2844-4557-8f34-34883f7be7d9
             */
            url: string;
        };
        ListStreamingResponse: {
            /**
             * Format: uri
             * @description URL to fetch the first page
             * @example https://api.gladia.io/v2/transcription?status=done&offset=0&limit=20
             */
            first: string;
            /**
             * Format: uri
             * @description URL to fetch the current page
             * @example https://api.gladia.io/v2/transcription?status=done&offset=0&limit=20
             */
            current: string;
            /**
             * Format: uri
             * @description URL to fetch the next page
             * @example https://api.gladia.io/v2/transcription?status=done&offset=20&limit=20
             */
            next: string | null;
            /** @description List of live transcriptions */
            items: components["schemas"]["StreamingResponse"][];
        };
        WebhookTranscriptionCreatedPayload: {
            /**
             * @default transcription.created
             * @example transcription.created
             * @enum {string}
             */
            event?: "transcription.created";
            payload: components["schemas"]["PreRecordedEventPayload"];
        };
        WebhookTranscriptionSuccessPayload: {
            /**
             * @default transcription.success
             * @example transcription.success
             * @enum {string}
             */
            event?: "transcription.success";
            payload: components["schemas"]["PreRecordedEventPayload"];
        };
        WebhookTranscriptionErrorPayload: {
            /**
             * @default transcription.error
             * @example transcription.error
             * @enum {string}
             */
            event?: "transcription.error";
            payload: components["schemas"]["PreRecordedEventPayload"];
        };
        WebhookLiveStartSessionPayload: {
            /**
             * @default live.start_session
             * @example live.start_session
             * @enum {string}
             */
            event?: "live.start_session";
            payload: components["schemas"]["LiveEventPayload"];
        };
        WebhookLiveStartRecordingPayload: {
            /**
             * @default live.start_recording
             * @example live.start_recording
             * @enum {string}
             */
            event?: "live.start_recording";
            payload: components["schemas"]["LiveEventPayload"];
        };
        WebhookLiveEndRecordingPayload: {
            /**
             * @default live.end_recording
             * @example live.end_recording
             * @enum {string}
             */
            event?: "live.end_recording";
            payload: components["schemas"]["LiveEventPayload"];
        };
        WebhookLiveEndSessionPayload: {
            /**
             * @default live.end_session
             * @example live.end_session
             * @enum {string}
             */
            event?: "live.end_session";
            payload: components["schemas"]["LiveEventPayload"];
        };
    };
    responses: never;
    parameters: never;
    requestBodies: never;
    headers: never;
    pathItems: never;
}
export type $defs = Record<string, never>;
export interface operations {
    FileController_upload_v2: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "multipart/form-data": {
                    /**
                     * Format: binary
                     * @description The file to be uploaded. This should be an audio or video file.
                     */
                    audio?: File;
                };
                "application/json": {
                    /** @description The URL of the audio or video file to be uploaded. */
                    audio_url?: string;
                };
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AudioUploadResponse"];
                };
            };
        };
    };
    AudioToTextController_audioTranscription: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "multipart/form-data": {
                    /** Format: binary */
                    audio?: File;
                    /** @default http://files.gladia.io/example/audio-transcription/split_infinity.wav */
                    audio_url?: string;
                    /**
                     * @default automatic single language
                     * @enum {string}
                     */
                    language_behaviour?: "automatic single language" | "automatic multiple languages" | "manual";
                    /** @enum {string} */
                    language?: "afrikaans" | "albanian" | "amharic" | "arabic" | "armenian" | "assamese" | "azerbaijani" | "bashkir" | "basque" | "belarusian" | "bengali" | "bosnian" | "breton" | "bulgarian" | "catalan" | "chinese" | "croatian" | "czech" | "danish" | "dutch" | "english" | "estonian" | "faroese" | "finnish" | "french" | "galician" | "georgian" | "german" | "greek" | "gujarati" | "haitian creole" | "hausa" | "hawaiian" | "hebrew" | "hindi" | "hungarian" | "icelandic" | "indonesian" | "italian" | "japanese" | "javanese" | "kannada" | "kazakh" | "khmer" | "korean" | "lao" | "latin" | "latvian" | "lingala" | "lithuanian" | "luxembourgish" | "macedonian" | "malagasy" | "malay" | "malayalam" | "maltese" | "maori" | "marathi" | "mongolian" | "myanmar" | "nepali" | "norwegian" | "nynorsk" | "occitan" | "pashto" | "persian" | "polish" | "portuguese" | "punjabi" | "romanian" | "russian" | "sanskrit" | "serbian" | "shona" | "sindhi" | "sinhala" | "slovak" | "slovenian" | "somali" | "spanish" | "sundanese" | "swahili" | "swedish" | "tagalog" | "tajik" | "tamil" | "tatar" | "telugu" | "thai" | "tibetan" | "turkish" | "turkmen" | "ukrainian" | "urdu" | "uzbek" | "vietnamese" | "welsh" | "yiddish" | "yoruba";
                    transcription_hint?: string;
                    /** @default false */
                    toggle_diarization?: boolean;
                    diarization_num_speakers?: number;
                    diarization_min_speakers?: number;
                    diarization_max_speakers?: number;
                    /** @default false */
                    toggle_direct_translate?: boolean;
                    /** @enum {string} */
                    target_translation_language?: "afrikaans" | "albanian" | "amharic" | "arabic" | "armenian" | "assamese" | "azerbaijani" | "bashkir" | "basque" | "belarusian" | "bengali" | "bosnian" | "breton" | "bulgarian" | "catalan" | "chinese" | "croatian" | "czech" | "danish" | "dutch" | "english" | "estonian" | "faroese" | "finnish" | "french" | "galician" | "georgian" | "german" | "greek" | "gujarati" | "haitian creole" | "hausa" | "hawaiian" | "hebrew" | "hindi" | "hungarian" | "icelandic" | "indonesian" | "italian" | "japanese" | "javanese" | "kannada" | "kazakh" | "khmer" | "korean" | "lao" | "latin" | "latvian" | "lingala" | "lithuanian" | "luxembourgish" | "macedonian" | "malagasy" | "malay" | "malayalam" | "maltese" | "maori" | "marathi" | "mongolian" | "myanmar" | "nepali" | "norwegian" | "nynorsk" | "occitan" | "pashto" | "persian" | "polish" | "portuguese" | "punjabi" | "romanian" | "russian" | "sanskrit" | "serbian" | "shona" | "sindhi" | "sinhala" | "slovak" | "slovenian" | "somali" | "spanish" | "sundanese" | "swahili" | "swedish" | "tagalog" | "tajik" | "tamil" | "tatar" | "telugu" | "thai" | "tibetan" | "turkish" | "turkmen" | "ukrainian" | "urdu" | "uzbek" | "vietnamese" | "welsh" | "wolof" | "yiddish" | "yoruba";
                    /**
                     * @default json
                     * @enum {string}
                     */
                    output_format?: "json" | "srt" | "vtt" | "plain" | "txt";
                    /** @default false */
                    toggle_noise_reduction?: boolean;
                    /** @default false */
                    toggle_accurate_words_timestamps?: boolean;
                    webhook_url?: string;
                };
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    TranscriptionController_list_v2: {
        parameters: {
            query?: {
                /** @description The starting point for pagination. A value of 0 starts from the first item. */
                offset?: number;
                /** @description The maximum number of items to return. Useful for pagination and controlling data payload size. */
                limit?: number;
                /** @description Filter items relevant to a specific date in ISO format (YYYY-MM-DD). */
                date?: Date;
                /** @description Include items that occurred before the specified date in ISO format. */
                before_date?: Date;
                /** @description Filter for items after the specified date. Use with `before_date` for a range. Date in ISO format. */
                after_date?: Date;
                /** @description Filter the list based on item status. Accepts multiple values from the predefined list. */
                status?: ("queued" | "processing" | "done" | "error")[];
                custom_metadata?: {
                    [key: string]: unknown;
                };
                /** @description Filter the list based on the item type. Supports multiple values from the predefined list. */
                kind?: ("pre-recorded" | "live")[];
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description A list of transcription jobs matching the parameters. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ListTranscriptionResponse"];
                };
            };
            /** @description You don't have the permissions to access transcription jobs */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["UnauthorizedErrorResponse"];
                };
            };
        };
    };
    TranscriptionController_initPreRecordedJob_v2: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["InitTranscriptionRequest"];
            };
        };
        responses: {
            /** @description The transcription job has been initiated */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["InitPreRecordedTranscriptionResponse"];
                };
            };
            /** @description Something is wrong with the request */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["BadRequestErrorResponse"];
                };
            };
            /** @description You don't have the permissions to initiate a new transcription job */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["UnauthorizedErrorResponse"];
                };
            };
            /** @description The parameters you gave are incorrect */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["UnprocessableEntityErrorResponse"];
                };
            };
        };
    };
    TranscriptionController_getTranscript_v2: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description Id of the transcription job */
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The transcription job's metadata */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PreRecordedResponse"] | components["schemas"]["StreamingResponse"];
                };
            };
            /** @description You don't have the permissions to access the transcription job */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["UnauthorizedErrorResponse"];
                };
            };
            /** @description The transcription job doesn't exist or has been deleted */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["NotFoundErrorResponse"];
                };
            };
        };
    };
    TranscriptionController_deleteTranscript_v2: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description Id of the transcription job */
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The transcription job has been successfully deleted */
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description You don't have the permissions to delete this transcription job */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["UnauthorizedErrorResponse"];
                };
            };
            /** @description The transcription job is not in a deletable state */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ForbiddenErrorResponse"];
                };
            };
            /** @description The transcription job doesn't exist or has been deleted */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["NotFoundErrorResponse"];
                };
            };
        };
    };
    TranscriptionController_getAudio_v2: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description Id of the transcription job */
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The audio file used for this transcription job */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/octet-stream": File;
                };
            };
            /** @description You don't have the permissions to access this transcription job or its audio file */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["UnauthorizedErrorResponse"];
                };
            };
            /** @description The transcription job or its audio file doesn't exist or has been deleted */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["NotFoundErrorResponse"];
                };
            };
        };
    };
    VideoToTextController_videoTranscription: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "multipart/form-data": {
                    /** Format: binary */
                    video?: File;
                    /** @default http://files.gladia.io/example/audio-transcription/split_infinity.wav */
                    video_url?: string;
                    /**
                     * @default automatic single language
                     * @enum {string}
                     */
                    language_behaviour?: "automatic single language" | "automatic multiple languages" | "manual";
                    /** @enum {string} */
                    language?: "afrikaans" | "albanian" | "amharic" | "arabic" | "armenian" | "assamese" | "azerbaijani" | "bashkir" | "basque" | "belarusian" | "bengali" | "bosnian" | "breton" | "bulgarian" | "catalan" | "chinese" | "croatian" | "czech" | "danish" | "dutch" | "english" | "estonian" | "faroese" | "finnish" | "french" | "galician" | "georgian" | "german" | "greek" | "gujarati" | "haitian creole" | "hausa" | "hawaiian" | "hebrew" | "hindi" | "hungarian" | "icelandic" | "indonesian" | "italian" | "japanese" | "javanese" | "kannada" | "kazakh" | "khmer" | "korean" | "lao" | "latin" | "latvian" | "lingala" | "lithuanian" | "luxembourgish" | "macedonian" | "malagasy" | "malay" | "malayalam" | "maltese" | "maori" | "marathi" | "mongolian" | "myanmar" | "nepali" | "norwegian" | "nynorsk" | "occitan" | "pashto" | "persian" | "polish" | "portuguese" | "punjabi" | "romanian" | "russian" | "sanskrit" | "serbian" | "shona" | "sindhi" | "sinhala" | "slovak" | "slovenian" | "somali" | "spanish" | "sundanese" | "swahili" | "swedish" | "tagalog" | "tajik" | "tamil" | "tatar" | "telugu" | "thai" | "tibetan" | "turkish" | "turkmen" | "ukrainian" | "urdu" | "uzbek" | "vietnamese" | "welsh" | "yiddish" | "yoruba";
                    transcription_hint?: string;
                    /** @default false */
                    toggle_diarization?: boolean;
                    diarization_num_speakers?: number;
                    diarization_min_speakers?: number;
                    diarization_max_speakers?: number;
                    /** @default false */
                    toggle_direct_translate?: boolean;
                    /** @enum {string} */
                    target_translation_language?: "afrikaans" | "albanian" | "amharic" | "arabic" | "armenian" | "assamese" | "azerbaijani" | "bashkir" | "basque" | "belarusian" | "bengali" | "bosnian" | "breton" | "bulgarian" | "catalan" | "chinese" | "croatian" | "czech" | "danish" | "dutch" | "english" | "estonian" | "faroese" | "finnish" | "french" | "galician" | "georgian" | "german" | "greek" | "gujarati" | "haitian creole" | "hausa" | "hawaiian" | "hebrew" | "hindi" | "hungarian" | "icelandic" | "indonesian" | "italian" | "japanese" | "javanese" | "kannada" | "kazakh" | "khmer" | "korean" | "lao" | "latin" | "latvian" | "lingala" | "lithuanian" | "luxembourgish" | "macedonian" | "malagasy" | "malay" | "malayalam" | "maltese" | "maori" | "marathi" | "mongolian" | "myanmar" | "nepali" | "norwegian" | "nynorsk" | "occitan" | "pashto" | "persian" | "polish" | "portuguese" | "punjabi" | "romanian" | "russian" | "sanskrit" | "serbian" | "shona" | "sindhi" | "sinhala" | "slovak" | "slovenian" | "somali" | "spanish" | "sundanese" | "swahili" | "swedish" | "tagalog" | "tajik" | "tamil" | "tatar" | "telugu" | "thai" | "tibetan" | "turkish" | "turkmen" | "ukrainian" | "urdu" | "uzbek" | "vietnamese" | "welsh" | "wolof" | "yiddish" | "yoruba";
                    /**
                     * @default json
                     * @enum {string}
                     */
                    output_format?: "json" | "srt" | "vtt" | "plain" | "txt";
                    /** @default false */
                    toggle_noise_reduction?: boolean;
                    /** @default false */
                    toggle_accurate_words_timestamps?: boolean;
                    webhook_url?: string;
                };
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    HistoryController_getList_v1: {
        parameters: {
            query?: {
                /** @description The starting point for pagination. A value of 0 starts from the first item. */
                offset?: number;
                /** @description The maximum number of items to return. Useful for pagination and controlling data payload size. */
                limit?: number;
                /** @description Filter items relevant to a specific date in ISO format (YYYY-MM-DD). */
                date?: Date;
                /** @description Include items that occurred before the specified date in ISO format. */
                before_date?: Date;
                /** @description Filter for items after the specified date. Use with `before_date` for a range. Date in ISO format. */
                after_date?: Date;
                /** @description Filter the list based on item status. Accepts multiple values from the predefined list. */
                status?: ("queued" | "processing" | "done" | "error")[];
                custom_metadata?: {
                    [key: string]: unknown;
                };
                /** @description Filter the list based on the item type. Supports multiple values from the predefined list. */
                kind?: ("pre-recorded" | "live")[];
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description A list of jobs */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ListHistoryResponse"];
                };
            };
        };
    };
    PreRecordedController_getPreRecordedJobs_v2: {
        parameters: {
            query?: {
                /** @description The starting point for pagination. A value of 0 starts from the first item. */
                offset?: number;
                /** @description The maximum number of items to return. Useful for pagination and controlling data payload size. */
                limit?: number;
                /** @description Filter items relevant to a specific date in ISO format (YYYY-MM-DD). */
                date?: Date;
                /** @description Include items that occurred before the specified date in ISO format. */
                before_date?: Date;
                /** @description Filter for items after the specified date. Use with `before_date` for a range. Date in ISO format. */
                after_date?: Date;
                /** @description Filter the list based on item status. Accepts multiple values from the predefined list. */
                status?: ("queued" | "processing" | "done" | "error")[];
                custom_metadata?: {
                    [key: string]: unknown;
                };
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description A list of pre recorded jobs matching the parameters. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ListPreRecordedResponse"];
                };
            };
            /** @description You don't have the permissions to access pre recorded jobs */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["UnauthorizedErrorResponse"];
                };
            };
        };
    };
    PreRecordedController_initPreRecordedJob_v2: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["InitTranscriptionRequest"];
            };
        };
        responses: {
            /** @description The pre recorded job has been initiated */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["InitPreRecordedTranscriptionResponse"];
                };
            };
            /** @description Something is wrong with the request */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["BadRequestErrorResponse"];
                };
            };
            /** @description You don't have the permissions to initiate a new pre recorded job */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["UnauthorizedErrorResponse"];
                };
            };
            /** @description The parameters you gave are incorrect */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["UnprocessableEntityErrorResponse"];
                };
            };
        };
    };
    PreRecordedController_getPreRecordedJob_v2: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description Id of the pre recorded job */
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The pre recorded job's metadata */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PreRecordedResponse"];
                };
            };
            /** @description You don't have the permissions to access the pre recorded job */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["UnauthorizedErrorResponse"];
                };
            };
            /** @description The pre recorded job doesn't exist or has been deleted */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["NotFoundErrorResponse"];
                };
            };
        };
    };
    PreRecordedController_deletePreRecordedJob_v2: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description Id of the pre recorded job */
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The pre recorded job has been successfully deleted */
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description You don't have the permissions to delete this pre recorded job */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["UnauthorizedErrorResponse"];
                };
            };
            /** @description The pre recorded job is not in a deletable state */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ForbiddenErrorResponse"];
                };
            };
            /** @description The pre recorded job doesn't exist or has been deleted */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["NotFoundErrorResponse"];
                };
            };
        };
    };
    PreRecordedController_getAudio_v2: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description Id of the pre recorded job */
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The audio file used for this pre recorded job */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/octet-stream": File;
                };
            };
            /** @description You don't have the permissions to access this pre recorded job or its audio file */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["UnauthorizedErrorResponse"];
                };
            };
            /** @description The pre recorded job or its audio file doesn't exist or has been deleted */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["NotFoundErrorResponse"];
                };
            };
        };
    };
    StreamingController_getStreamingJobs_v2: {
        parameters: {
            query?: {
                /** @description The starting point for pagination. A value of 0 starts from the first item. */
                offset?: number;
                /** @description The maximum number of items to return. Useful for pagination and controlling data payload size. */
                limit?: number;
                /** @description Filter items relevant to a specific date in ISO format (YYYY-MM-DD). */
                date?: Date;
                /** @description Include items that occurred before the specified date in ISO format. */
                before_date?: Date;
                /** @description Filter for items after the specified date. Use with `before_date` for a range. Date in ISO format. */
                after_date?: Date;
                /** @description Filter the list based on item status. Accepts multiple values from the predefined list. */
                status?: ("queued" | "processing" | "done" | "error")[];
                custom_metadata?: {
                    [key: string]: unknown;
                };
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description A list of live jobs matching the parameters. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ListStreamingResponse"];
                };
            };
            /** @description You don't have the permissions to access live jobs */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["UnauthorizedErrorResponse"];
                };
            };
        };
    };
    StreamingController_initStreamingSession_v2: {
        parameters: {
            query?: {
                /** @description The region used to process the audio. */
                region?: components["schemas"]["StreamingSupportedRegions"];
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["StreamingRequest"];
            };
        };
        responses: {
            /** @description The live job has been initiated */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["InitStreamingResponse"];
                };
            };
            /** @description Something is wrong with the request */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["BadRequestErrorResponse"];
                };
            };
            /** @description You don't have the permissions to initiate a new live job */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["UnauthorizedErrorResponse"];
                };
            };
            /** @description The parameters you gave are incorrect */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["UnprocessableEntityErrorResponse"];
                };
            };
        };
    };
    StreamingController_getStreamingJob_v2: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description Id of the live job */
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The live job's metadata */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["StreamingResponse"];
                };
            };
            /** @description You don't have the permissions to access the live job */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["UnauthorizedErrorResponse"];
                };
            };
            /** @description The live job doesn't exist or has been deleted */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["NotFoundErrorResponse"];
                };
            };
        };
    };
    StreamingController_deleteStreamingJob_v2: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description Id of the live job */
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The live job has been successfully deleted */
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description You don't have the permissions to delete this live job */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["UnauthorizedErrorResponse"];
                };
            };
            /** @description The live job is not in a deletable state */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ForbiddenErrorResponse"];
                };
            };
            /** @description The live job doesn't exist or has been deleted */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["NotFoundErrorResponse"];
                };
            };
        };
    };
    StreamingController_getAudio_v2: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description Id of the live job */
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The audio file used for this live job */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/octet-stream": File;
                };
            };
            /** @description You don't have the permissions to access this live job or its audio file */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["UnauthorizedErrorResponse"];
                };
            };
            /** @description The live job or its audio file doesn't exist or has been deleted */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["NotFoundErrorResponse"];
                };
            };
        };
    };
}
