import { PRIMITIVES } from "animspec";
export { createCanvas } from "@napi-rs/canvas";
export const effects = Object.fromEntries(
  ["plasma", "gridhorizon", "tunnel"].map((name) => [
    name,
    PRIMITIVES.find((p) => p.type === name),
  ]),
);
