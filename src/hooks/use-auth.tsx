"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { clearToken, getToken, setToken } from "@/lib/auth-token";
import type { AuthResponse } from "@/lib/types";

export function useUser() {
  return useQuery({
    queryKey: ["me"],
    queryFn: api.me,
    enabled: typeof document !== "undefined" && !!getToken(),
    staleTime: 5 * 60_000,
  });
}

/**
 * Após login/cadastro faz uma navegação completa: o middleware reavalia o cookie
 * e o cache do router do cliente (que guardou os redirects para /login) é descartado.
 */
function useOnAuthenticated() {
  return ({ token }: AuthResponse) => {
    setToken(token);
    const next = new URLSearchParams(location.search).get("next");
    const safeNext = next && next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard";
    location.replace(safeNext);
  };
}

export function useLogin() {
  const onSuccess = useOnAuthenticated();
  return useMutation({
    mutationFn: ({ email, password }: { email: string; password: string }) => api.login(email, password),
    onSuccess,
  });
}

export function useRegister() {
  const onSuccess = useOnAuthenticated();
  return useMutation({
    mutationFn: ({ name, email, password }: { name: string; email: string; password: string }) =>
      api.register(name, email, password),
    onSuccess,
  });
}

export function useLogout() {
  const qc = useQueryClient();
  return () => {
    clearToken();
    qc.clear();
    location.replace("/login");
  };
}
