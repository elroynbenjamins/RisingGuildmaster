import { describe, expect, it } from "vitest";
import appJson from "../app.json";

const app = appJson.expo;

describe("production identity", () => {
  it("uses the Google Play package name everywhere", () => {
    expect(app.android.package).toBe("com.elroybenjamins.risingguildmaster");
    expect(app.ios.bundleIdentifier).toBe("com.elroybenjamins.risingguildmaster");
  });

  it("ships without the advertising SDK", () => {
    expect(app.plugins.some((entry) => (Array.isArray(entry) ? entry[0] : entry) === "react-native-google-mobile-ads")).toBe(false);
  });
});
