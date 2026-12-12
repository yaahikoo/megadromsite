import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { clubs } from "../src/clubs.js";
import { clubDetails } from "../src/club-details-data.js";

test("club equipment and known capacities are internally consistent", () => {
  assert.deepEqual(Object.keys(clubDetails).sort(), clubs.map(c => c.id).sort());
  for (const club of clubs) {
    const { zones } = clubDetails[club.id];
    const seats = zones.filter(zone => zone.seats !== undefined).map(zone => zone.seats);
    assert.ok(seats.every(count => Number.isInteger(count) && count > 0));
    const total = seats.reduce((sum, count) => sum + count, 0);
    if (club.id === "vaynera" || club.id === "zhbi") assert.ok(total <= club.computers);
    else assert.equal(total, club.computers, club.area);
    assert.equal(new Set(zones.map(zone => zone.name)).size, zones.length);
    for (const zone of zones) {
      if (club.id === "zhbi" && !zone.cpu) continue;
      const required = ["cpu", "gpu", "ram", "monitor", "keyboard", "mouse", "headset"];
      if (club.id !== "vaynera") required.push("storage", "chair", "internet");
      for (const key of required) assert.ok(zone[key]?.trim(), club.area + " " + zone.name + ": " + key);
      assert.equal(Number(zone.monitor.match(/(\d+)\s*Гц/)[1]), zone.hz);
    }
  }
});

test("updated Center and ZhBI hall lists supersede the old directory", () => {
  const center = clubDetails.vaynera.zones;
  assert.equal(clubs.find(club => club.id === "vaynera").computers, 113);
  assert.deepEqual(center.map(zone => zone.name), [
    "Стандарт", "Киберспорт", "Room 1–3", "Лаундж", "Катка Лаундж", "Буткемп", "Премиум", "Дуо",
  ]);
  assert.equal(center.find(zone => zone.name === "Дуо").seats, 2);
  assert.equal(center.find(zone => zone.name === "Лаундж").hz, 400);
  assert.deepEqual(clubDetails.zhbi.zones.map(zone => zone.name), [
    "Стандарт", "Киберспорт", "Лаундж", "Премиум",
  ]);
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
