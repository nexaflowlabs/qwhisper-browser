export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, "") || "https://qwhisperai.com";

export const DOWNLOAD_URL = `${SITE_URL}/download`;
export const PRICING_URL = `${SITE_URL}/pricing`;
