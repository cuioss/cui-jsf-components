// Combines the compiled scripts into the two files of the jar: cui.js (readable) and cui.min.js.
const fs = require('node:fs');
const path = require('node:path');
const UglifyJS = require('uglify-js');

const source = 'target/tsc';
const target = 'target/uglify';

const scripts = Object.fromEntries(fs.readdirSync(source)
    .filter(name => name.endsWith('.js'))
    .sort()
    .map(name => [name, fs.readFileSync(path.join(source, name), 'utf8')]));

function bundle(name, options) {
    const {code, error} = UglifyJS.minify(scripts, options);
    if (error) {
        throw error;
    }
    fs.writeFileSync(path.join(target, name), code);
}

fs.mkdirSync(target, {recursive: true});
bundle('cui.js', {mangle: false, output: {beautify: true, width: 80}});
bundle('cui.min.js', {mangle: true});
