import { z } from "zod";

/**
 * Plano de polimento, Etapa F1 (27/12/2026): a text field of the link (?q=, ?volta=, ?aba=…).
 * The router reads each value of the link as JSON, so a link written by hand with a number
 * ("?q=123") or true/false gives a number or a boolean, not a text. That value becomes the same
 * text ("123"); anything else that is not a text (null, a list, an object) is left out, as if it
 * were not in the link. The screen never opens the error page because of the link.
 */
export const linkText = z
  .union([z.string(), z.number(), z.boolean()])
  .transform((value) => String(value))
  .optional()
  .catch(undefined);
