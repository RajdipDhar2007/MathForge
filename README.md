<div align="center">

<a href="https://rajdipdhar2007.github.io/MathForge/"><picture><source media="(prefers-reduced-motion: reduce)" srcset="docs/art/hero-still.webp"><img src="docs/art/hero.webp" width="100%" alt="MathForge: ten big calculator keys spell the name and an equals sign. As each one goes down, the display types 7 × 8 + 144 ÷ 6 and answers 80"></picture></a>

### An advanced scientific calculator that shows its working.

<a href="https://rajdipdhar2007.github.io/MathForge/"><img src="docs/art/open.svg" width="330" alt="Open MathForge. Free, no account needed"></a>

![React 19](https://img.shields.io/badge/React_19-3B464C?style=for-the-badge&logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript_6-2E7F78?style=for-the-badge&logo=typescript&logoColor=white)
[![Test and publish](https://img.shields.io/github/actions/workflow/status/RajdipDhar2007/MathForge/pages.yml?style=for-the-badge&label=tests&color=E8501C)](https://github.com/RajdipDhar2007/MathForge/actions/workflows/pages.yml)
![MIT](https://img.shields.io/badge/license-MIT-E09A2B?style=for-the-badge)

</div>

MathForge is a full scientific calculator with graphs, equations, calculus, matrices, statistics, units and a programmer mode beside it. It is for students, engineers and anyone who wants the answer and the reason for it. It works on phones, and offline after the first visit.

<a name="see-it-in-action"></a>
<picture><source media="(prefers-reduced-motion: reduce)" srcset="docs/art/title-see-still.webp"><img src="docs/art/title-see.webp" width="100%" alt="In action: See it in action"></picture>

<a href="https://rajdipdhar2007.github.io/MathForge/"><picture><source media="(prefers-reduced-motion: reduce)" srcset="docs/art/show-still.webp"><img src="docs/art/show.webp" width="100%" alt="A monitor on a desk plays real MathForge screens: calculate, graph, solve, calculus, matrix and statistics. A small calculator beside it presses its own keys"></picture></a>

<table>
<tr>
<td width="50%"><picture><source media="(prefers-reduced-motion: reduce)" srcset="docs/media/calculator-still.webp"><img src="docs/media/calculator.webp" width="100%" alt="Real recording: keys are pressed for 7 × 8 + 144 ÷ 6, then √12 + sin 60, and each answer is added to the tape"></picture><br><sub><b>Calculate.</b> √12 + sin 60° is exactly 5√3/2.</sub></td>
<td width="50%"><picture><source media="(prefers-reduced-motion: reduce)" srcset="docs/media/graph-still.webp"><img src="docs/media/graph.webp" width="100%" alt="Real recording: a slider plays, the sine curve grows and shrinks, and the graph is zoomed and moved"></picture><br><sub><b>Graph.</b> Play a slider, zoom and move.</sub></td>
</tr>
<tr>
<td><img src="docs/media/calculus.webp" width="100%" alt="Screenshot: the area under x cubed minus 3x from 0 to 2, shaded, with its antiderivative"><br><sub><b>Calculus.</b> Drag the two handles to change the area.</sub></td>
<td><img src="docs/media/matrix.webp" width="100%" alt="Screenshot: the inverse of a 3 by 3 matrix in exact fractions, with every row move shown"><br><sub><b>Matrix.</b> Exact fractions, one row move at a time.</sub></td>
</tr>
</table>

<sub>These four are real captures of the running app.</sub>

<a name="eight-tools"></a>
<picture><source media="(prefers-reduced-motion: reduce)" srcset="docs/art/title-tools-still.webp"><img src="docs/art/title-tools.webp" width="100%" alt="Eight tools"></picture>

| Tool | What it does |
|---|---|
| **Calculate** | Scientific keys with SHIFT, memory, degrees or radians, and complex numbers. Sums, products, roots, logs in any base, factorials, choose and arrange, degrees-minutes-seconds, percent, and your own letters. A tape keeps every line with its steps. |
| **Graph** | `y = f(x)`, circles and other equations, `y > x^2 - 4`, polar and parametric curves, and curves in pieces. Marks zeros, tops, bottoms and crossings. Letters become sliders you can play. Includes a table of values. |
| **Solve** | Equations, systems and inequalities, with the answer marked on a graph. |
| **Calculus** | Slope with every rule explained, area with bars you can count, series and limits. |
| **Matrix** | Ten operations, including inverse, determinant, powers, row reduction, eigenvalues and A·X = B. |
| **Statistics** | One list with a histogram and box plot, best-fit lines and curves for pairs, and chances: normal, Student t, binomial, Poisson and more. |
| **Units** | Type once and see every unit in that group at the same time. |
| **Programmer** | Decimal, hex, octal and binary together, bit operations, 8 to 64 bits, signed or not. Press a bit to flip it. |

The Calculate page also has a drawer of functions and physical constants, each one press away.

<details>
<summary><b>Keyboard</b></summary>

| Key | Does |
|---|---|
| type as usual: `2^3` `sqrt(2)` `sin(30)` `5!` `200 + 15%` | enters the sum |
| `Enter` or `=` | work it out |
| `Esc` | clear |
| `↑` `↓` | earlier lines |
| `Alt` + `1` to `8` | change tool |

</details>

<a name="exact-answers"></a>
<picture><source media="(prefers-reduced-motion: reduce)" srcset="docs/art/title-exact-still.webp"><img src="docs/art/title-exact.webp" width="100%" alt="Exact answers"></picture>

- When an answer has a simple exact form, such as √2/2, 5/6 or π/3, you see it next to the decimal. It is shown only if it matches to 14 digits.
- Answers carry about 15 digits and show 12.
- It takes order seriously: `2+3*4` is 14, and `-2^2` is −4, because a power binds before a minus sign.
- `log` is base 10 and `ln` is natural. Graph and Calculus always use radians.
- Every antiderivative is checked by differentiating it again. If MathForge knows no formula, it says so and gives the number.
- Solutions, zeros and crossings are searched for in a range it tells you, so extremely thin wiggles can be missed. Limits are worked out by getting closer and closer, which is strong evidence and not a proof.

<a name="quick-start"></a>
<picture><source media="(prefers-reduced-motion: reduce)" srcset="docs/art/title-start-still.webp"><img src="docs/art/title-start.webp" width="100%" alt="Quick start"></picture>

You need Node 22 or newer.

```bash
git clone https://github.com/RajdipDhar2007/MathForge.git
cd MathForge
npm install
npm run dev       # start it on your computer
npm test          # 151 tests of the maths and how it is written
npm run build     # type check and build into dist/
```

<a name="under-the-hood"></a>
<picture><source media="(prefers-reduced-motion: reduce)" srcset="docs/art/title-inside-still.webp"><img src="docs/art/title-inside.webp" width="100%" alt="Under the hood"></picture>

```
src/math/   calculator, exact forms, steps, graphs, calculus, algebra, statistics, number bases
src/data/   constants and units
src/ui/     the calculator, the eight tools and the graph paper
```

- Formulas are read by mathjs and compiled. The text you type is never run as code.
- Your work stays on your device.
- It has light and dark themes, works with a keyboard, and stays calm when your device asks for reduced motion.
- **Why it changed:** version 2 put the maths in a 3D blacksmith's forge with a lathe and games. Version 3 removes them, and three.js with them. What is left is a faster, clearer calculator that does much more maths.

**Credits:** physical constants from [CODATA 2022, NIST](https://physics.nist.gov/cuu/Constants/). Built with [mathjs](https://mathjs.org), [React](https://react.dev), [KaTeX](https://katex.org) and [zustand](https://github.com/pmndrs/zustand).

<a name="contributing"></a>
<picture><source media="(prefers-reduced-motion: reduce)" srcset="docs/art/title-join-still.webp"><img src="docs/art/title-join.webp" width="100%" alt="Contribute: Contributing"></picture>

Ideas and bug reports are welcome. Fork it, make a branch, run `npm test`, `npm run lint` and `npm run build`, then open a pull request.

<div align="center">

<a href="https://github.com/RajdipDhar2007/MathForge/stargazers"><picture><source media="(prefers-reduced-motion: reduce)" srcset="docs/art/foot-still.webp"><img src="docs/art/foot.webp" width="100%" alt="Press a star: calculator keys spell it out, ending in an orange key with a star"></picture></a>

<sub>The films on this page are 3D scenes built and path traced in Blender for this README. The screens in them play the app's real screenshots. Models and textures from <a href="https://polyhaven.com">Poly Haven</a> (CC0).</sub>

Released under the [MIT License](LICENSE). Made by [Rajdip Dhar](https://github.com/RajdipDhar2007).

</div>
