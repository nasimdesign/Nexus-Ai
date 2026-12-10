# Nexus AI · Daily Desk

A personal workspace alongside the original Nexus work hub. Existing routes, auth and data are untouched. When running the frontend, open /desk/index.html or select Daily Desk in the workspace header.

- Today: week strip, dated priorities, and completion counts.
- Tasks: add, edit and complete tasks with dates and priorities.
- Goals: target dates and editable progress.
- Studio: design briefs, review dates, and project stages.
- Ask Nexus: use the desktop Chrome Prompt API when the device supports it; use Copy for ChatGPT otherwise. Context is opt-in and previewed, no provider key is needed, and the model cannot edit records.

Daily Desk stores records in localStorage, scoped to a browser profile and origin. No automatic calendar, existing Nexus data, or cross-device sync is configured. Avoid adding sensitive records to a shared browser profile. The self-contained app can also be previewed by serving frontend/public/desk as a static directory, without changing or starting the legacy app.
