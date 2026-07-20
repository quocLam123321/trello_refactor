import { MongoClient, ServerApiVersion } from 'mongodb'
import { env } from './environment.js'

let trelloDatabaseInstance = null

const mongodbClientInstance = new MongoClient(env.MONGODB_URI, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true
  }
})

const CONNECT = async () => {
  await mongodbClientInstance.connect()
  trelloDatabaseInstance = mongodbClientInstance.db(env.DATABASE_NAME)
}

const GET_DB = () => {
  if (!trelloDatabaseInstance) throw new Error('Must connect to database first')
  return trelloDatabaseInstance
}

export const mongodb = {
  CONNECT,
  GET_DB
}
