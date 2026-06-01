import type { UserRole } from "@/contexts/AuthContext";

const KEYCLOAK_URL = import.meta.env.VITE_KEYCLOAK_URL ?? "http://localhost:8080";
const KEYCLOAK_REALM = import.meta.env.VITE_KEYCLOAK_REALM ?? "apo";
const KEYCLOAK_CLIENT_ID = import.meta.env.VITE_KEYCLOAK_CLIENT_ID ?? "apo-frontend";

const issuer = `${KEYCLOAK_URL}/realms/${KEYCLOAK_REALM}`;
const authEndpoint = `${issuer}/protocol/openid-connect/auth`;
const tokenEndpoint = `${issuer}/protocol/openid-connect/token`;
const logoutEndpoint = `${issuer}/protocol/openid-connect/logout`;
const redirectUri = window.location.origin;

export const tokenStorage = {
  access: "apo_access_token",
  refresh: "apo_refresh_token",
  verifier: "apo_pkce_verifier",
  requestedRole: "apo_requested_role",
};

export type TokenSet = {
  access_token: string;
  refresh_token?: string;
  expires_in: number;
};

export type JwtPayload = {
  sub: string;
  name?: string;
  preferred_username?: string;
  email?: string;
  realm_access?: { roles?: string[] };
  resource_access?: Record<string, { roles?: string[] }>;
};

export function getAccessToken() {
  return localStorage.getItem(tokenStorage.access);
}

export function decodeJwt(token: string): JwtPayload {
  const [, payload] = token.split(".");
  return JSON.parse(atob(payload.replace(/-/g, "+").replace(/_/g, "/")));
}

export function extractRoles(payload: JwtPayload) {
  const roles = new Set<string>();
  payload.realm_access?.roles?.forEach((role) => roles.add(normalizeRole(role)));
  Object.values(payload.resource_access ?? {}).forEach((access) => {
    access.roles?.forEach((role) => roles.add(normalizeRole(role)));
  });
  return Array.from(roles);
}

export function roleFromAuthorities(authorities: string[]): UserRole | null {
  const requested = localStorage.getItem(tokenStorage.requestedRole) as UserRole | null;
  if (requested && authorities.includes(toAuthority(requested))) {
    return requested;
  }
  if (authorities.includes("ROLE_ADMIN") || authorities.includes("ROLE_SECRETARIA")) return "secretaria";
  if (authorities.includes("ROLE_COORDENADOR")) return "coordenador";
  if (authorities.includes("ROLE_COMISSAO")) return "comissao";
  if (authorities.includes("ROLE_ORIENTADOR")) return "orientador";
  if (authorities.includes("ROLE_PROFESSOR")) return "professor";
  if (authorities.includes("ROLE_ALUNO")) return "aluno";
  return null;
}

export function toAuthority(role: UserRole) {
  const map: Record<UserRole, string> = {
    aluno: "ROLE_ALUNO",
    professor: "ROLE_PROFESSOR",
    orientador: "ROLE_ORIENTADOR",
    comissao: "ROLE_COMISSAO",
    coordenador: "ROLE_COORDENADOR",
    secretaria: "ROLE_SECRETARIA",
  };
  return map[role];
}

export async function startLogin(role: UserRole) {
  const verifier = randomString(64);
  const challenge = await sha256Base64Url(verifier);
  localStorage.setItem(tokenStorage.verifier, verifier);
  localStorage.setItem(tokenStorage.requestedRole, role);

  const params = new URLSearchParams({
    client_id: KEYCLOAK_CLIENT_ID,
    redirect_uri: redirectUri,
    response_type: "code",
    scope: "openid profile email",
    code_challenge: challenge,
    code_challenge_method: "S256",
  });

  window.location.href = `${authEndpoint}?${params.toString()}`;
}

export async function exchangeCodeForToken(code: string): Promise<TokenSet> {
  const verifier = localStorage.getItem(tokenStorage.verifier);
  if (!verifier) {
    throw new Error("PKCE verifier nao encontrado");
  }

  const body = new URLSearchParams({
    grant_type: "authorization_code",
    client_id: KEYCLOAK_CLIENT_ID,
    redirect_uri: redirectUri,
    code,
    code_verifier: verifier,
  });

  const response = await fetch(tokenEndpoint, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
  });

  if (!response.ok) {
    throw new Error("Nao foi possivel trocar o codigo pelo token do Keycloak");
  }

  const tokenSet = await response.json() as TokenSet;
  localStorage.setItem(tokenStorage.access, tokenSet.access_token);
  if (tokenSet.refresh_token) {
    localStorage.setItem(tokenStorage.refresh, tokenSet.refresh_token);
  }
  localStorage.removeItem(tokenStorage.verifier);
  return tokenSet;
}

export function logoutFromKeycloak() {
  const refreshToken = localStorage.getItem(tokenStorage.refresh);
  localStorage.removeItem(tokenStorage.access);
  localStorage.removeItem(tokenStorage.refresh);
  localStorage.removeItem(tokenStorage.requestedRole);

  const params = new URLSearchParams({
    client_id: KEYCLOAK_CLIENT_ID,
    post_logout_redirect_uri: redirectUri,
  });
  if (refreshToken) {
    params.set("refresh_token", refreshToken);
  }
  window.location.href = `${logoutEndpoint}?${params.toString()}`;
}

function normalizeRole(role: string) {
  return role.startsWith("ROLE_") ? role : `ROLE_${role.toUpperCase()}`;
}

function randomString(length: number) {
  const bytes = crypto.getRandomValues(new Uint8Array(length));
  return base64Url(bytes);
}

async function sha256Base64Url(value: string) {
  const data = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return base64Url(new Uint8Array(digest));
}

function base64Url(bytes: Uint8Array) {
  return btoa(String.fromCharCode(...bytes))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}
