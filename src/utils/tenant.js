export const getTenantSlug = () => {
  const parts = window.location.hostname.split('.');
  // "acme.localhost" or "acme.example.com" → "acme"
  // "localhost" or "example.com" (root/no subdomain) → null
  if (parts.length >= 2 && parts[0] !== 'www') {
    return parts[0];
  }
  return null;
};

export const buildTenantLoginUrl = (tenantSlug) => {
  const { protocol, hostname, port } = window.location;
  const parts = hostname.split('.');
  const baseDomain = parts.length >= 2 ? parts.slice(1).join('.') : hostname;
  const portStr = port ? `:${port}` : '';
  return `${protocol}//${tenantSlug}.${baseDomain}${portStr}/login`;
};
