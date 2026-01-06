import redis from "../redis";

// Fallback in-memory storage for when Redis is not available
const memoryStore = new Map<string, { data: Record<string, any>, expiresAt: number }>();

const saveSession = async (sessionId: string, data: Record<string, any>) => {
  try {
    await redis.set(sessionId, JSON.stringify(data));
    await redis.expire(sessionId, 60 * 60 * 24 * 7); // 7 days
    return true;
  } catch (error) {
    // Fallback to in-memory storage
    const expiresAt = Date.now() + (60 * 60 * 24 * 7 * 1000); // 7 days in ms
    memoryStore.set(sessionId, { data, expiresAt });
    return true;
  }
};

const getSession = async (sessionId: string | null) => {
  if (!sessionId) return {};
  try {
    const session = await redis.get(sessionId) || "{}";
    return session ? JSON.parse(session) : {};
  } catch (error) {
    // Fallback to in-memory storage
    const stored = memoryStore.get(sessionId);
    if (!stored) return {};
    if (stored.expiresAt < Date.now()) {
      memoryStore.delete(sessionId);
      return {};
    }
    return stored.data;
  }
};

const deleteSession = async (sessionId: string) => {
  try {
    await redis.del(sessionId);
  } catch (error) {
    // Fallback
    memoryStore.delete(sessionId);
  }
  return true;
};

const getAllSessions = async () => {
  try {
    const sessions = await redis.keys("*");
    const sessionData = await Promise.all(sessions.map((session) => redis.get(session)));
    return sessionData.map((session) => JSON.parse(session || "{}")); 
  } catch (error) {
    // Fallback to in-memory storage
    return Array.from(memoryStore.values())
      .filter(item => item.expiresAt > Date.now())
      .map(item => item.data);
  }
}

const clearAllSessions = async () => {
  try {
    const sessions = await redis.keys("*");
    await Promise.all(sessions.map((session) => redis.del(session)));
  } catch (error) {
    // Fallback
    memoryStore.clear();
  }
  return true; 
}

export { saveSession, getSession, deleteSession, getAllSessions, clearAllSessions };
