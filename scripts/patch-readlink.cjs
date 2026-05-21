const fs = require("fs");

function normalizeReadlinkError(error) {
  if (error && error.code === "EISDIR" && error.syscall === "readlink") {
    error.code = "EINVAL";
  }

  return error;
}

const originalReadlink = fs.readlink;
const originalReadlinkSync = fs.readlinkSync;
const originalPromisesReadlink = fs.promises.readlink;

fs.readlink = function patchedReadlink(path, options, callback) {
  if (typeof options === "function") {
    callback = options;
    options = undefined;
  }

  const wrappedCallback = (error, linkString) => {
    callback(normalizeReadlinkError(error), linkString);
  };

  if (options === undefined) {
    return originalReadlink.call(fs, path, wrappedCallback);
  }

  return originalReadlink.call(fs, path, options, wrappedCallback);
};

fs.readlinkSync = function patchedReadlinkSync(path, options) {
  try {
    return originalReadlinkSync.call(fs, path, options);
  } catch (error) {
    throw normalizeReadlinkError(error);
  }
};

fs.promises.readlink = async function patchedPromisesReadlink(...args) {
  try {
    return await originalPromisesReadlink.apply(fs.promises, args);
  } catch (error) {
    throw normalizeReadlinkError(error);
  }
};
