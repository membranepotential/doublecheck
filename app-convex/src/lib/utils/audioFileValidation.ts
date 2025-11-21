/**
 * Audio file validation utilities
 */

/**
 * Maximum file size: 500MB
 * This is a reasonable limit for audio files (e.g., a 3-hour podcast at high quality)
 */
export const MAX_FILE_SIZE = 500 * 1024 * 1024; // 500MB in bytes

/**
 * Allowed MIME types for audio files
 * Includes both music and audio formats commonly used
 */
export const ALLOWED_AUDIO_MIME_TYPES = [
  // Standard audio formats
  'audio/mpeg', // MP3
  'audio/mp3', // MP3 (alternative)
  'audio/wav', // WAV
  'audio/wave', // WAV (alternative)
  'audio/x-wav', // WAV (alternative)
  'audio/aac', // AAC
  'audio/mp4', // M4A, MP4 audio
  'audio/x-m4a', // M4A (alternative)
  'audio/ogg', // OGG Vorbis
  'audio/opus', // Opus
  'audio/webm', // WebM audio
  'audio/flac', // FLAC
  'audio/x-flac', // FLAC (alternative)

  // Music formats
  'audio/midi', // MIDI
  'audio/x-midi', // MIDI (alternative)

  // Other formats
  'audio/3gpp', // 3GP
  'audio/3gpp2', // 3G2
  'audio/aiff', // AIFF
  'audio/x-aiff', // AIFF (alternative)

  // Video formats that might contain audio (common use case)
  'video/mp4', // MP4 video (has audio track)
  'video/webm', // WebM video (has audio track)
  'video/ogg', // OGG video (has audio track)
];

/**
 * Common audio file extensions (for additional validation)
 */
export const ALLOWED_AUDIO_EXTENSIONS = [
  '.mp3',
  '.wav',
  '.aac',
  '.m4a',
  '.ogg',
  '.opus',
  '.flac',
  '.webm',
  '.wma',
  '.mid',
  '.midi',
  '.aiff',
  '.3gp',
  '.3g2',
  '.mp4',
];

/**
 * File size limits based on quality/duration estimates
 */
export const FILE_SIZE_ESTIMATES = {
  lowQuality: 1 * 1024 * 1024, // 1MB ≈ 8 minutes at 16kbps
  mediumQuality: 10 * 1024 * 1024, // 10MB ≈ 10 minutes at 128kbps
  highQuality: 50 * 1024 * 1024, // 50MB ≈ 35 minutes at 192kbps
  veryHighQuality: 100 * 1024 * 1024, // 100MB ≈ 1 hour at 192kbps
};

/**
 * Validation result type
 */
export interface AudioValidationResult {
  valid: boolean;
  error?: string;
  warning?: string;
}

/**
 * Format file size for human-readable display
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes';

  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return `${Math.round((bytes / Math.pow(k, i)) * 100) / 100} ${sizes[i]}`;
}

/**
 * Get file extension from filename
 */
function getFileExtension(filename: string): string {
  return filename
    .slice(((filename.lastIndexOf('.') - 1) >>> 0) + 1)
    .toLowerCase();
}

/**
 * Validate audio file
 *
 * @param file - The file to validate
 * @returns Validation result with error/warning messages if applicable
 */
export function validateAudioFile(file: File): AudioValidationResult {
  // Check if file exists
  if (!file) {
    return {
      valid: false,
      error: 'No file provided',
    };
  }

  // Check file size
  if (file.size === 0) {
    return {
      valid: false,
      error: 'File is empty (0 bytes)',
    };
  }

  if (file.size > MAX_FILE_SIZE) {
    return {
      valid: false,
      error: `File is too large (${formatFileSize(file.size)}). Maximum size is ${formatFileSize(MAX_FILE_SIZE)}`,
    };
  }

  // Validate MIME type
  const mimeTypeValid = ALLOWED_AUDIO_MIME_TYPES.includes(file.type);

  // Validate file extension as fallback (browsers sometimes report incorrect MIME types)
  const extension = `.${getFileExtension(file.name)}`;
  const extensionValid = ALLOWED_AUDIO_EXTENSIONS.includes(extension);

  // If both MIME type and extension are invalid, reject
  if (!mimeTypeValid && !extensionValid) {
    return {
      valid: false,
      error: `Invalid file type "${file.type || 'unknown'}" (${extension}). Please upload an audio file (MP3, WAV, M4A, AAC, OGG, FLAC, etc.)`,
    };
  }

  // Warn if MIME type doesn't match but extension is valid (browser issue)
  if (!mimeTypeValid && extensionValid) {
    return {
      valid: true,
      warning: `File extension is valid (${extension}) but MIME type "${file.type}" is not recognized. Proceeding with caution.`,
    };
  }

  // Warn for very large files
  if (file.size > FILE_SIZE_ESTIMATES.veryHighQuality) {
    return {
      valid: true,
      warning: `File is quite large (${formatFileSize(file.size)}). Upload and processing may take longer.`,
    };
  }

  // File is valid
  return {
    valid: true,
  };
}
