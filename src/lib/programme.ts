/** Replace this sample running order when the final programme is supplied. */
export const PROGRAMME_IS_PREVIEW = true;

export const PROGRAMME = [
  { time: "4:00 PM", title: "Arrive & settle in", description: "A little time to find your way, meet fellow guests and take in the space.", category: "Welcome" },
  { time: "4:30 PM", title: "A word from Zë", description: "An introduction to Living Mannequin and the creative vision behind the evening.", category: "Opening" },
  { time: "4:45 PM", title: "The living gallery", description: "Explore the collection up close as fashion becomes a living art installation.", category: "Exhibition" },
  { time: "5:30 PM", title: "Sound, poetry & presence", description: "A moment for live music, spoken word and creative expression.", category: "Performance" },
  { time: "6:15 PM", title: "Conversations in between", description: "Reconnect, discover the installations and meet the people behind the work.", category: "Interlude" },
  { time: "7:00 PM", title: "The runway", description: "The collection in motion. A closing showcase of the Zë creative world.", category: "Showcase" },
  { time: "7:45 PM", title: "One last moment", description: "Closing words, photographs and a final chance to connect before the evening ends at 8 PM.", category: "Closing" },
] as const;
