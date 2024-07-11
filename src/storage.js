const urlStore = new Map();

export const set = async (code, url) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      urlStore.set(code, url);
      resolve();
    }, 10); // Small delay to simulate async operation
  });
};

export const get = async (code) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(urlStore.get(code));
    }, 10); // Small delay to simulate async operation
  });
};