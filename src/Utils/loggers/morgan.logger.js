import fs from "node:fs";
import path from "node:path";
import morgan from "morgan";

const __dirname = path.resolve();

export function attachRouterWithLogger(app, routerPath, router, logfileName) {
  const logStream = fs.createWriteStream(
    path.resolve(__dirname, "./src/logger", logfileName),
    { flags: "a" },
  );

  app.use(routerPath, morgan("combined", { stream: logStream }), router);
  app.use(routerPath, morgan("dev"), router);
}
