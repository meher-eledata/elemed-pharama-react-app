// One size limit for every file upload the app sends. The binding limit is
// Lambda's 6 MB synchronous payload: API Gateway base64-encodes the binary
// multipart body, so about 4.4 MB of file is the most that can arrive. A larger
// request never reaches the app (API Gateway answers with its own non-JSON 413).
// The backend caps every upload route at 4 MB, under that, answering
// 413 { error: 'File too large. Max 4MB.' }. Upload UIs pre-check against this and
// handle both kinds of 413 with extractUploadErrorMessage (utils/errorUtils).
export const UPLOAD_MAX_MB = 4;
export const UPLOAD_MAX_BYTES = UPLOAD_MAX_MB * 1024 * 1024;
