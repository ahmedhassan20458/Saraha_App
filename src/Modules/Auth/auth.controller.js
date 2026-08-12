import { Router } from "express";
import * as authService from "./auth.service.js";
import { authentication } from "../../Middlewares/authentication.middleware.js";
import { TokenTypeEnum } from "../../Utils/enums/user.enum.js";
import * as authValidation from "./auth.validation.js";
import { validation } from "../../Middlewares/validation.middleware.js";

const router = Router();

router.post(
  "/signup",
  validation(authValidation.signupSchema),
  authService.signup,
);
router.post(
  "/login",
  validation(authValidation.loginSchema),
  authService.login,
);

router.post(
  "/logout",
  authentication({ tokenType: TokenTypeEnum.Access }),
  authService.logout,
);

router.patch(
  "/confirm-email",
  validation(authValidation.confirmEmailSchema),
  authService.confirmEmail,
);

router.patch(
  "/forget-password",
  validation(authValidation.forgetPassworSchema),
  authService.forgetPassword,
);

router.patch(
  "/reset-password",
  validation(authValidation.resetPassworSchema),
  authService.resetPassword,
);

router.post(
  "/refresh-token",
  authentication({ tokenType: TokenTypeEnum.Refresh }),
  authService.refreshToken,
);

router.post("/social-login", authService.loginWithGoogle);

router.post(
  "/logout-with-redis",
  authentication({ tokenType: TokenTypeEnum.Access }),
  authService.logoutWithRedis,
);

export default router;
