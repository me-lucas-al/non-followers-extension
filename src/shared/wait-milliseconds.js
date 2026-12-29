export const waitMilliseconds = (milliseconds) =>
  new Promise((resolveAfterDelay) => setTimeout(resolveAfterDelay, milliseconds))
