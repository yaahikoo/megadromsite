
// Adapted from ekaterinburg-map.html. Club data is stored as latitude, longitude.
const cityBounds = [[60.20, 56.59], [61.03, 57.04]];
const styleUrl = "https://tiles.openfreemap.org/styles/dark";
const coords = ({ coords: [lat, lng] }) => [lng, lat];

export function cityStyle(previous, style) {
  const colors = { water: "#1c3246", building: "#222936", park: "#1b2b29" };
  for (const layer of style.layers) {
    const source = layer["source-layer"] ?? "";
    const key = (layer.id + " " + source).toLowerCase();
    if (layer.type === "symbol") {
      layer.layout ??= {};
      if (/(^|[ _-])(poi|shop|aerodrome|aeroway|mountain_peak)([ _-]|$)/.test(key) && !key.includes("housenumber")) {
        layer.layout.visibility = "none";
      } else if (layer.layout["text-field"] && /^(place|transportation_name|water_name|waterway)$/.test(source)) {
        layer.layout["text-field"] = ["coalesce", ["get", "name:ru"], ["get", "name"], ["get", "name:latin"]];
      }
    }
    const color = layer.type === "background" ? "#121620"
      : layer.type === "fill" ? colors[source]
      : layer.type === "line" && source === "waterway" ? "#294961" : null;
    if (color) layer.paint = { ...layer.paint, [layer.type + "-color"]: color };
  }
  return style;
}

export async function mountCityMap(clubs, elements, closeCard, layout) {
  const host = document.querySelector("#map");
  const error = document.querySelector("#map-error");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const duration = () => reduced.matches ? 0 : 780;
  document.querySelector("#retry-map").onclick = () => location.reload();
  let map;
  try {
    const { Map: CityMap, Marker, ScaleControl, AttributionControl, LngLatBounds } = (await import("maplibre-gl")).default;
    map = new CityMap({
      container: host, center: [60.6057, 56.8389], zoom: 11.6, minZoom: 9, maxZoom: 19,
      maxBounds: cityBounds, renderWorldCopies: false, dragRotate: false,
      pitchWithRotate: false, touchPitch: false, maxPitch: 0, attributionControl: false,
    });
    map.touchZoomRotate.disableRotation();
    map.keyboard.disableRotation();
    map.addControl(new ScaleControl({ maxWidth: 100, unit: "metric" }), "bottom-left");
    map.addControl(new AttributionControl({ compact: true }), "bottom-right");
    const bounds = new LngLatBounds();
    for (const club of clubs) {
      bounds.extend(coords(club));
      new Marker({ element: elements.get(club.id), subpixelPositioning: true })
        .setLngLat(coords(club)).addTo(map);
    }
    function fitAll(animate = true) {
      const narrow = host.clientWidth <= 760;
      const padding = { top: 58, bottom: 92, left: narrow ? 54 : 86, right: narrow ? 54 : 86 };
      const camera = map.cameraForBounds(bounds, { padding, maxZoom: 12.4 });
      if (!camera) return;
      map.setMinZoom(Math.max(9, camera.zoom - 0.22));
      map.easeTo({ ...camera, duration: animate ? duration() : 0 });
    }
    const plus = document.querySelector("#zoom-in");
    const minus = document.querySelector("#zoom-out");
    const updateZoom = () => {
      plus.disabled = map.getZoom() >= map.getMaxZoom() - 0.001;
      minus.disabled = map.getZoom() <= map.getMinZoom() + 0.001;
    };
    plus.onclick = () => map.zoomIn({ duration: duration() * 0.7 });
    minus.onclick = () => map.zoomOut({ duration: duration() * 0.7 });
    document.querySelector("#reset-map").onclick = () => { closeCard(); fitAll(); };
    map.on("move", layout);
    map.on("zoom", updateZoom);
    map.on("resize", () => { fitAll(false); layout(); });
    map.on("click", event => {
      if (!event.originalEvent.target.closest(".club-marker")) closeCard();
    });
    map.on("dragstart", closeCard);
    let ready = false;
    map.on("error", () => { if (!ready) error.hidden = false; });
    map.on("load", () => { ready = true; error.hidden = true; });
    map.setStyle(styleUrl, { transformStyle: cityStyle });
    fitAll(false);
    updateZoom();
  } catch (reason) {
    map?.remove();
    console.error("MapLibre initialization failed", reason);
    for (const element of elements.values()) {
      element.classList.remove("maplibregl-marker");
      element.style.removeProperty("transform");
    }
    host.replaceChildren(...elements.values());
    host.classList.add("map-fallback");
    document.querySelector(".map-controls").hidden = true;
    error.hidden = false;
  }
}
