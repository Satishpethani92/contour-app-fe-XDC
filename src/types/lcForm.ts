export type ProductDesignatedVersion = {
  product: string;
  cordappVersion: string;
};

export type BNOCordappVersion = {
  cacheLastUpdatedTime: number;
  cacheExpiresAt: number;
  cacheExpired: boolean;
  contents: ProductDesignatedVersion[];
};
