import mongoose from "mongoose";

/**
 * Checks whether a given value is a valid MongoDB ObjectId.
 * @param {string} id
 * @returns {boolean}
 */
export const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

/**
 * Builds a simple case-insensitive "contains" regex used for search
 * queries such as searching patients by name.
 * @param {string} text
 * @returns {RegExp}
 */
export const buildSearchRegex = (text) => {
  const escaped = text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(escaped, "i");
};
