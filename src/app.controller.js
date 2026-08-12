import connectDB from "./DB/connection.js";
import { authRouter } from "./Modules/Auth/index.js";
import { userRouter } from "./Modules/User/index.js";
import { messageRouter } from "./Modules/Messages/index.js";
import { successResponse } from "./Utils/response/success.response.js";
import {
  globalErrorHandler,
  NotFoundException,
} from "./Utils/response/error.response.js";
import cors from "cors";
import path from "node:path";
import { sendEmail } from "./Utils/email/email.utils.js";
import { corsOptions } from "./Utils/cors/cors.utils.js";
import helmet from "helmet";
import morgan from "morgan";
import { attachRouterWithLogger } from "./Utils/loggers/morgan.logger.js";
import { rateLimit } from "express-rate-limit";
import { redisConnection } from "./DB/redis-connection.js";

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  handler: (req, res) => {
    return res
      .status(429)
      .json({ message: "Too many requests ,please try agin later" });
  },
  legacyHeaders: false,
});
const bootstrap = async (app, express) => {
  app.use(
    express.json(),
    cors(corsOptions()),
    helmet(),
    morgan("dev"),
    limiter,
  );
  await connectDB();
  await redisConnection();

  attachRouterWithLogger(app, "/api/v1/auth", authRouter, "access.log");

  app.use("/uploads", express.static(path.resolve("./src/uploads")));
  app.use("/api/v1/auth", authRouter);
  app.use("/api/v1/users", userRouter);
  app.use("/api/v1/messages", messageRouter);

  app.all("/{*dummy}", (req, res, next) => {
    next(NotFoundException({ message: "Route not found" }));
  });
  app.use(globalErrorHandler);
};

export default bootstrap;
