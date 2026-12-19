import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import { test } from "node:test";

test("the catalogue names every recording, and none has changed", () => {
  const { instruments } = JSON.parse(readFileSync("public/audio/manifest.json", "utf8"));
  const samples = Object.values(instruments).flatMap((i) => i.samples);
  for (const s of samples)
    assert.equal(
      createHash("sha256")
        .update(readFileSync("public" + s.url))
        .digest("hex"),
      s.sha256,
      s.url,
    );
  const files = readdirSync("public/audio", { recursive: true }).filter((f) =>
    /\.(mp3|wav|ogg|flac)$/.test(f),
  );
  assert.equal(files.length, samples.length);
});
