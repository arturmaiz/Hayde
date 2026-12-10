(function () {
  try {
    var stored = localStorage.getItem('hayde:theme');
    var theme =
      stored === 'light' || stored === 'dark'
        ? stored
        : matchMedia('(prefers-color-scheme: light)').matches
          ? 'light'
          : 'dark';
    document.documentElement.dataset.theme = theme;
    if (localStorage.getItem('hayde:reduce-motion') === 'true')
      document.documentElement.dataset.reduceMotion = 'true';
  } catch (e) {}
})();
