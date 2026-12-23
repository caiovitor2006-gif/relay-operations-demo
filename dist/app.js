// A cached V1 document may still refer to /app.js. Reload once with the V2 entry point.
if (!location.search.includes('v=2')) location.replace('./?v=2');
