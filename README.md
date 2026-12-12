# Welcome to your Lovable project

TODO: Document your project here

## Event guide

Run `npm run dev` and open `/event-guide` to preview the separate guest guide.
It uses the existing event date, time and venue from `src/lib/event.ts`.

The sample running order is in `src/lib/programme.ts`. Replace its entries with
the approved programme and set `PROGRAMME_IS_PREVIEW` to `false` when final.
Guest questions are in `src/pages/EventGuide.tsx`.

`public/event-guide-qr.png` encodes `https://houseofze.com/event-guide` and can be
downloaded from the guide. Publish the new route before distributing the QR code.
Keep this URL when updating the programme so printed codes continue to work.
