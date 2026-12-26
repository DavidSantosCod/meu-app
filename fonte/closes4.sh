npx esbuild src/closes4.js --bundle --format=esm --define:VER=1 --outfile=site_t_closes.js --log-level=error && node closes4.mjs "$@"
