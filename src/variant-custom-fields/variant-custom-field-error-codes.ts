/** Returned as `code` in the error body so the client can choose the right message. */
export const VARIANT_CUSTOM_FIELD_ERROR_CODES = {
  FIELD_NAME_TAKEN: "field_name_taken",
  GROUP_NAME_TAKEN: "field_group_name_taken",
  GROUP_NOT_EMPTY: "field_group_not_empty",
  GROUP_NOT_FOUND: "field_group_not_found",
} as const;
