# Exinia LaTeX – how `fraustrohbach.de/latex/` was built

Source of the editor: repo `exinia-tadadamn/website`, branch
`exinia/confident-bohr-41s4pu`, folder `latex-editor/` (also the claude.ai
artifact "Exinia LaTeX"). On the website the binaries are served from the
same folder, so `assets.json` is `{}`; the page adds a sign-in gate and a
normal browser download instead of the artifact download.

Rebuild the binaries:

1. Download `busytex-assets.tar.gz` from the `assets-v1.4.1` release of
   TeXlyre/texlyre-busytex and extract it.
2. `python3 unpack.py busytex/texlive-extra.js busytex/texlive-extra.data tree`
3. Extract these packages from CTAN's `systems/texlive/tlnet/archive/*.tar.xz`
   into `tree/texlive/texmf-dist` (without `tlpkg/`, `doc/`, `source/`):
   babel-german physics algorithms algorithmicx algorithm2e mhchem chemgreek
   tensor doublestroke stmaryrd fontawesome bbold bbold-type1 bbm bbm-macros
   newtx fontaxes kastrup txfonts cancel
   and append `fonts/map/dvips/fontawesome/fontawesome.map` and
   `fonts/map/dvips/newtx/newtx.map` to
   `texmf-var/fonts/map/pdftex/updmap/pdftex.map`.
4. `python3 build.py tree DIST core.txt busytex/busytex.wasm` and
   `sh prepare.sh busytex DIST`, then copy DIST into `fraustrohbach.de/latex/`.

Engine: BusyTeX (AGPL-3.0), https://github.com/TeXlyre/texlyre-busytex
