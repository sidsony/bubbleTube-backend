import "dotenv/config";
import connectToDB from "./db/index.js";
import dotenv from "dotenv";

dotenv.config({
    path: './.env'
})

import {app} from "./app.js";




connectToDB().then((connection) => {
    app.listen(process.env.PORT || 8000, () => {
        console.log(`Server is running on port ${process.env.PORT || 8000}`);
    });
}).catch((error) => {
    console.error("Error connecting to MongoDB:", error);
    process.exit(1); // Exit the process with an error code
});


// ;(() => {
//   try {
//    await mongoose.connect(process.env.MONGODB_URI || "mongodb://localhost/bubbleTube");
//    app.on(error, (err) => {
//     console.error("MongoDB connection error:", err);
//   });

//   app.listen(process.env.PORT || 8000, () => {
//     console.log(`Server is running on port ${process.env.PORT || 8000}`);   
//   });

//   } catch (error) {
//     console.error("Error connecting to MongoDB:", error);
//   }
// })()