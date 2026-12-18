# Blender sources

Keep `.blend` files here. Export what the site uses to `public/models/`.

1. In Blender: File > Export > glTF 2.0, format **glTF Binary (.glb)**, with "Apply Modifiers" on.
2. Save it as `public/models/<name>.glb`.
3. Either load it directly with drei's `useGLTF("/models/<name>.glb")`,
   or make a typed, compressed component:

   ```sh
   npm run gltf -- public/models/<name>.glb -o src/components/three/<Name>.tsx
   ```

Blender is installed at /Applications/Blender.app, and `blender` is on the PATH.
