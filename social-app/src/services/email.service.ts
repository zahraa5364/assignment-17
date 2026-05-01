import nodemailer from "nodemailer";
import { AppError } from "../common/utils/app_error";

const createTransporter = () => {
  return nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });
};

export const sendEmail = async (
  to: string,
  subject: string,
  html: string
): Promise<void> => {
  try {
    const transporter = createTransporter();

    await transporter.sendMail({
      from: `"Social App" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      html,
    });

    console.log(`[Email Sent] To: ${to} | Subject: ${subject}`);
  } catch (error) {
    console.error("Email send error:", error);
    throw new AppError("Failed to send email", 500);
  }
};

export const emailTemplates = {
  confirmEmail: (otp: string) => `
    <div style="font-family: Arial, sans-serif; max-width: 500px; margin: auto; padding: 20px; border: 1px solid #ddd; border-radius: 8px;">
      <h2 style="color: #333;">Confirm Your Email</h2>
      <p>Use the OTP below to confirm your email. It expires in <strong>5 minutes</strong>.</p>
      <div style="font-size: 32px; font-weight: bold; letter-spacing: 8px; color: #4F46E5; text-align: center; padding: 20px;">
        ${otp}
      </div>
      <p style="color: #888; font-size: 12px;">If you didn't request this, please ignore this email.</p>
    </div>
  `,

  resetPassword: (otp: string) => `
    <div style="font-family: Arial, sans-serif; max-width: 500px; margin: auto; padding: 20px; border: 1px solid #ddd; border-radius: 8px;">
      <h2 style="color: #333;">Reset Your Password</h2>
      <p>Use the OTP below to reset your password. It expires in <strong>5 minutes</strong>.</p>
      <div style="font-size: 32px; font-weight: bold; letter-spacing: 8px; color: #DC2626; text-align: center; padding: 20px;">
        ${otp}
      </div>
      <p style="color: #888; font-size: 12px;">If you didn't request this, please ignore this email.</p>
    </div>
  `,
};
