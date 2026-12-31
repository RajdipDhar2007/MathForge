<div align="center">

<a href="https://rajdipdhar2007.github.io/MathForge/"><picture><source media="(prefers-reduced-motion: reduce)" srcset="docs/art/hero-still.webp"><img src="docs/art/hero.webp" width="100%" alt="MathForge: the name as red-hot iron on a forge wall. A hammer strikes a glowing bar on the anvil and sparks fly"></picture></a>

### Maths you can hold: a calculator, a graph plate, a calculus bench and a lathe, in a working forge.

<a href="https://rajdipdhar2007.github.io/MathForge/"><picture><source media="(prefers-reduced-motion: reduce)" srcset="docs/art/button-still.webp"><img src="docs/art/button.webp" width="541" alt="Open MathForge. Free, opens in your browser"></picture></a>

No account, works offline after the first visit

![React 19](https://img.shields.io/badge/React_19-7A2E12?style=for-the-badge&logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript_6-A8431A?style=for-the-badge&logo=typescript&logoColor=white)
![three.js](https://img.shields.io/badge/three.js-2B2622?style=for-the-badge&logo=threedotjs&logoColor=white)
[![Test and publish](https://img.shields.io/github/actions/workflow/status/RajdipDhar2007/MathForge/pages.yml?style=for-the-badge&label=tests&color=D9601A)](https://github.com/RajdipDhar2007/MathForge/actions/workflows/pages.yml)
![MIT](https://img.shields.io/badge/license-MIT-E89A2C?style=for-the-badge)

</div>

<a name="see-it-in-action"></a>
<picture><source media="(prefers-reduced-motion: reduce)" srcset="docs/art/title-see-still.webp"><img src="docs/art/title-see.webp" width="100%" alt="See it work: See it in action"></picture>

<a href="https://rajdipdhar2007.github.io/MathForge/"><picture><source media="(prefers-reduced-motion: reduce)" srcset="docs/art/show-still.webp"><img src="docs/art/show.webp" width="100%" alt="A laptop on the forge bench plays real MathForge screens, the calculator, the graph plate, the lathe and a lesson, between glowing iron pi, sigma, root and infinity signs"></picture></a>

<table>
<tr>
<td width="50%"><picture><source media="(prefers-reduced-motion: reduce)" srcset="docs/media/calculator-still.webp"><img src="docs/media/calculator.webp" width="100%" alt="Real recording: the keys of the 3D brass calculator go down as 7 times 8 plus 144 divided by 6 is typed"></picture><br><sub><b>Calculate.</b> Every key moves and clicks.</sub></td>
<td width="50%"><picture><source media="(prefers-reduced-motion: reduce)" srcset="docs/media/graph-still.webp"><img src="docs/media/graph.webp" width="100%" alt="Real recording: a slider changes a sine curve made of glowing wire on a steel plate"></picture><br><sub><b>Graph.</b> Curves are glowing wire on a steel plate.</sub></td>
</tr>
<tr>
<td><picture><source media="(prefers-reduced-motion: reduce)" srcset="docs/media/lathe-still.webp"><img src="docs/media/lathe.webp" width="100%" alt="Real recording: the lathe cuts a goblet from the formula of its outline, with sparks flying"></picture><br><sub><b>Lathe.</b> A formula becomes a solid piece of metal.</sub></td>
<td><img src="docs/media/calculus.webp" width="100%" alt="Screenshot: the calculus bench shows a curve, its tangent bar, its derivative and each rule used"><br><sub><b>Calculus.</b> A steel bar shows the slope, with every rule explained.</sub></td>
</tr>
</table>

<sub>These four are real captures of the running app.</sub>

<a name="four-machines"></a>
<picture><source media="(prefers-reduced-motion: reduce)" srcset="docs/art/title-modes-still.webp"><img src="docs/art/title-modes.webp" width="100%" alt="Four machines"></picture>

MathForge is a maths workshop inside a blacksmith's forge. It is for students, and for anyone who wants an answer and a reason for it.

| Machine | What it does |
|---|---|
| **Calculator** | Scientific keys, memory, degrees or radians, and the working shown step by step. Includes physical constants and unit conversion. It takes order seriously: `2+3*4` is 14. |
| **Graph plate** | Draws `y = f(x)`, `x^2+y^2 = 25`, `y < x+1`, `r = 2cos(3t)` and `(cos(t), sin(2t))`. Marks zeros, tops, bottoms and crossings. Any other letter becomes a dial. A pattern book holds 23 curves to start from. |
| **Calculus bench** | Slope with a step-by-step derivative of any order, area with bars you can count, Taylor series, limits, and solving equations. |
| **Lathe** | Spins a formula into a solid. Gives volume, surface and weight in iron, copper, brass, silver, gold or titanium, cuts it in half, and saves an STL for a 3D printer. |

<a name="learn-and-play"></a>
<picture><source media="(prefers-reduced-motion: reduce)" srcset="docs/art/title-play-still.webp"><img src="docs/art/title-play.webp" width="100%" alt="Learn and play"></picture>

- **10 short lessons**, each done with your hands on a machine: what comes first, degrees and radians, moving a curve, waves, slope, the four rules, area, the big surprise that links them, spinning solids, and building sin from powers.
- **Hammer time:** mental maths. Every right answer is a blow on hot metal, and you forge seven pieces. You can turn the clock off.
- **Order book:** 16 orders. Bend a glowing wire into the groove a customer sent.
- **Pour by eye:** say how much metal fits under a curve before you pour it.
- **Weigh-in:** turn a part that weighs exactly what was asked.
- **Progress:** a shelf of forged pieces, 14 medals, 8 ranks, new finishes for the calculator, and three small ideas a day. Skipping a day costs nothing.

<details>
<summary><b>Keyboard</b></summary>

| Key | Does |
|---|---|
| `0`-`9` `+` `-` `*` `/` | calculator keys |
| `Enter` `Backspace` `Esc` | work it out, delete, clear |
| `Alt` + `1` to `6` | change bench |
| arrows, `+` `-` `Home` | move, zoom and reset the view |

</details>

<a name="quick-start"></a>
<picture><source media="(prefers-reduced-motion: reduce)" srcset="docs/art/title-start-still.webp"><img src="docs/art/title-start.webp" width="100%" alt="Quick start"></picture>

You need Node 22 or newer.

```bash
git clone https://github.com/RajdipDhar2007/MathForge.git
cd MathForge
npm install
npm run dev       # start it on your computer
npm test          # 109 tests of the maths
npm run build     # type check and build into dist/
```

<a name="inside-the-forge"></a>
<picture><source media="(prefers-reduced-motion: reduce)" srcset="docs/art/title-inside-still.webp"><img src="docs/art/title-inside.webp" width="100%" alt="Inside the forge"></picture>

```
src/math/   calculator, graph tracing, derivatives with steps, integrals, limits, solving
src/gl/     the forge, calculator, plate, lathe, anvil, metals, and automatic quality
src/data/   lessons, orders, curve patterns, constants
src/game/   questions, progress and sound
src/ui/     the panels
```

- Formulas are read by mathjs and compiled. The text you type is never run as code.
- Every antiderivative is checked by differentiating it again. If MathForge knows no formula, it says so and gives the number.
- The picture lowers its own quality if a device struggles. Without WebGL 2 it falls back to flat drawings.
- It works on phones and with a keyboard, and stays calm when your device asks for reduced motion.
- **Why it changed:** version 1 used React 18 and Tailwind with a flat canvas. This version uses React 19, plain CSS and three.js, because real metal, light and moving machines need real 3D.

**How exact is it?** The calculator keeps about 15 digits and shows 12. Zeros and crossings are searched for in the window you see, so extremely thin wiggles can be missed. Limits are worked out by getting closer and closer, which is strong evidence and not a proof.

**Credits:** foundry hall, metal, brick, wood, hammer and vice from [Poly Haven](https://polyhaven.com) (CC0). Physical constants from [CODATA 2022, NIST](https://physics.nist.gov/cuu/Constants/). Metal densities from the CRC Handbook. Built with [three.js](https://threejs.org), [mathjs](https://mathjs.org), [React](https://react.dev), [KaTeX](https://katex.org) and [zustand](https://github.com/pmndrs/zustand).

<a name="contributing"></a>
<picture><source media="(prefers-reduced-motion: reduce)" srcset="docs/art/title-join-still.webp"><img src="docs/art/title-join.webp" width="100%" alt="Lend a hand: Contributing"></picture>

Ideas, bug reports and new orders for the order book are welcome. Fork it, make a branch, run `npm test`, `npm run lint` and `npm run build`, then open a pull request.

<div align="center">

<a href="https://github.com/RajdipDhar2007/MathForge/stargazers"><picture><source media="(prefers-reduced-motion: reduce)" srcset="docs/art/foot-still.webp"><img src="docs/art/foot.webp" width="100%" alt="Strike a star: white-hot iron letters and a star lying in burning coals"></picture></a>

<sub>The films on this page are 3D scenes built and path traced in Blender for this README. The screens in them play the app's real screenshots. Models and textures from <a href="https://polyhaven.com">Poly Haven</a> (CC0).</sub>

Released under the [MIT License](LICENSE). Made by [Rajdip Dhar](https://github.com/RajdipDhar2007).

</div>
