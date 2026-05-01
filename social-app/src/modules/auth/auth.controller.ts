import { Router } from "express";
import AuthService from "./auth.service";
import {
  authentication,
  authorization,
} from "../../common/middlewares/authentication.middleware";

const router = Router();

router.post("/signup", AuthService.signup);
router.post("/confirm-email", AuthService.confirmEmail);
router.post("/login", AuthService.login);
router.post("/forget-password", AuthService.forgetPassword);
router.post("/reset-password", AuthService.updatePassword);

router.post("/logout", authentication, AuthService.logout);


export default router;
