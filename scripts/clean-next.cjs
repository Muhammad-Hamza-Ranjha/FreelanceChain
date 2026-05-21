const fs = require("fs");
const path = require("path");

const root = path.resolve(process.cwd());
const target = path.resolve(root, ".next");

if (!target.startsWith(root + path.sep)) {
  throw new Error(`Refusing to remove unexpected path: ${target}`);
}

if (fs.existsSync(target)) {
  fs.rmSync(target, {
    recursive: true,
    force: true,
    maxRetries: 5,
    retryDelay: 250,
  });
  console.log("Removed .next");
}
