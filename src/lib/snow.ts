// Falling snow on the accent banners: on by default in winter, a member can
// turn it off in the settings. Kept in the browser, like the theme.
export const SNOW_STORAGE_KEY = "mc-snow";
export const SNOW_CHANGE_EVENT = "mc-snow-change";

// December to February.
export const isSnowSeason = (date: Date = new Date()): boolean => {
  const month = date.getMonth();
  return month === 11 || month <= 1;
};

// Inlined into <head> after the theme's and accent's scripts: banners know
// before the first paint whether to snow. Off out of season whatever is saved.
export const SNOW_SCRIPT = `try{var m=new Date().getMonth();if((m===11||m<=1)&&localStorage.getItem("${SNOW_STORAGE_KEY}")!=="off")document.documentElement.dataset.snow="on"}catch(e){}`;
