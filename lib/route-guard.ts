export const PROTECTED_ROUTES = ["/upload", "/dashboard", "/visualization"] as const;

export function getAuthRedirectHref(targetPath: string) {
  const params = new URLSearchParams({ redirect: targetPath });
  return `/login?${params.toString()}`;
}

export function getRegisterRedirectHref(targetPath: string) {
  const params = new URLSearchParams({ redirect: targetPath });
  return `/register?${params.toString()}`;
}
