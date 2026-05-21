const path = require("path");

require("./patch-readlink.cjs");

const patchOption = "--require=./scripts/patch-readlink.cjs";
const nodeOptions = process.env.NODE_OPTIONS || "";

if (!nodeOptions.includes(patchOption)) {
  process.env.NODE_OPTIONS = [nodeOptions, patchOption].filter(Boolean).join(" ");
}

const nextBin = path.resolve(__dirname, "..", "node_modules", "next", "dist", "bin", "next");

process.argv = [process.argv[0], nextBin, ...process.argv.slice(2)];
require(nextBin);
