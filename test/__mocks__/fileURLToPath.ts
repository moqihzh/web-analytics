// Mock fileURLToPath for testing
export const fileURLToPath = (url: URL) => {
  return url.pathname;
};