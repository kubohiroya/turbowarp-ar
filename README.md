# TurboWarp-AR

<img src="assets/block-icon.svg" alt="" width="48" height="48">

English | [日本語](README.ja.md)

TurboWarp-AR puts a shared camera image behind the TurboWarp stage and keeps named target poses that scene nodes can follow. It uses `turbowarp-camera-source` for camera acquisition and writes to A-Frame nodes through `turbowarp-aframe`'s runtime capability when that extension is present.

**It does not track anything yet.** Target pose and visibility come from blocks a project sets by hand, not from marker detection or WebXR. The blocks exist so the API boundary is fixed before a real provider is written; until one is, treat this extension as a camera backdrop plus a named pose store.

## Minimal demo

[Open in TurboWarp Editor](https://turbowarp.org/editor?project_url=https%3A%2F%2Fkubohiroya.github.io%2Fturbowarp-ar%2Fsamples%2Fmanual-ar-target.sb3) · [SB3](https://kubohiroya.github.io/turbowarp-ar/samples/manual-ar-target.sb3)

Select “Run extension without sandbox” and Allow for each embedded extension. Green flag creates one cube; Space moves the manual target to x=0.75 and hides it. C removes the cube; green flag resets the scene.

Requires a WebGL browser and access to jsDelivr for A-Frame 1.8.0. Stop and C leave the rendering canvas active. Close the tab to end GPU rendering; there is currently no scene shutdown block. Running again replaces the previous scene. This demo uses the manual pose store; it does not start a camera or detect markers. No camera permission is needed. The tested A-Frame companion extension is embedded in the SB3.

[Source and regeneration](samples/README.md)

## What it does

- Starts and stops a session by leasing a named shared camera, and mounts its frames as a background layer.
- Holds named target state — visibility, confidence, position, rotation — set by blocks, with no detection behind it.
- Emits found and lost hat events when a target's visibility changes.
- Reports target visibility, confidence, position, and rotation.
- Writes attached selectors to that target pose, through the A-Frame capability when A-Frame owns the nodes.

A future marker or WebXR provider can update the same target state these blocks set, which is why the state and its blocks exist before any provider does.

## Requirements and safety

- TurboWarp's **Run extension without sandbox** option.
- `turbowarp-camera-source` loaded in the same project before this extension.
- HTTPS or another browser secure context when using a real camera.
- Browser camera permission.

TurboWarp-AR does not upload camera frames or store images. Camera access is delegated to `turbowarp-camera-source`.

## Install

Load `turbowarp-camera-source` first, then load this extension as an unsandboxed custom extension.

```text
https://cdn.jsdelivr.net/npm/@kubohiroya/turbowarp-ar@0.10.2/dist/ar.js
```

For local development:

```bash
pnpm add @kubohiroya/turbowarp-ar@0.10.2
```

## Quick start

```text
create AR scene with camera [default] layer [above-stage]
define AR target [marker-1]
attach selector [#card] to AR target [marker-1]
set AR target [marker-1] visible [true] confidence [1]
set AR target [marker-1] position x [0] y [0] z [-1]
```

## A-Frame integration

A-Frame is optional. Attach a node by CSS selector and TurboWarp-AR keeps it on the target pose, writing `visible`, `position`, `rotation`, `data-ar-target`, and `data-ar-confidence`.

When `turbowarp-aframe` is loaded, those writes go through its runtime capability (`setPosition`, `setRotation`, `setAttribute`, `setData`) rather than the DOM, so the scene state that extension maintains stays in step with the attributes on the page. TurboWarp-AR asks the capability whether it owns the selector, and a selector it does not own — or a page with no A-Frame at all — is written with plain DOM attributes instead. TurboWarp-AR never reaches into a node A-Frame owns behind that extension's back.

### Layers

`create AR scene` takes `above-stage` or `below-stage`, the same two values `turbowarp-aframe` uses for its 3D scene host, and an unrecognized value falls back to `above-stage`. On `above-stage` the camera background is given a stacking position one step below the 3D scene host, so a 3D scene always renders over the camera image. That ordering is fixed by the two extensions; there is no layer value that asks for it.

## Session status and axis names

`AR status` (and `arStatus()` on the runtime capability) returns one of these strings, so a script can branch on it:

| Value | Meaning |
|---|---|
| `idle` | No session. The initial value, and the value after `stop AR scene`. |
| `starting` | `create AR scene` is acquiring the camera. |
| `running` | The camera lease is held and the background is mounted. `AR scene is running?` is true only in this state. |
| `no-camera-source` | `turbowarp-camera-source` is not loaded. `create AR scene` does not throw; it records this status and returns. |
| `camera-error` | Acquiring the camera or mounting the background failed. |

Running `create AR scene` again stops the previous session first. Target state set by the blocks (`define AR target`, `set AR target ...`) works in every status, with or without a camera.

The `AXIS` input of `AR target [TARGET_ID] position [AXIS]` and `AR target [TARGET_ID] rotation [AXIS]` accepts `x`, `y`, or `z`, ignoring case and surrounding spaces; any other value returns the `x` axis. An unknown target returns `0`.

## Runtime capability

An extension that builds an AR scene from a description, rather than from blocks, can read
`Scratch.vm.runtime.turbowarpARCapability`, call `requireVersion(1)`, and use the object it returns.
It is a frozen, narrow port that delegates to the same handlers the blocks use.

```ts
interface ARRuntimeCapabilityV1 {
  readonly version: 1;
  requireVersion(version: number): ARRuntimeCapabilityV1;
  createARScene(cameraId: string, layer: 'above-stage' | 'below-stage'): Promise<void>;
  stopARScene(): Promise<void>;
  defineARTarget(targetId: string): void;
  attachSelectorToARTarget(selector: string, targetId: string): void;
  detachSelectorFromARTarget(selector: string): void;
  arStatus(): string;
}
```

It stops at scene construction and lifecycle on purpose. Target pose is set by the blocks today and
by a tracking provider later, and neither belongs behind this port until that provider's boundary is
designed. Methods may be added to version 1 without changing its version, so a consumer checks for
the methods it uses; any other requested version throws.

## Plan API

Applications that generate TurboWarp setup scripts can import `@kubohiroya/turbowarp-ar/plan`. The plan API does not register the extension; it only validates AR scene control data and returns the low-level TurboWarp AR calls needed to create an AR scene and bind selectors to AR targets.

```ts
import {createTurboWarpARScenePlan} from '@kubohiroya/turbowarp-ar/plan';

const calls = createTurboWarpARScenePlan({
  cameraId: 'front',
  targets: [{targetId: 'marker-1', selector: '#card'}]
});
```

`layer` accepts only `above-stage` (the default) and `below-stage`, the same vocabulary the block and the runtime use; `validateARSceneControl` rejects anything else, so a generator cannot emit a layer the extension would silently discard.

## Block reference

<!-- BEGIN GENERATED BLOCKS -->

### `create AR scene with camera [CAMERA_ID] layer [LAYER]`

Starts an AR session by acquiring a shared camera-source camera lease.

| Property | Value |
|---|---|
| Type | Command |
| Opcode | `createARScene` |
| `CAMERA_ID` | String, default: `default` |
| `LAYER` | String, default: `above-stage` |

### `stop AR scene`

Stops the AR session and releases the shared camera lease.

| Property | Value |
|---|---|
| Type | Command |
| Opcode | `stopARScene` |

### `AR status`

Returns the AR session status.

| Property | Value |
|---|---|
| Type | Reporter |
| Opcode | `arStatus` |

### `AR scene is running?`

Reports whether the AR session is running.

| Property | Value |
|---|---|
| Type | Boolean |
| Opcode | `isARSceneRunning` |

### `define AR target [TARGET_ID]`

Creates or resets a named AR target state.

| Property | Value |
|---|---|
| Type | Command |
| Opcode | `defineARTarget` |
| `TARGET_ID` | String, default: `marker-1` |

### `set AR target [TARGET_ID] visible [VISIBLE] confidence [CONFIDENCE]`

Updates a target's visibility and confidence using the manual MVP backend.

| Property | Value |
|---|---|
| Type | Command |
| Opcode | `setARTargetVisible` |
| `TARGET_ID` | String, default: `marker-1` |
| `VISIBLE` | Boolean, default: `true` |
| `CONFIDENCE` | Number, default: `1` |

### `set AR target [TARGET_ID] position x [X] y [Y] z [Z]`

Updates a target's position in AR scene coordinates.

| Property | Value |
|---|---|
| Type | Command |
| Opcode | `setARTargetPosition` |
| `TARGET_ID` | String, default: `marker-1` |
| `X` | Number, default: `0` |
| `Y` | Number, default: `0` |
| `Z` | Number, default: `-1` |

### `set AR target [TARGET_ID] rotation x [X] y [Y] z [Z]`

Updates a target's Euler rotation in degrees.

| Property | Value |
|---|---|
| Type | Command |
| Opcode | `setARTargetRotation` |
| `TARGET_ID` | String, default: `marker-1` |
| `X` | Number, default: `0` |
| `Y` | Number, default: `0` |
| `Z` | Number, default: `0` |

### `AR target [TARGET_ID] is visible?`

Reports whether the target is currently visible.

| Property | Value |
|---|---|
| Type | Boolean |
| Opcode | `isARTargetVisible` |
| `TARGET_ID` | String, default: `marker-1` |

### `AR target [TARGET_ID] confidence`

Returns the target confidence from 0 to 1.

| Property | Value |
|---|---|
| Type | Reporter |
| Opcode | `arTargetConfidence` |
| `TARGET_ID` | String, default: `marker-1` |

### `AR target [TARGET_ID] position [AXIS]`

Returns one axis of the target position.

| Property | Value |
|---|---|
| Type | Reporter |
| Opcode | `arTargetPosition` |
| `TARGET_ID` | String, default: `marker-1` |
| `AXIS` | String, default: `x` |

### `AR target [TARGET_ID] rotation [AXIS]`

Returns one axis of the target rotation.

| Property | Value |
|---|---|
| Type | Reporter |
| Opcode | `arTargetRotation` |
| `TARGET_ID` | String, default: `marker-1` |
| `AXIS` | String, default: `y` |

### `when AR target [TARGET_ID] found`

Fires once when a target transitions from hidden to visible.

| Property | Value |
|---|---|
| Type | Hat |
| Opcode | `whenARTargetFound` |
| `TARGET_ID` | String, default: `marker-1` |

### `when AR target [TARGET_ID] lost`

Fires once when a target transitions from visible to hidden.

| Property | Value |
|---|---|
| Type | Hat |
| Opcode | `whenARTargetLost` |
| `TARGET_ID` | String, default: `marker-1` |

### `attach selector [SELECTOR] to AR target [TARGET_ID]`

Synchronizes matching DOM or A-Frame nodes to an AR target pose.

| Property | Value |
|---|---|
| Type | Command |
| Opcode | `attachSelectorToARTarget` |
| `SELECTOR` | String, default: `#card` |
| `TARGET_ID` | String, default: `marker-1` |

### `detach selector [SELECTOR] from AR target`

Stops synchronizing a selector to any AR target.

| Property | Value |
|---|---|
| Type | Command |
| Opcode | `detachSelectorFromARTarget` |
| `SELECTOR` | String, default: `#card` |

<!-- END GENERATED BLOCKS -->

## Compatibility

The extension ID is `kubohiroyaar`. Changing the extension ID or opcode names requires an SB3 migration plan.

## Development

The shared data-editor is a development dependency. The canonical pure number parser is bundled at build time; distributed JavaScript and `./plan` do not require an installed data-editor. Schema compilation, Ajv, and form rendering belong to the common GUI, and the build rejects these engines in the runtime bundle.

```bash
npm install --global corepack@latest
corepack enable
pnpm install --frozen-lockfile
pnpm run check
```

The generated extension bundle is `dist/ar.js`; the deterministic API manifest is `dist/extension-manifest.json`.

## License

MPL-2.0. See [LICENSE](LICENSE).

Fixed input editing uses the optional editor API present at extension construction; late API replacement requires GUI reload and instance reconstruction. Dialogs and FixedInputs are startup flags, both off by default. Unchanged literals stay raw; reporters are never evaluated. Device/session prerequisites remain runtime checks. The canonical fixed field schema is `schemas/block-editor-fixed-inputs.schema.json`; `docs/schemas/` is generated by `scripts/generate-fixed-input-docs.mjs`. The schema URI identifies the contract and is not fetched during editing.
