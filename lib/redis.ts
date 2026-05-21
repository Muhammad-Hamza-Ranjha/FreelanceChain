const memoryCache = new Map<string, { value: string; expiresAt?: number }>();

export async function cacheGet(key: string) {
  const item = memoryCache.get(key);

  if (!item) {
    return null;
  }

  if (item.expiresAt && item.expiresAt < Date.now()) {
    memoryCache.delete(key);
    return null;
  }

  return item.value;
}

export async function cacheSet(key: string, value: string, ttlSeconds?: number) {
  memoryCache.set(key, {
    value,
    expiresAt: ttlSeconds ? Date.now() + ttlSeconds * 1000 : undefined,
  });
}

