import { apiClient } from "../client";
import type { LoginPayload, TokenResponse, UserOut } from "../../types/auth";

export const authApi = {
  login: (payload: LoginPayload) =>
    apiClient.post<TokenResponse>("/auth/login", payload).then((r) => r.data),
  me: () => apiClient.get<UserOut>("/auth/me").then((r) => r.data),
};
