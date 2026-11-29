/** Retired non-consumable SKU. Restore previously owned purchases only; never offer it for sale. */
export const REMOVE_ADS_PRODUCT_ID = "guildmaster_remove_ads";
export type PermanentPurchaseHandler = () => void | Promise<void>;
