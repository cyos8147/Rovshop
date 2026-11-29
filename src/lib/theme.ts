export type Theme = "light" | "dark";
export const THEME_KEY = "oscar-theme";

// Runs in <head> before the page paints, so a saved dark theme never flashes light.
export const THEME_SCRIPT = `try{var t=localStorage.getItem("${THEME_KEY}");if(t==="dark"||t==="light")document.documentElement.dataset.theme=t}catch(e){}`;
