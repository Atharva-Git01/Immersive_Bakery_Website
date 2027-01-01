const html = document.documentElement;
const canvas = document.getElementById("hero-lightpass");
const context = canvas.getContext("2d");

const frameCount = 231;

// Utility to build the correct path string for our frames
const currentFrame = index => (
  `frames 2/ezgif-frame-${index.toString().padStart(3, '0')}.jpg`
);

// Memory array to tightly hold our loaded Image objects
const images = [];
let loadedImagesCount = 0;

// Setup canvas size. The size on screen is used, because on phones the address bar makes the window shorter.
function sizeCanvas() {
    canvas.width = canvas.clientWidth;
    canvas.height = canvas.clientHeight;
}
sizeCanvas();

// Advanced aspect-ratio preserving draw function to fill exactly the 100vh/100vw screen
function drawImageProp(ctx, img, x, y, w, h, offsetX, offsetY) {
    if (arguments.length === 2) {
        x = y = 0;
        w = ctx.canvas.width;
        h = ctx.canvas.height;
    }

    offsetX = typeof offsetX === "number" ? offsetX : 0.5;
    offsetY = typeof offsetY === "number" ? offsetY : 0.5;

    if (offsetX < 0) offsetX = 0;
    if (offsetY < 0) offsetY = 0;
    if (offsetX > 1) offsetX = 1;
    if (offsetY > 1) offsetY = 1;

    let iw = img.width,
        ih = img.height,
        r = Math.min(w / iw, h / ih),
        nw = iw * r,
        nh = ih * r,
        cx, cy, cw, ch, ar = 1;

    if (nw < w) ar = w / nw;                             
    if (Math.abs(ar - 1) < 1e-14 && nh < h) ar = h / nh;
    nw *= ar;
    nh *= ar;

    cw = iw / (nw / w);
    ch = ih / (nh / h);

    cx = (iw - cw) * offsetX;
    cy = (ih - ch) * offsetY;

    if (cx < 0) cx = 0;
    if (cy < 0) cy = 0;
    if (cw > iw) cw = iw;
    if (ch > ih) ch = ih;

    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(img, cx, cy, cw, ch,  x, y, w, h);
}

// The pictures arrive from coarse to fine: the door, the open book, then every 16th, every 4th and the rest.
// So the whole walk works early on a slow connection, and gets smoother while the rest arrives.
function loadPicture(i) {
    return new Promise(done => {
        const img = new Image();
        img.onload = () => {
            images[i] = img;
            loadedImagesCount++;
            done();
        };
        img.onerror = done; // a picture that fails is skipped
        img.src = currentFrame(i);
    });
}

async function loadPictures() {
    const asked = new Set();
    for (const step of [frameCount, frameCount - 1, 16, 4, 1]) {
        const batch = [];
        for (let i = 1; i <= frameCount; i += step) {
            if (!asked.has(i)) {
                asked.add(i);
                batch.push(loadPicture(i));
            }
        }
        await Promise.all(batch);
    }
}
loadPictures();

// Draws the wanted picture, or the closest earlier one while the wanted one is still on its way
function drawPicture(index) {
    while (index > 1 && !images[index]) index--;
    if (images[index]) drawImageProp(context, images[index], 0, 0, canvas.width, canvas.height);
}

let targetFrameIndex = 1;
let currentRenderedFrame = 1;

const introText = document.getElementById('intro-text');
const doorPanelText = document.getElementById('door-panel-text');
const ctaContainer = document.getElementById('cta-container');
const menuBookContainer = document.getElementById('menu-book-container');

// The open book in the last picture, measured in that picture's own pixels
const PICTURE = { width: 1280, height: 720 };
const BOOK = { left: [252, 606], right: [668, 1036], top: 158, bottom: 622 };
const menuPages = {
    left: document.getElementById('menu-page-left'),
    right: document.getElementById('menu-page-right')
};

