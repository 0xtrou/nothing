import { Config } from "@remotion/cli/config";

// WebGL in headless Chromium without a GPU: SwiftShader through ANGLE.
Config.setChromiumOpenGlRenderer("swangle");
// Use the Chromium headless shell already on this machine instead of downloading one.
if (process.env.REMOTION_BROWSER) Config.setBrowserExecutable(process.env.REMOTION_BROWSER);
Config.setConcurrency(2);
Config.setVideoImageFormat("jpeg");
Config.setJpegQuality(92);
