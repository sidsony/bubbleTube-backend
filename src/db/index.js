import express from "express";
import mongoose from "mongoose";


const connectToDB = async () => {
    try {
     const connectionInstance =  await mongoose.connect(process.env.MONGODB_URI || "mongodb://localhost/bubbleTube");
        console.log(`Connected to MongoDB database: ${connectionInstance.connection.host}`);
      
      } catch (error) {
        console.error("Error connecting to MongoDB:", error);
        process.exit(1); // Exit the process with an error code
      }

}

export default connectToDB;