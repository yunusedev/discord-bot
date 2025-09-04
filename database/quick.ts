import { mongo } from "../configs/config.json";
import { QuickMongoClient, QuickMongo } from "quick-mongo-super";

let db: QuickMongo<any, any>;

export const Quick = async () => {
  if (db) return db;

  const client = new QuickMongoClient(mongo as string);
  await client.connect();

  db = new QuickMongo(client, {
    name: "core",
    collectionName: "main"
  });

  return db;
};
