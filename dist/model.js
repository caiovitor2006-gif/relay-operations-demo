// Cover the case where a browser reuses a cached copy of the previous app.js.
if (!location.search.includes('v=2')) location.replace('./?v=2');
