// Animations : on suit le réglage du système, sauf si la personne a choisi elle-même sur le site.
// Le script s'exécute avant l'affichage et pose data-motion="on" ou "off" sur <html>. Sans JavaScript, tout reste fixe et visible.
export const MOTION_KEY = "pm-motion";
export const MOTION_SCRIPT = `(function(){var c=null;try{c=localStorage.getItem("${MOTION_KEY}")}catch(e){}var r=matchMedia("(prefers-reduced-motion: reduce)").matches;document.documentElement.dataset.motion=c||(r?"off":"on")})()`;

export const motionOn = () => document.documentElement.dataset.motion === "on";
