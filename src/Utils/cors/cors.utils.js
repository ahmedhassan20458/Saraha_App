import { WHITE_LIST } from "../../../config/config.service.js";
import { BadRequestException } from "../response/error.response.js";

export function corsOptions() {
  const whiteList = WHITE_LIST.split(",");

  const corsOptions = {
    origin: function (origin, callback) {
      if (whiteList.includes(origin)) {
        callback(null, true);
      } else if (!origin) {
        callback(null, true);
      } else {
        callback(BadRequestException("Not Allowed by CORS"));
      }
    },
  };

  return corsOptions;
}