// Puts the menu on the book pages at every screen size, and keeps it inside the part of the page you can see
function placeMenuOnBook() {
    const width = canvas.clientWidth, height = canvas.clientHeight;
    const scale = Math.max(width / PICTURE.width, height / PICTURE.height); // same fit as drawImageProp
    const shiftX = (width - PICTURE.width * scale) / 2;
    const shiftY = (height - PICTURE.height * scale) / 2;
    const visibleWidth = html.clientWidth; // without the scroll bar
    const edge = Math.max(10, visibleWidth * 0.03);
    const top = Math.max(BOOK.top * scale + shiftY, 10);
    const bottom = Math.min(BOOK.bottom * scale + shiftY, ctaContainer.offsetTop - 10);

    for (const side of ['left', 'right']) {
        const page = menuPages[side];
        const from = Math.max(BOOK[side][0] * scale + shiftX, edge);
        const to = Math.min(BOOK[side][1] * scale + shiftX, visibleWidth - edge);
        page.style.left = `${from}px`;
        page.style.top = `${top}px`;
        page.style.width = `${to - from}px`;
        page.style.height = `${bottom - top}px`;
        page.style.setProperty('--page', `${to - from}px`);
    }

    // One text size for both pages: as large as the book allows, smaller only if a page would overflow
    const pages = Object.values(menuPages);
    const visible = Math.min(...pages.map(page => page.clientWidth));
    let size = Math.min(28, Math.max(15, visible * 0.05));
    const fits = () => pages.every(page => page.scrollHeight <= page.clientHeight && page.scrollWidth <= page.clientWidth);
    do {
        pages.forEach(page => { page.style.fontSize = `${size}px`; });
        size -= 0.5;
    } while (!fits() && size >= 9);
}
placeMenuOnBook();
document.fonts.ready.then(placeMenuOnBook);

window.addEventListener('scroll', () => {
    const scrollTop = html.scrollTop;
    // Maximum scroll possible on the window
    const maxScrollTop = html.scrollHeight - window.innerHeight;
    
    // Safety check just in case
    if (maxScrollTop <= 0) return;
    
    const scrollFraction = Math.max(0, Math.min(1, scrollTop / maxScrollTop));
    
    let frameIndex = Math.floor(scrollFraction * frameCount) + 1;
    if (frameIndex > frameCount) frameIndex = frameCount;
    if (frameIndex < 1) frameIndex = 1;
    
    targetFrameIndex = frameIndex;

    // Handle Title Fade Out (starts fading essentially immediately)
    if (scrollFraction > 0.03) {
        introText.classList.remove('opacity-100', 'translate-y-0');
        introText.classList.add('opacity-0', '-translate-y-12');
        if (doorPanelText) {
            doorPanelText.classList.remove('opacity-90', 'translate-y-0');
            doorPanelText.classList.add('opacity-0', 'translate-y-4');
        }
    } else {
        introText.classList.add('opacity-100', 'translate-y-0');
        introText.classList.remove('opacity-0', '-translate-y-12');
        if (doorPanelText) {
            doorPanelText.classList.add('opacity-90', 'translate-y-0');
            doorPanelText.classList.remove('opacity-0', 'translate-y-4');
        }
    }

    // Handle Menu Text Appears On Book Frame
    if (scrollFraction >= 0.98) {
        if (menuBookContainer) {
            menuBookContainer.classList.remove('opacity-0', 'translate-y-8', 'pointer-events-none');
            menuBookContainer.classList.add('opacity-100', 'translate-y-0', 'pointer-events-auto');
        }
    } else {
        if (menuBookContainer) {
            menuBookContainer.classList.add('opacity-0', 'translate-y-8', 'pointer-events-none');
            menuBookContainer.classList.remove('opacity-100', 'translate-y-0', 'pointer-events-auto');
        }
    }

    // Handle Explore Menu CTA
    if (scrollFraction >= 0.99) {
        ctaContainer.classList.remove('opacity-0', 'translate-y-8', 'pointer-events-none');
        ctaContainer.classList.add('opacity-100', 'translate-y-0', 'pointer-events-auto');
    } else {
        ctaContainer.classList.add('opacity-0', 'translate-y-8', 'pointer-events-none');
        ctaContainer.classList.remove('opacity-100', 'translate-y-0', 'pointer-events-auto');
    }
});

// Primary render loop providing the buttery smoothing layer
function render() {
    // Linear Interpolation (Lerp). The arbitrary magic value 0.15 dictates scroll-lag weight.
    const smoothingFactor = 0.15;
    currentRenderedFrame += (targetFrameIndex - currentRenderedFrame) * smoothingFactor;
    
    let frameToRender = Math.round(currentRenderedFrame);
    if (frameToRender < 1) frameToRender = 1;
    if (frameToRender > frameCount) frameToRender = frameCount;

    drawPicture(frameToRender);
    
    // Request next frame execution to stay synced with user monitor refresh rate
    requestAnimationFrame(render);
}

window.addEventListener('resize', () => {
    sizeCanvas();
    placeMenuOnBook();
    drawPicture(Math.round(currentRenderedFrame));
});

// Kick off
requestAnimationFrame(render);
