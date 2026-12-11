import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { clubs } from "../src/clubs.js";
import { clubDetails } from "../src/club-details-data.js";

// Catch accidental mixing of adjacent branches when updating equipment and photos.
test("zone capacities reconcile with all six clubs and every setup is complete", () => {
  assert.deepEqual(Object.keys(clubDetails).sort(), clubs.map(c => c.id).sort());
  for (const club of clubs) {
    const { zones } = clubDetails[club.id];
    assert.equal(zones.reduce((total, zone) => total + zone.seats, 0), club.computers, club.area);
    assert.equal(new Set(zones.map(zone => zone.name)).size, zones.length);
    for (const zone of zones) {
      assert.ok(Number.isInteger(zone.seats) && zone.seats > 0);
      for (const key of ["cpu", "gpu", "ram", "monitor", "storage", "keyboard", "mouse", "headset", "chair", "internet"]) {
        assert.ok(zone[key]?.trim(), `${club.area}: ${zone.name} is missing ${key}`);
      }
      assert.equal(Number(zone.monitor.match(/(\d+)\s*Гц/)[1]), zone.hz);
    }
  }
});

test("each gallery ships real JPEG assets with its own Yandex source", () => {
  const sources = new Set();
  for (const club of clubs) {
    const data = clubDetails[club.id];
    assert.match(data.photoSource, /^https:\/\/yandex\.ru\/maps\/org\/\d+\/photos\/$/);
    sources.add(data.photoSource);
    assert.equal(data.photos.length, 4);
    for (const photo of data.photos) {
      assert.ok(photo.src.startsWith(`/clubs/${club.id}/`));
      const image = readFileSync(new URL(`../public${photo.src}`, import.meta.url));
      assert.equal(image.readUInt16BE(0), 0xffd8, `${photo.src} must be a JPEG`);
      assert.ok(image.length > 10000);
      assert.match(photo.original, /^https:\/\/avatars\.mds\.yandex\.net\//);
    }
    for (const social of data.socials) {
      assert.ok(["vk.ru", "t.me"].includes(new URL(social.url).hostname));
    }
  }
  assert.equal(sources.size, 6);
});
