import type {
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  RegisterResponse,
} from "../types/api";

export async function registerUser(_payload: RegisterRequest): Promise<RegisterResponse> {
  throw new Error("Not implemented");
}

export async function loginUser(_payload: LoginRequest): Promise<LoginResponse> {
  throw new Error("Not implemented");
}
