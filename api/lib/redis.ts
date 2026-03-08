import Redis from 'ioredis'

let redisClient: Redis | null = null

export const getRedisClient = () => {
  if (!redisClient) {
    const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379'
    redisClient = new Redis(redisUrl)
    
    redisClient.on('error', (err) => {
      console.error('Redis error:', err)
    })
    
    redisClient.on('connect', () => {
      console.log('Redis connected')
    })
  }
  return redisClient
}

export const setCache = async (key: string, value: any, expireSeconds: number = 3600) => {
  const client = getRedisClient()
  try {
    await client.set(key, JSON.stringify(value), 'EX', expireSeconds)
  } catch (error) {
    console.error('Set cache error:', error)
  }
}

export const getCache = async (key: string) => {
  const client = getRedisClient()
  try {
    const value = await client.get(key)
    return value ? JSON.parse(value) : null
  } catch (error) {
    console.error('Get cache error:', error)
    return null
  }
}

export const deleteCache = async (key: string) => {
  const client = getRedisClient()
  try {
    await client.del(key)
  } catch (error) {
    console.error('Delete cache error:', error)
  }
}

export const clearCacheByPattern = async (pattern: string) => {
  const client = getRedisClient()
  try {
    const keys = await client.keys(pattern)
    if (keys.length > 0) {
      await client.del(...keys)
    }
  } catch (error) {
    console.error('Clear cache by pattern error:', error)
  }
}
