# Takram cloud runtime

`clouds.mjs` powers the default cloud renderer and shares Three.js r187 with the game. It is not
loaded in `?clouds=off` or `?clouds=legacy`. All textures are served locally, including the upstream
RGB weather map that drives the three cloud layers.

- `@takram/three-clouds@0.7.6`: `assets/shape.bin`, `assets/shape_detail.bin`, `assets/local_weather.png`.
- `@takram/three-atmosphere@0.19.1`: `assets/{irradiance,scattering,transmittance}.exr`, copied to `atmosphere/`.
- `@takram/three-geospatial@0.9.1`: [STBN texture](https://media.githubusercontent.com/media/takram-design-engineering/three-geospatial/9627216cc50057994c98a2118f3c4a23765d43b9/packages/core/assets/stbn.bin) selected by the upstream loader. See the [NVIDIA STBN project](https://github.com/NVIDIA-RTX/STBN).
- The bundle also contains runtime code from `postprocessing@6.39.6`, `tiny-invariant`, `url-join`, and the Three.js r187 EXR loader and its fflate dependency. Their notices are included here or in the bundle.

To regenerate the JavaScript, install the dependencies below in a temporary directory outside the
repo, then pass that directory to the builder from the repo root:

```sh
npm install --ignore-scripts --save-exact @takram/three-clouds@0.7.6 postprocessing@6.39.6 three@0.187.0 esbuild@0.25.12
node tools/bundle-takram.mjs /absolute/path/to/temporary/dependency-directory
```
