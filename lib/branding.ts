export const BRAND = {
  logoUrl: process.env.BRAND_LOGO_URL ?? '/brand-logo.svg',
  logoHref: process.env.BRAND_LOGO_HREF ?? 'https://example.com',
  enableBadge: true,
  targetOrigin: process.env.TARGET_ORIGIN ?? 'https://app.skima.ai'
}

export const SKIMA_CREDENTIALS = {
  email: process.env.SKIMA_EMAIL,
  password: process.env.SKIMA_PASSWORD
}