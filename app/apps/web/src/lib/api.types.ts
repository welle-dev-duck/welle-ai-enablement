import type { components } from "@/generated/api.interface";
export type ApiSchema<Name extends keyof components["schemas"]> =
  components["schemas"][Name];
export type CamelKey<Key extends string> =
  Key extends `${infer Head}_${infer Tail}`
    ? `${Head}${Capitalize<CamelKey<Tail>>}`
    : Key;
export type CamelKeys<Value> = Value extends readonly (infer Item)[]
  ? CamelKeys<Item>[]
  : Value extends object
    ? {
        [
          Key in keyof Value as Key extends string ? CamelKey<Key> : Key
        ]: CamelKeys<Value[Key]>;
      }
    : Value;

export type UploadTarget = ApiSchema<"UploadTargetResponseDto">;
