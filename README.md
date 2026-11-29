# ANDHIKA.EXE

Personal portfolio built with Vite, vanilla JavaScript, Three.js, and GSAP.

## Run locally

```sh
npm install
npm run dev
```

Create a production build with `npm run build`. Vite outputs the static site to `dist/`.

## Performance and assets

- Portfolio photos and project images are served as compressed JPEGs.
- Desktop loads all four interactive car models, with at most two models loading at once. Mobile loads only the RX-7 model and uses a lower renderer resolution.
- The hero car scene uses four GLB files in `public/assets/models/` over a garage photo from [Pexels](https://www.pexels.com/photo/a-dark-parking-lot-12139561/) by Jetkerim, used under the [Pexels License](https://www.pexels.com/license/). Click a car to focus it; drag the car to rotate, drag the backdrop to orbit, and use the zoom buttons, mouse wheel, or mobile pinch gesture to inspect it. Press Escape or click the empty background to reset the view.
- The unused `assets/character.glb` is intentionally excluded from Git and the production build.

Project statuses are marked complete. Technology stacks and measured outcomes are left unclaimed until confirmed.
