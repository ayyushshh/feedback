import mongoose from "mongoose"

type ConnectionObject = {
    isConnected?: number
}

const connection: ConnectionObject = {};

async function dbConnect(): Promise<void>{
    if(connection.isConnected){
        console.log("Database is already connected");
        return;
    }
    try {
        const db = await mongoose.connect(`${process.env.MONGODB_URI as string}/anonymous-feedback` || "");
        connection.isConnected = db.connections[0].readyState;
        console.log(db, connection.isConnected, db.connections);
        console.log("Database connected successfully");
    } catch (error) {
        if(error instanceof Error){
            console.log(error.message);
        }
        console.log("Database connection failed", error);
        process.exit(1);
    }
}

export default dbConnect;