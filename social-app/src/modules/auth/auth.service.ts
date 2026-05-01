import { Request, Response, NextFunction } from "express";
import UserRepository from "../../DB/repository/user.repository";
import { comparePassword } from "../../common/utils/hash";
import { generateOtp } from "../../common/utils/generate_otp";
import { sendEmail, emailTemplates } from "../../services/email.service";
import { generateToken } from "../../services/token.service";
import { redisService, REDIS_PREFIXES } from "../../services/redis.service";
import { AppError } from "../../common/utils/app_error";
import { AuthRequest } from "../../common/middlewares/authentication.middleware";

const OTP_TTL = 300; 

class AuthService {
  private userRepo = new UserRepository();

  signup = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { username, email, password, cPassword, phone, address, age, gender } = req.body;

      
      if (password !== cPassword) {
        throw new AppError("Passwords do not match", 400);
      }

      const existingUser = await this.userRepo.findByEmail(email);
      if (existingUser) {
        throw new AppError("Email already in use", 409);
      }

      const otp = generateOtp();

      await this.userRepo.create({
        username,
        email,
        password, 
        phone,
        address,
        age,
        gender,
        isConfirmed: false,
      });

      await redisService.set(`${REDIS_PREFIXES.OTP}${email}`, otp, OTP_TTL);

      await sendEmail(email, "Confirm Your Email", emailTemplates.confirmEmail(otp));

      return res.status(201).json({
        message: "Account created! Please check your email for the OTP.",
      });
    } catch (error) {
      next(error);
    }
  };

  confirmEmail = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { email, otp } = req.body;

      const user = await this.userRepo.findByEmail(email);
      if (!user) throw new AppError("User not found", 404);

      if (user.isConfirmed) {
        throw new AppError("Email is already confirmed", 400);
      }

      // Retrieve OTP from Redis
      const savedOtp = await redisService.get(`${REDIS_PREFIXES.OTP}${email}`);

      if (!savedOtp) {
        throw new AppError("OTP has expired. Please request a new one.", 400);
      }

      if (savedOtp !== otp) {
        throw new AppError("Invalid OTP", 400);
      }

      user.isConfirmed = true;
      await user.save();
      await redisService.del(`${REDIS_PREFIXES.OTP}${email}`);

      return res.json({ message: "Email confirmed successfully!" });
    } catch (error) {
      next(error);
    }
  };

  login = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { email, password } = req.body;

      const user = await this.userRepo.findByEmail(email);

      // Use same error message for both cases to prevent user enumeration
      if (!user) {
        throw new AppError("Invalid credentials", 401);
      }

      const isMatch = comparePassword(password, user.password);
      if (!isMatch) {
        throw new AppError("Invalid credentials", 401);
      }

      if (!user.isConfirmed) {
        throw new AppError("Please confirm your email before logging in", 403);
      }

      // Generate JWT and store in Redis with prefix
      const token = generateToken({ id: user._id.toString(), role: user.role });
      await redisService.set(`${REDIS_PREFIXES.TOKEN}${token}`, "valid");

      return res.json({
        message: "Logged in successfully",
        token,
      });
    } catch (error) {
      next(error);
    }
  };

  // ─── Forget Password ──────────────────────────────────────────────────────
  forgetPassword = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { email } = req.body;

      const user = await this.userRepo.findByEmail(email);
      if (!user) throw new AppError("No account found with this email", 404);

      // Generate and store OTP
      const otp = generateOtp();
      await redisService.set(`${REDIS_PREFIXES.OTP}${email}`, otp, OTP_TTL);

      // Send reset email
      await sendEmail(email, "Reset Your Password", emailTemplates.resetPassword(otp));

      return res.json({ message: "OTP sent to your email" });
    } catch (error) {
      next(error);
    }
  };

  updatePassword = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { email, otp, newPassword } = req.body;

      const savedOtp = await redisService.get(`${REDIS_PREFIXES.OTP}${email}`);

      if (!savedOtp) {
        throw new AppError("OTP has expired. Please request a new one.", 400);
      }

      if (savedOtp !== otp) {
        throw new AppError("Invalid OTP", 400);
      }

      const user = await this.userRepo.findByEmail(email);
      if (!user) throw new AppError("User not found", 404);

      user.password = newPassword; 
      await user.save();

      // Remove OTP from Redis
      await redisService.del(`${REDIS_PREFIXES.OTP}${email}`);

      return res.json({ message: "Password updated successfully" });
    } catch (error) {
      next(error);
    }
  };

  logout = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const rawToken =
        (req.headers.token as string) ||
        req.headers.authorization?.replace("Bearer ", "");

      if (!rawToken) throw new AppError("Token missing", 400);

      // Remove token from Redis to invalidate session
      await redisService.del(`${REDIS_PREFIXES.TOKEN}${rawToken}`);

      return res.json({ message: "Logged out successfully" });
    } catch (error) {
      next(error);
    }
  };
}

export default new AuthService();
