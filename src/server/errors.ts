/** An expected problem with a message that is safe to show to the user. */
export class AppError extends Error {}

export const notFoundError = (what: string) => new AppError(`${what} was not found.`);
export const changedError = () => new AppError("This was just changed by someone else. The page will show the latest state.");
