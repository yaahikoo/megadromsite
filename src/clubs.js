// Coordinates and capacities: the linked club profiles, checked 11 December 2026.
// Colors are editable presentation accents, not verified official branch colors.
export const clubs = [
  {
    id: "vaynera",
    name: "MEGADROM",
    area: "Центр",
    address: "Вайнера, 15А",
    detail: "2 этаж",
    computers: 115,
    phone: "+7 (343) 224-24-24",
    coords: [56.832176, 60.596684],
    color: "#b5ee67",
    source:
      "https://langame.ru/799447912_computerniy_club_megadrom_ekaterinburg",
  },
  {
    id: "parkhouse",
    name: "MEGADROM",
    area: "Парк Хаус",
    address: "Сулимова, 50",
    detail: "ТРЦ «Парк Хаус», 3 этаж",
    computers: 80,
    phone: "+7 (343) 300-55-66",
    coords: [56.863488, 60.630766],
    color: "#b5a0ff",
    source:
      "https://langame.ru/799452444_computerniy_club_megadrom-park-xaus_ekaterinburg",
  },
  {
    id: "uralmash",
    name: "MEGADROM",
    area: "Уралмаш",
    address: "Стахановская, 34",
    detail: "Екатеринбург",
    computers: 71,
    phone: "+7 (343) 226-49-78",
    coords: [56.897266, 60.602289],
    color: "#ffac72",
    source:
      "https://langame.ru/799448563_computerniy_club_megadrom-staxanovskaya_ekaterinburg",
  },
  {
    id: "zhbi",
    name: "MEGADROM",
    area: "ЖБИ",
    address: "Сыромолотова, 27",
    detail: "2 этаж",
    computers: 70,
    phone: "+7 (343) 288-44-22",
    coords: [56.835421, 60.690046],
    color: "#73c7ff",
    source:
      "https://langame.ru/799456307_computerniy_club_megadrom_ekaterinburg",
  },
  {
    id: "marta",
    name: "MEGADROM",
    area: "Автовокзал",
    address: "8 Марта, 194",
    detail: "Екатеринбург",
    computers: 43,
    phone: "+7 (922) 223-81-99",
    coords: [56.801444, 60.611282],
    color: "#f3d16f",
    source:
      "https://langame.ru/799454821_computerniy_club_megadrom_ekaterinburg",
  },
  {
    id: "leet",
    name: "1337",
    area: "Ботаника",
    address: "Родонитовая, 33",
    detail: "Екатеринбург",
    computers: 39,
    phone: "+7 (993) 513-37-33",
    coords: [56.792843, 60.630434],
    color: "#72e1c4",
    source: "https://langame.ru/799453705_computerniy_club_1337_ekaterinburg",
  },
];

export function routeLinks(club) {
  const [lat, lon] = club.coords;
  return {
    yandex: `https://yandex.ru/maps/?mode=routes&rtext=~${lat},${lon}&rtt=auto`,
    dgis: `https://2gis.ru/directions/points/|${lon},${lat}`,
  };
}

export function phoneHref(phone) {
  return `tel:${phone.replace(/[^+\d]/g, "")}`;
}
