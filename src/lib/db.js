import mongoose from "mongoose";
import dns from "dns";
import { Service, Provider } from "./models";

dns.setDefaultResultOrder("ipv4first");

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  throw new Error("Please define the MONGODB_URI environment variable inside .env");
}

let cached = global.mongoose;

if (!cached) {
  cached = global.mongoose = { conn: null, promise: null };
}

async function dbConnect() {
  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    const opts = {
      bufferCommands: false,
    };

    cached.promise = mongoose.connect(MONGODB_URI, opts).then(async (mongooseInstance) => {
      await seedDatabase();
      return mongooseInstance;
    });
  }

  try {
    cached.conn = await cached.promise;
  } catch (e) {
    cached.promise = null;
    throw e;
  }

  return cached.conn;
}

async function seedDatabase() {
  const serviceCount = await Service.countDocuments();
  if (serviceCount === 0) {
    const services = [
      { id: "service-1", name: "Service 1" },
      { id: "service-2", name: "Service 2" },
      { id: "service-3", name: "Service 3" }
    ];
    await Service.insertMany(services);
  }

  const providerCount = await Provider.countDocuments();
  if (providerCount === 0) {
    const providers = [];
    for (let i = 1; i <= 8; i++) {
      providers.push({
        id: i,
        name: "Provider " + i,
        monthlyQuota: 10,
        leadsReceivedCount: 0,
        lastAssignedAt: null
      });
    }
    await Provider.insertMany(providers);
  }
}

export default dbConnect;
