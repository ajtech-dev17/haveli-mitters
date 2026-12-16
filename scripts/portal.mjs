import {build} from 'esbuild';
import {execFileSync} from 'node:child_process';
await build({entryPoints:['src/portal.jsx'],outfile:'assets/portal.js',format:'esm',bundle:true,minify:true,legalComments:'inline',target:'es2020'});
execFileSync(process.execPath,['node_modules/tailwindcss/lib/cli.js','-c','tailwind.config.cjs','-i','src/portal.css','-o','assets/portal.css','--minify'],{stdio:'inherit'});
await build({entryPoints:['src/viewer.jsx'],outfile:'assets/js/viewer-ui.js',format:'esm',bundle:true,minify:true,legalComments:'inline',target:'es2020'});
