// ABOUTME: /ai/faq.json: the questions and answers of the Centrex landing page, in English, for AI assistants.
// ABOUTME: Same list the page shows and its JSON-LD carries.
import { centrexFaq } from "../../centrex-schema.ts";

export function GET(): Response {
  return Response.json({ faqs: centrexFaq.en.map(([question, answer]) => ({ question, answer })) });
}
