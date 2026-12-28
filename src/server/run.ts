import "server-only";
import { unstable_rethrow } from "next/navigation";
import { ZodError } from "zod";
import { AppError } from "./errors";

export type Result<T = void> = { ok: true; data: T } | { ok: false; error: string };

/** Runs a service and turns problems into a safe message. Unexpected errors are logged, not shown. */
export async function run<T>(work: () => Promise<T>): Promise<Result<T>> {
  try {
    return { ok: true, data: await work() };
  } catch (error) {
    unstable_rethrow(error);
    if (error instanceof AppError) return { ok: false, error: error.message };
    if (error instanceof ZodError) return { ok: false, error: error.issues[0]?.message ?? "Please check the form." };
    console.error(error);
    return { ok: false, error: "Something went wrong. Please try again." };
  }
}
