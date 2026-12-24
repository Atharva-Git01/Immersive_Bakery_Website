# Immersive Bakery Website

A bakery's front page that feels like walking into the shop: as you scroll, the door opens, you move up to the counter and a menu book opens in front of you. It shows how a bakery, cafe or small shop could welcome visitors online before they read a word.

**Status:** concept page. The scrolling walk-in works; the menu photos and the menu button are placeholders, so it is not ready for a real shop.

![The opening view: a lit bakery storefront at night with an ASR DIVINE sign, a Fresh Pastries chalkboard and the words Scroll down to enter the bakery](docs/screenshot.jpg)

## What it does

- Plays the walk into the bakery as you scroll, forwards or backwards.
- Smooths the movement so the picture eases toward where you scrolled.
- Shows the shop name and a short line at the start, then fades them out.
- Fades in a menu book with four headings (Signature Cakes, Pastries, Donuts, Chocolates) near the end.
- Fades in an "Explore Menu" button at the very end.
- Redraws the picture when the window is resized.

## What is still a placeholder

- The four picture slots in the menu book say "Image Placeholder". There are no dishes or prices.
- The "Explore Menu" button does nothing when clicked.
- There is no address, opening hours, contact or ordering.

## How it works

The walk-in is not played as a video. It is 231 still pictures, and the scroll position decides which one is drawn on screen.

```mermaid
flowchart LR
  A["Visitor scrolls"] --> B["Position becomes a picture number, 1 to 231"]
  B --> C["Displayed number eases toward it"]
  C --> D["Picture is drawn to fill the screen"]
```

It is written in HTML, CSS and plain JavaScript, with Tailwind CSS and Google Fonts loaded from the internet.

## Getting started

You need Git, Python 3, a web browser and an internet connection. There is nothing to install or build.

```bash
git clone https://github.com/Atharva-Git01/Immersive_Bakery_Website.git
cd Immersive_Bakery_Website
python -m http.server
```

Open http://localhost:8000 in the browser. You should see the storefront above. Scroll down to go in.

## Project structure

```text
index.html    page text, menu book and button
script.js     turns scrolling into pictures
styles.css    fonts and canvas sizing
frames 2/     the 231 pictures the page uses
frames/       another set of pictures, not used by the page
scripts/      developer tools unrelated to the website
docs/         screenshot for this file
```

The video file in the top folder is not used by the page either.

## Limits

- The footage is AI-generated, including the person behind the counter. A "Veo" watermark is visible at the bottom right.
- The page starts loading all 231 pictures at once and has no loading indicator.
- There are no automated tests.
