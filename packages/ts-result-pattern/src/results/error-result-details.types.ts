import type { AssertNever } from "../objects/object.types";

/**
 * Standard error result details discriminant tags.
 */
export const StandardErrorResultDetailsDiscriminantTags = {
  AssertionFailedError: "AssertionFailedError",
  ShortCircuitedError: "ShortCircuitedError",
  TechnicalError: "TechnicalError",
  UserError: "UserError",
} as const;

/**
 * A map that consumers can augment to declare their custom discriminant tags.
 */
export interface CustomErrorResultDetailsDiscriminantTagMap {
  // declare module augmentation to add keys: MyCustomError: true;
}

/**
 * All custom discriminant tags added by consumers (keys of the map interface).
 */
export type CustomErrorResultDetailsDiscriminantTag = keyof CustomErrorResultDetailsDiscriminantTagMap;

/**
 * A type for all the standard error result details discriminant tags.
 */
export type StandardErrorResultDetailsDiscriminantTag = typeof StandardErrorResultDetailsDiscriminantTags[keyof typeof StandardErrorResultDetailsDiscriminantTags];

/**
 * A type for all the error result details discriminant tags (standard + custom).
 */
export type ErrorResultDetailsDiscriminantTag = StandardErrorResultDetailsDiscriminantTag | CustomErrorResultDetailsDiscriminantTag;

/**
 * Ensure there are no duplicate discriminant tags between standard and custom.
 */
type DuplicateTagValues = Extract<CustomErrorResultDetailsDiscriminantTag, StandardErrorResultDetailsDiscriminantTag>;
// NOTE: If there are non-unique discriminant tags, the following line will error and show the duplicate literals.
type _NoDuplicateTagsAllowed = AssertNever<DuplicateTagValues>;
