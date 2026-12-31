# How the pictures of both towns are made

Every picture in `assets/act1`, `act2`, `opening`, `visions` and `journal` comes out of the programs in
this folder. No image generator and no outside artwork is used. The game does
not need this folder to run; it is here so that a picture can be changed later.

1. The C++ programs hold the towns, people and animals as shapes and take a
   "photograph" of them from the game's own camera (32 x 16 tiles).
   `town.cpp` is Miedźno, its rooms and the road; `wyrdow.inc` is Wyrdów and
   Baba's room; `people.cpp`, `animals.cpp` and `portrait.cpp` are the rest.
2. `pixel.py` turns the photographs into pixel art: fixed palettes, dark
   contours, light in steps. Colours of day and night are set there.
   `view.py` holds the eye-level camera, the skies and the grass of the title
   and of the first sight of the village; `wake.cpp` is the ground you wake on,
   the beetle and the two hands; `traveller.cpp` is the figure on the title.
   `vision.inc` holds the rooms of the five visions, `journal.inc` the
   still-lifes of the journal, `noon.cpp` is Południca.
   `ink.py` turns a photograph into the traveller's own drawing: ink and wash
   on the page, one colour each; `jpost.py` adds writing, smoke and wheat.
3. The other Python files cut the result into layers and copy it to `assets`.

Needs `g++`, Python 3, `numpy`, `scipy` and `Pillow`. Run from this folder:

    mkdir -p out pack
    for p in town people animals portrait traveller wake noon; do
      g++ -O3 -march=native -ffast-math -fopenmp -o $p $p.cpp; done

    # Wyrdów            (3 = final quality, 1 = quick look)
    python3 wlayers.py 3 base,objects,room && python3 wpeople.py 3 && python3 wpack.py
    # Miedźno
    python3 layers.py 3 base,objects,eye,rooms && python3 road.py 3 && python3 packpeople.py && python3 assets.py

    # The title and the opening scene, seen at eye level (about 12 minutes)
    python3 opening.py 3 ../../assets/opening/

    # The five visions, Południca, the journal (about 4, 2 and 5 minutes)
    python3 visions.py 2 && cp pack/visions/* ../../assets/visions/
    ./noon out/noon.bin 5 && python3 noon.py && cp pack/noon/poludnica.png ../../assets/visions/
    python3 journal.py 4 && cp pack/journal/journal.png ../../assets/journal/

The order of the drawings in `journal.py` (`SH`) must match
`JOURNAL_PICTURES` in `src/17-visions.js`.

The full Wyrdów base takes about 7 minutes on two processor cores.

If a house or a tree moves in `wyrdow.inc` or `town.cpp`, move its entry in
`FIX` (`wlayers.py`, `layers.py`) and its `solids` in `src/00-data.js` too.
