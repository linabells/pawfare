# Pawfare

Pawfare is a static pet-flight booking demo built with HTML, CSS, and JavaScript. It uses simulated schedules and fares for one traveler and one small dog or cat. Demo bookings stay in the browser.

## Try it locally

Open `index.html` in a browser. Search San Francisco (SFO) to Los Angeles (LAX) with the default settings. United Airlines displays **$238**, Delta **$249**, and Alaska **$226**, including the traveler and pet. You can select any flight and complete a demo booking.

Append `?search=1` to the page URL to open the default results directly.

## Verify fares

Run `node --test` with Node.js 18 or newer. The tests cover United's native fare field, unchanged Delta and Alaska prices, LAX to ORD pricing, and one-way and round-trip fares across every supported route.

In the browser, check that United can be selected and its fare stays the same in the review dialog. Confirm the demo booking and find it in **My trips**. LAX to ORD should show **$294** for United one-way and **$588** round-trip. Selecting **Lowest fare** should put Alaska, United, and Delta in that order on either route.

## Publish with GitHub Pages

Place the contents of this folder at the root of a GitHub repository. Under **Settings → Pages**, choose **Deploy from a branch**, select **main** and **/ (root)**, and save.

## Original Slack prompt for filming (before the fare fix)

> @Codex On Pawfare, search San Francisco (SFO) to Los Angeles (LAX) using the default settings. United Airlines says “Price unavailable,” but Delta and Alaska show fares. Find the cause, fix it, and open a PR with the verification steps. The United fare should be $238 for the default one-way search.

## Hero asset

The original red-and-white corgi was generated with built-in ImageGen. The site uses `assets/corgi.webp`.

> Photorealistic editorial hero asset for a premium pet airline booking site. One cute red-and-white Pembroke Welsh corgi, joyful open-mouth smile, big upright ears, slight head tilt and direct eye contact, with a small cobalt-blue travel bandana around its neck. Chest-up portrait, from both complete ears to the lower chest, centered with room around the silhouette. Soft polished daylight, very detailed plush fur and natural eyes, playful and friendly, real dog photography. Isolated cleanly on genuine transparent background. No text, logos, scenery, luggage, accessories other than the bandana, or graphics.
