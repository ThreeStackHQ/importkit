const uploadWindows = new Map<string, number[]>();

export function checkUploadRateLimit(
  apiKeyId: string,
  windowMs = 3600000,
  maxRequests = 10,
): boolean {
  const now = Date.now();
  const window = uploadWindows.get(apiKeyId) ?? [];
  const filtered = window.filter((t) => now - t < windowMs);
  if (filtered.length >= maxRequests) return false;
  filtered.push(now);
  uploadWindows.set(apiKeyId, filtered);
  return true;
}
