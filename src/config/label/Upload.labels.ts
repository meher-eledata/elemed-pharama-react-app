import { UPLOAD_MAX_MB } from '../constants/Upload.constants';

// Copy shared by every upload UI (see Upload.constants.ts).
export const UPLOAD_LABELS = {
  FILE_TOO_LARGE: `File too large, max ${UPLOAD_MAX_MB} MB.`,
  // For a form that sends several files in ONE request: the limit is on the body.
  FILES_TOO_LARGE_COMBINED: `Together the files must be ${UPLOAD_MAX_MB} MB or less.`,
} as const;
