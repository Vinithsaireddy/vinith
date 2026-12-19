# Third-party notices

## Magic UI — MIT

`src/components/skills/OrbitingCircles.tsx` and `src/components/contact/FloatingDock.tsx` adapt the rotation/counter-rotation and pointer-distance spring patterns from Magic UI:

- https://magicui.design/docs/components/orbiting-circles
- https://magicui.design/docs/components/dock
- https://github.com/magicuidesign/magicui/tree/main/apps/www/registry/magicui

MIT License

Copyright (c) Magic UI

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

## Starfield

The Canvas implementation is original code informed by Aceternity's public component documentation. No paid components or copied Aceternity source are included. The separate supplied star URLs were unavailable; the combined documentation was inspected instead.

- https://ui.aceternity.com/components/shooting-stars-and-stars-background
- https://ui.aceternity.com/components/floating-dock

## Stroke Draw Type — BJORK UI (MIT)

`src/components/ui/StrokeDrawType.tsx` and `src/components/ui/stroke-draw-helpers.ts` adapt the Stroke Draw Type component from BJORK UI (adapted for Vite, `motion/react`, explicit `tone` prop, and ignoring touch hover events so mobile scrolling never drains the heading):

- https://21st.dev/@isaiahbjork/components/stroke-draw-type
- https://ui.isaiahbjork.com/stroke-draw-type.json

## Liquid Glass Tab Bar — floodesign (MIT)

`src/components/navigation/LiquidGlassTabBar.tsx` and `LiquidGlassTabBar.css` reproduce the optical capsule, counter-translated stationary pill refraction, curved notch cut-ins, masked blue chromatic corner fringe, hairline rim, elevated active icon + inline label, and damped spring constants (`zeta = 0.53`, `omega = 11.1 rad/s`) from `@floodesign/liquid-glass-tab-bar` (extended from 3 to 6 responsive tabs for portfolio navigation):

- https://21st.dev/@floodesign/components/liquid-glass-tab-bar
- https://cdn.21st.dev/floodesign/liquid-glass-tab-bar/default/bundle.1795465591093-560c825f-cdb0-47ee-80c0-37b1d323b765.html

## Icons and fonts

Simple Icons are distributed under CC0; names and logos remain the property of their respective brands. Missing technology marks use text abbreviations rather than invented logos. Lucide icons use their package's ISC license.

Geist and JetBrains Mono are bundled locally from Fontsource under SIL Open Font License 1.1. Their license texts accompany this source in `public/licenses/` and the production build. Other dependency licenses remain in their installed packages.

Project screenshots and the résumé come from Vinith's existing public portfolio at https://github.com/Vinithsaireddy/Portfolio and are not stock imagery.
