import { Router } from "express";
import * as userService from "./user.service.js";
import { RoleEnum, TokenTypeEnum } from "../../Utils/enums/user.enum.js";
import {
  authentication,
  authorization,
} from "../../Middlewares/authentication.middleware.js";
import {
  fileValidation,
  localFileUpload,
} from "../../Utils/multer/local.multer.js";

import * as userValidation from "./user.validation.js";
import { validation } from "../../Middlewares/validation.middleware.js";
const router = Router();

router.get(
  "/profile",
  authentication({ tokenType: TokenTypeEnum.Access }),
  authorization({ accessRoles: [RoleEnum.Admin, RoleEnum.User] }),
  userService.getProfile,
);

router.patch(
  "/upload-file",
  authentication({ tokenType: TokenTypeEnum.Access }),
  authorization({ accessRoles: [RoleEnum.Admin, RoleEnum.User] }),
  localFileUpload({
    customPath: "users",
    validation: [...fileValidation.images],
  }).single("attachments"),
  userService.updateProfilePic,
);

router.patch(
  "/upload-cover-images",
  authentication({ tokenType: TokenTypeEnum.Access }),
  authorization({ accessRoles: [RoleEnum.Admin, RoleEnum.User] }),
  localFileUpload({
    customPath: "users",
    validation: [...fileValidation.images],
  }).array("attachments", 5),
  userService.updateProfilePic,
);

router.patch(
  "/update-password",
  authentication({ tokenType: TokenTypeEnum.Access }),
  authorization({ accessRoles: [RoleEnum.Admin, RoleEnum.User] }),
  validation(userValidation.updatePasswordSchema),
  userService.updatePassword,
);

router.patch(
  "{/:userId}/freeze-account",
  authentication({ tokenType: TokenTypeEnum.Access }),
  authorization({ accessRoles: [RoleEnum.Admin, RoleEnum.User] }),
  validation(userValidation.freezeSchema),
  userService.freezeAccount,
);

router.patch(
  "{/:userId}/restore-account",
  authentication({ tokenType: TokenTypeEnum.Access }),
  authorization({ accessRoles: [RoleEnum.Admin, RoleEnum.User] }),
  validation(userValidation.restoreSchema),
  userService.restoreAccount,
);

router.patch(
  "/:userId/hard-delete-account",
  authentication({ tokenType: TokenTypeEnum.Access }),
  authorization({ accessRoles: [RoleEnum.Admin] }),
  validation(userValidation.hardDeleteSchema),
  userService.hardDelete,
);

export default router;
