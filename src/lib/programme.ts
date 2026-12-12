/** Updated running order supplied by the event organiser on 12 December 2026. */
export const PROGRAMME_IS_PREVIEW = false;

export const PROGRAMME = [
  { start: "4:00 PM", end: "5:30 PM", title: "Red carpet and registration" },
  { start: "5:30 PM", end: "6:00 PM", title: "Welcome sequence" },
  { start: "6:00 PM", end: "6:05 PM", title: "Spoken words" },
  { start: "6:05 PM", end: "6:20 PM", title: "Living Mannequins stream 1" },
  { start: "6:20 PM", end: "6:30 PM", title: "Performance arts" },
  { start: "6:30 PM", end: "6:50 PM", title: "Living Mannequins stream 2" },
  { start: "6:50 PM", end: "7:00 PM", title: "Intermission" },
  { start: "7:00 PM", end: "7:10 PM", title: "Exhibit announcement" },
  { start: "7:10 PM", end: "7:20 PM", title: "Guest exhibit" },
  { start: "7:20 PM", end: "7:30 PM", title: "Founders speech" },
  { start: "7:30 PM", end: "8:00 PM", title: "Social half hour / end of show" },
] as const;
