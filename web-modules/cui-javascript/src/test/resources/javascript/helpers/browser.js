// Loads jQuery and the packaged cui.min.js into a page of jsdom, as a browser does, for the specs.
const fs = require('node:fs');
const {JSDOM} = require('jsdom');

const page = new JSDOM('<!DOCTYPE html><html lang="en"><body></body></html>',
    {url: 'http://localhost/', runScripts: 'outside-only'});

for (const script of ['node_modules/jquery/dist/jquery.min.js', 'target/uglify/cui.min.js']) {
    page.window.eval(fs.readFileSync(script, 'utf8'));
}

globalThis.Cui = page.window.Cui;
