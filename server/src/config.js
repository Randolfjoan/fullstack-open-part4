// 4.1: the environment of the application lives in one place.
export const config = {
  mongoUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/fso-part4',
  secret: process.env.SECRET || 'part4-development-secret',
  tokenTime: process.env.TOKEN_TIME || '1h',
}
