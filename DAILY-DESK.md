# Nexus AI · Daily Desk

A personal workspace alongside the original Nexus work hub. Existing routes, auth and data are untouched. When running the frontend, open /desk/index.html or select Daily Desk in the workspace header.

- Today: week strip, dated priorities, and completion counts.
- Tasks: add, edit and complete tasks with dates and priorities.
- Goals: target dates and editable progress.
- Studio: design briefs, review dates, and project stages.
- Ask Nexus: use the desktop Chrome Prompt API when the device supports it; use Copy for ChatGPT otherwise. Context is opt-in and previewed, no provider key is needed, and the model cannot edit records.

Daily Desk stores records in localStorage, scoped to a browser profile and origin. No automatic calendar, existing Nexus data, or cross-device sync is configured. Avoid adding sensitive records to a shared browser profile. The self-contained app can also be previewed by serving frontend/public/desk as a static directory, without changing or starting the legacy app.

## Planner and visuals

The monthly calendar marks dates with tasks. Give a task a start time and duration to schedule it on the daily timeline. The focus timer and theme preference are saved separately in this browser; the original workspace data key is unchanged. Weekly bars count actual completed tasks by their planned day.

The focus card uses an original Three.js instrument and Motion transitions. Browsers without WebGL use a CSS 3D version. Reduced-motion preferences disable the tilt and entrance animation.

To rebuild the bundle in a throwaway working directory, install `three@0.183.2`, `motion@12.38.0` and `esbuild@0.27.3` there, copy `frontend/desk-scene.source.mjs` into that directory, and run `npx esbuild desk-scene.source.mjs --bundle --minify --format=esm --legal-comments=eof --outfile=motion-scene.js`. Copy the output to `frontend/public/desk/motion-scene.js`.

Design references: Scrolltide, Bklit UI and Motion; original implementation. Unslop design method by [Damir Sokolovsky](https://unslop.heydamir.com/), CC BY 4.0.
