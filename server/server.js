import Hapi from "@hapi/hapi";
import mongoose from "mongoose";
import dotenv from "dotenv";
import shortRoutes from "./routes/shortRoutes.js";

dotenv.config();

const init = async () => {
  await mongoose.connect(process.env.MONGO_URI);

  const server = Hapi.server({
    port: process.env.PORT || 4000,
    host: "localhost",
    routes: { cors: { origin: ["*"] } },
  });

  server.route(shortRoutes);

  await server.start();
  console.log("Server running on %s", server.info.uri);
};

init();
