import { readFileSync, readdirSync } from "node:fs";

const EXPECTED_PACKAGE = "com.elroybenjamins.risingguildmaster";
const config = JSON.parse(readFileSync(new URL("../app.json", import.meta.url), "utf8")).expo;
const packageJson = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
const errors = [];

if (config.android?.package !== EXPECTED_PACKAGE) errors.push(`Android package must be ${EXPECTED_PACKAGE}.`);
if (config.ios?.bundleIdentifier !== EXPECTED_PACKAGE) errors.push(`iOS bundle identifier must be ${EXPECTED_PACKAGE}.`);

const adsPlugin = config.plugins?.some((entry) => (Array.isArray(entry) ? entry[0] : entry) === "react-native-google-mobile-ads");
if (adsPlugin || packageJson.dependencies?.["react-native-google-mobile-ads"] || packageJson.devDependencies?.["react-native-google-mobile-ads"]) errors.push("Advertising SDK must not be included in release builds.");
const lock = readFileSync(new URL("../pnpm-lock.yaml", import.meta.url), "utf8");
if (/react-native-google-mobile-ads/.test(lock)) errors.push("Advertising SDK remains in the dependency lockfile.");
if (!config.android?.blockedPermissions?.includes("com.google.android.gms.permission.AD_ID")) errors.push("Android advertising ID permission must remain blocked.");
const forbiddenRuntime = /admobRewardedAdProvider|dayMilestoneAdPresenter|dayMilestoneAdService|react-native-google-mobile-ads|initializeAdMobPrivacy|showAdMobPrivacyOptions|showAdMobRewardedAd|showReviveRewardedAd|showDayMilestoneRewardedInterstitial|Watch Ad & Revive|Manage Ad Privacy|Watch Ad · Support Development|Remove Ads · Permanent/i;
function scanSource(url) {
  for (const entry of readdirSync(url, { withFileTypes: true })) {
    const child = new URL(entry.name + (entry.isDirectory() ? "/" : ""), url);
    if (entry.isDirectory()) scanSource(child);
    else if (/\.tsx?$/.test(entry.name) && forbiddenRuntime.test(readFileSync(child, "utf8"))) errors.push(`Retired advertising flow remains in ${child.pathname}.`);
  }
}
scanSource(new URL("../src/", import.meta.url));
if (forbiddenRuntime.test(readFileSync(new URL("../App.tsx", import.meta.url), "utf8"))) errors.push("Retired advertising flow remains in App.tsx.");

const iapPlugin = config.plugins?.find((entry) => entry === "expo-iap" || (Array.isArray(entry) && entry[0] === "expo-iap"));
if (!iapPlugin) errors.push("The Expo IAP config plugin is missing, so Android billing permission will not be generated.");
if (!packageJson.dependencies?.["expo-iap"]) errors.push("The Expo IAP runtime dependency is missing.");

if (!config.extra?.eas?.projectId) errors.push("The Expo EAS project ID is missing.");
if (!config.icon || !config.android?.adaptiveIcon?.foregroundImage) errors.push("Production app icons are incomplete.");

if (errors.length) {
  console.error(errors.map((error) => `- ${error}`).join("\n"));
  process.exit(1);
}
console.log(`Release configuration verified for ${EXPECTED_PACKAGE}.`);
