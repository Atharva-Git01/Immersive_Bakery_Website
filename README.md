# Immersive Bakery Website

A bakery's front page that feels like walking into the shop: as you scroll, the door opens, you move up to the counter and a menu book opens in front of you. It shows how a bakery, cafe or small shop could welcome visitors online before they read a word.

**[Open the page](https://atharva-git01.github.io/Immersive_Bakery_Website/)** and scroll down. It loads about 8 MB of pictures.

**Status:** concept page. The scrolling walk-in works on phones and computers; the menu is a sample and the menu button is a placeholder, so it is not ready for a real shop.

[![The opening view: a lit bakery storefront at night with an ASR DIVINE sign, a Fresh Pastries chalkboard and the words Scroll down to enter the bakery](docs/screenshot.jpg)](https://atharva-git01.github.io/Immersive_Bakery_Website/)

## What it does

- Plays the walk into the bakery as you scroll, forwards or backwards.
- Smooths the movement so the picture eases toward where you scrolled.
- Shows the shop name and a short line at the start, then fades them out.
- Fades in a sample menu near the end, and places it on the open book at every screen size.
- Fades in an "Explore Menu" button at the very end.
- Redraws the picture and moves the menu with it when the window is resized.
- Loads the pictures from coarse to fine, so the walk works early on a slow connection.
- Asks search engines not to list it, because it is a concept with a sample menu.

## What is still a placeholder

- The ten dishes and their prices are samples, not a real shop's menu.
- The "Explore Menu" button does nothing when clicked.
- There is no address, opening hours, contact or ordering.

## How it works

The walk-in is not played as a video. It is 231 still pictures, and the scroll position decides which one is drawn on screen.

1. The visitor scrolls.
2. The scroll position becomes a picture number, 1 to 231.
3. The displayed number eases toward it.
4. That picture is drawn to fill the screen.
5. At the last picture, the script works out where the book's two pages are on your screen and puts the menu there.

It is written in HTML, CSS and plain JavaScript, with Tailwind CSS and Google Fonts loaded from the internet.

## Run it on your computer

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
script.js     turns scrolling into pictures and places the menu on the book
styles.css    fonts, canvas sizing and the menu pages
frames 2/     the 231 pictures the page uses
docs/         screenshot for this file
```

## Limits

- The footage is AI-generated, including the person behind the counter. A "Veo" watermark is visible at the bottom right.
- There is no loading indicator. On a slow connection the walk is choppy until all 231 pictures have arrived.
- There are no automated tests.
