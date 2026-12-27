// Largest encrypted export the server takes, in base64 characters. The server
// action body limit in next.config.js has to stay above it.
export const MAX_CIPHERTEXT_B64_CHARS = 10 * 1024 * 1024;
export const MAX_MARKS_B64_CHARS = 2 * 1024 * 1024;
