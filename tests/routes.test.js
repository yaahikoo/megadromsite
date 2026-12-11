import { test } from "node:test";
import assert from "node:assert/strict";
import { clubs, routeLinks, phoneHref } from "../src/clubs.js";

test("1337 points to Родонитовая, 33; services receive their required coordinate order", () => {
  const club = clubs.find((c) => c.id === "leet");
  assert.equal(club.address, "Родонитовая, 33");
  const links = routeLinks(club);
  const yandex = new URL(links.yandex);
  assert.equal(yandex.hostname, "yandex.ru");
  assert.equal(yandex.searchParams.get("mode"), "routes");
  assert.equal(yandex.searchParams.get("rtext"), "~56.792843,60.630434");
  assert.equal(yandex.searchParams.get("rtt"), "auto");
  const dgis = new URL(links.dgis);
  assert.equal(dgis.hostname, "2gis.ru");
  assert.equal(
    decodeURIComponent(dgis.pathname),
    "/directions/points/|60.630434,56.792843",
  );
});

test("every club has a distinct destination and a callable Russian phone number", () => {
  assert.equal(clubs.length, 6);
  assert.equal(new Set(clubs.map((c) => c.coords.join(","))).size, 6);
  for (const club of clubs) {
    assert.match(phoneHref(club.phone), /^tel:\+7\d{10}$/);
    assert.ok(
      club.coords[0] > 56.7 && club.coords[0] < 57,
      "Latitude must be in Yekaterinburg",
    );
    assert.ok(
      club.coords[1] > 60.4 && club.coords[1] < 60.9,
      "Longitude must be in Yekaterinburg",
    );
    assert.ok(club.computers > 0);
  }
});
