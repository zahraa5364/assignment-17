export interface SignupRequestDto {
  username: string;
  email: string;
  password: string;
  cPassword: string;
  phone?: string;
  address?: string;
  age?: number;
  gender?: "male" | "female";
}

export interface ConfirmEmailDto {
  email: string;
  otp: string;
}

export interface LoginDto {
  email: string;
  password: string;
}

export interface ForgetPasswordDto {
  email: string;
}

export interface UpdatePasswordDto {
  email: string;
  otp: string;
  newPassword: string;
}
