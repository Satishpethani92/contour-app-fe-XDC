// Get to the const values of any object
export type Values<T> = T[keyof T];

export type KeyOf<T> = keyof T;

export type Optional<T> = { [P in keyof T]?: T[P] };

export type DeepOptional<T> = {
  [P in keyof T]?: T[P] extends object ? DeepOptional<T[P]> : T[P];
};

export type Nullable<T> = T | null | undefined;

export type DataAttributeKey = `data-${string}`;

export type ElementOf<T> = Exclude<T, undefined | null> extends Array<
  infer Element
>
  ? Element
  : unknown;

/*
  Make some keys of the type optional
*/
export type OptionalBy<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>;
