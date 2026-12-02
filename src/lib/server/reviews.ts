import "server-only";
import { randomInt } from "node:crypto";
import type { Client, Review } from "@/lib/reviews";
import { kvGet, kvSet } from "./store";

const CLIENTS_KEY = "clients";
const REVIEWS_KEY = "reviews";

export async function getClients(): Promise<Client[]> {
  try {
    return (await kvGet<Client[]>(CLIENTS_KEY)) ?? [];
  } catch (e) {
    console.error("[reviews] could not read clients", e);
    return [];
  }
}

export async function getReviews(): Promise<Review[]> {
  try {
    return (await kvGet<Review[]>(REVIEWS_KEY)) ?? [];
  } catch (e) {
    console.error("[reviews] could not read reviews", e);
    return [];
  }
}

export const saveClients = (clients: Client[]) => kvSet(CLIENTS_KEY, clients);
export const saveReviews = (reviews: Review[]) => kvSet(REVIEWS_KEY, reviews);

// No 0/O, 1/I: codes are read out over the phone and typed by hand.
const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
export function newClientCode(taken: Set<string>) {
  for (;;) {
    const code = `NS-${Array.from({ length: 6 }, () => ALPHABET[randomInt(ALPHABET.length)]).join("")}`;
    if (!taken.has(code)) return code;
  }
}
