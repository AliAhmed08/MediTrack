import { isValidObjectId, buildSearchRegex } from "../utils/validators.js";

describe("isValidObjectId", () => {
  it("returns true for a valid 24-character ObjectId", () => {
    expect(isValidObjectId("64b64b64b64b64b64b64b64b")).toBe(true);
  });

  it("returns false for an invalid id", () => {
    expect(isValidObjectId("not-an-id")).toBe(false);
  });

  it("returns false for an empty string", () => {
    expect(isValidObjectId("")).toBe(false);
  });
});

describe("buildSearchRegex", () => {
  it("builds a case-insensitive regex that matches partial text", () => {
    const regex = buildSearchRegex("ali");

    expect(regex.test("Ali Hassan")).toBe(true);
    expect(regex.test("Khalid Ali")).toBe(true);
    expect(regex.test("Mostafa")).toBe(false);
  });

  it("escapes special regex characters so they are treated literally", () => {
    const regex = buildSearchRegex("a+b");

    expect(regex.test("a+b clinic")).toBe(true);
    expect(regex.test("aXb clinic")).toBe(false);
  });
});
