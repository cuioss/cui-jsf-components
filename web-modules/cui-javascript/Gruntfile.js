const fs = require('fs');

module.exports = function(grunt) {

    const tscOutput = 'target/tsc/**.js';
    const uglifyOutput = 'target/uglify/';
    const uglifySrc = uglifyOutput + 'cui.js';
    const uglifyMin = uglifyOutput + 'cui.min.js';
    const jasmineVersion = grunt.file.readJSON('node_modules/jasmine-core/package.json').version;
    const jasmineSpecs = "src/test/resources/javascript/spec[sS]pec.?(m)js";

    // Project configuration.
    grunt.initConfig({
        pkg: grunt.file.readJSON('package.json'),
        clean: [uglifyOutput, tscOutput],
        ts: {
            default: {
                tsconfig: './tsconfig.json'
            }
        },
        jshint: {
            all: [tscOutput]
        },
        uglify: {
            uncompressed: {
                options: {
                    mangle: false,
                    beautify: {
                        width: 80
                    }
                },
                files: {
                    'target/uglify/cui.js': tscOutput
                }
            }, minified: {
                options: {
                    mangle: true,
                    beautify: false
                },
                files: {
                    'target/uglify/cui.min.js': tscOutput
                }
            }
        },
        jasmine: {
            src: uglifyMin,
            options: {
                // Pin the jasmine-core version. "latest" (the default) resolved to 7.0.2,
                // which consolidated boot0.js + boot1.js into a single boot.js.
                // grunt-contrib-jasmine 4.0.0 still asks for boot0/boot1, so both came back
                // empty, the generated _SpecRunner.html carried no boot script at all,
                // jasmine never initialised, no spec ran - and because the reporter never
                // signalled completion the task hung forever instead of failing.
                // The version is the one package.json pins, see the task "jasmine-core".
                version: jasmineVersion,
                specs: 'src/test/resources/javascript/spec/**/*[sS]pec.?(m)js',
                vendor: 'src/test/resources/javascript/spec/lib/**/*.js',

                sandboxArgs: {
                    headless: 'new',
                    args: ['--no-sandbox', '--disable-setuid-sandbox']
                }
            }
        }
    });

    grunt.loadNpmTasks('grunt-contrib-uglify');
    grunt.loadNpmTasks('grunt-contrib-clean');
    grunt.loadNpmTasks('grunt-contrib-jshint');
    grunt.loadNpmTasks("@nevware21/grunt-ts-plugin");
    grunt.loadNpmTasks('grunt-contrib-jasmine');


    // grunt-contrib-jasmine downloads jasmine-core itself unless it finds it in this directory. It
    // does so with pacote, which cannot unpack anything with tar 8, the first version without known
    // vulnerabilities (see "overrides" in package.json). The copy also makes the build use the
    // version and checksum of package-lock.json.
    grunt.registerTask('jasmine-core', 'Put the locked jasmine-core where grunt-contrib-jasmine looks for it', function() {
        fs.cpSync('node_modules/jasmine-core', `node_modules/grunt-contrib-jasmine/.jasmine/${jasmineVersion}`, {recursive: true});
    });

    // Default task(s).
    grunt.registerTask('default', ['clean', 'ts', 'jshint', 'uglify', 'jasmine-core', 'jasmine']);

};