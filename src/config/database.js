import mongoose from 'mongoose';
import dotenv from "dotenv";

dotenv.config();

export class MongoDBClient {
	static async connect() {
		try {
			const conn = await mongoose.connect(`${process.env.MONGODB_URI}/${process.env.MONGODB_NAME}?authSource=admin`);
			console.log(`MongoDB is connected: ${conn.connection.host}`);
		}
		catch (error) {
			console.error(`Error: ${error.message}`);
			process.exit(1);
		}
	}
}