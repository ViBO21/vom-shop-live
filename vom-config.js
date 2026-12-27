/* Statikus shop -> SaaS ÉLES (universal-business-platform, gkbmlxplufepjmbttuzj).
   ELŐKÉSZÍTÉS: még nem élesítve, push nélkül. Csak publishable kulcs kerülhet bele,
   dashboardból (Project Settings > API), nem chatből. Service kulcs SOHA. */
window.VOM_CONFIG = {
  environment: "saas-production", isTest: false,
  supabaseUrl: "https://gkbmlxplufepjmbttuzj.supabase.co",
  supabaseAnonKey: "sb_publishable_kMgB-4fxfnn18e3cswSxag_Z-upYIUZ", // éles SaaS dashboardból töltendő
  organizationId: "c5540e5b-5012-4316-aee1-cf43b18841c1",
  tables: { products: "shop_products", categories: "shop_categories",
    productCategories: "shop_product_categories", exchangeRates: "exchange_rates" },
  submitRpc: "submit_shop_reservation"
};
