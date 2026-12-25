// Persistent, deployment-ready custom image overrides for RENTORA.
// Images uploaded inside the in-app Image Manager are stored locally in the browser
// (localStorage / IndexedDB) and do not automatically sync to GitHub or Render.
//
// To deploy your exact AI Studio preview images to Render for all visitors:
// 1. Open Image Manager in your AI Studio preview and click "Export JSON".
// 2. Paste the exported JSON object below (or save the image files into /public/assets/
//    and reference them by path like "/assets/my-image.jpg").
// 3. Push to GitHub and redeploy Render.
export const DEPLOYED_IMAGE_OVERRIDES: Record<string, string> = {};
