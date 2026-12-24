# DIU — Green Energy Research Centre (React + Three.js)

Redesign of the client's demo home page. Vite · React 18 · Tailwind CSS · three.js (@react-three/fiber + drei).

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build -> dist/
```

## Where to change things
| What | File |
|---|---|
| All text, names, stats, nav, news, footer | `src/data/content.js` |
| **Colours** (whole site AND all 3D scenes) | top of `src/index.css` (`--c-*`, as "R G B") |
| Hero landscape (turbines, solar field, sun) | `src/three/HeroScene.jsx` |
| Sunlight → panel → home → EV animation | `src/three/FlowScene.jsx` |
| Research-area 3D icons | `src/three/Icons.jsx` |
| Partner network globe | `src/three/Globe.jsx` |

## Notes
* Gallery photos go in `public/gallery/` (`gallary-1` ... `gallary-13`); people photos in `public/people/`.
* The contact form opens the visitor's mail app (no backend).
* The four numbers in `STATS` are **demo values** — replace with real figures.
* 3D uses only 3 WebGL contexts (hero, energy flow, and one shared canvas for all icons + globe).
  Off-screen scenes pause automatically; phones get lighter settings.
