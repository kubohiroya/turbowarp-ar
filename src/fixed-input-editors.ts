import {fixedChoiceBinding, fixedNumberBinding, registerFixedInputDefinitions} from '@kubohiroya/turbowarp-extension-data-editor';
import type {FixedInputBinding, FixedInputEditorOptions} from '@kubohiroya/turbowarp-extension-data-editor';
import {fixedInputBundle} from './fixed-input-schema.js';

const numericBinding = (opcode: string, argument: string): FixedInputBinding =>
  fixedNumberBinding({argument, schemaBundle: fixedInputBundle(opcode, argument), label: argument});
const enumBinding = (opcode: string, argument: string, choices: readonly string[], normalize: (value: string) => string): FixedInputBinding =>
  fixedChoiceBinding({argument, schemaBundle: fixedInputBundle(opcode, argument), label: argument,
    choices: choices.map(value => ({value})), normalize});
const trim = (value: string) => value.trim();
const trimLower = (value: string) => value.trim().toLowerCase();
// Per-field schema constraints are checked by the common prepared engine against the exact candidate.
// Clamp/fallback and device/session prerequisites remain runtime behavior, never editor providers.

const extensionId = 'kubohiroyaar';
const validationContext = () => ({consumerId:'turbowarp-ar', nowMs:0, settings:null});
export const fixedInputEditors: readonly FixedInputEditorOptions[] = [
  {apiVersion: 1, extensionId, editorId: 'createARScene-fixed', opcodes: [`${extensionId}_createARScene`],
    contractId: 'turbowarp-ar/createARScene', contractRevision: '1', validationContext,
    readOnlyArguments: [],
    bindings: [
    enumBinding('createARScene', 'LAYER', ["above-stage", "below-stage"], trim)
    ]
  },
  {apiVersion: 1, extensionId, editorId: 'setARTargetVisible-fixed', opcodes: [`${extensionId}_setARTargetVisible`],
    contractId: 'turbowarp-ar/setARTargetVisible', contractRevision: '1', validationContext,
    readOnlyArguments: ["VISIBLE"],
    bindings: [
    numericBinding('setARTargetVisible', 'CONFIDENCE')
    ]
  },
  {apiVersion: 1, extensionId, editorId: 'setARTargetPosition-fixed', opcodes: [`${extensionId}_setARTargetPosition`],
    contractId: 'turbowarp-ar/setARTargetPosition', contractRevision: '1', validationContext,
    readOnlyArguments: [],
    bindings: [
    numericBinding('setARTargetPosition', 'X'),
    numericBinding('setARTargetPosition', 'Y'),
    numericBinding('setARTargetPosition', 'Z')
    ]
  },
  {apiVersion: 1, extensionId, editorId: 'setARTargetRotation-fixed', opcodes: [`${extensionId}_setARTargetRotation`],
    contractId: 'turbowarp-ar/setARTargetRotation', contractRevision: '1', validationContext,
    readOnlyArguments: [],
    bindings: [
    numericBinding('setARTargetRotation', 'X'),
    numericBinding('setARTargetRotation', 'Y'),
    numericBinding('setARTargetRotation', 'Z')
    ]
  },
  {apiVersion: 1, extensionId, editorId: 'arTargetPosition-fixed', opcodes: [`${extensionId}_arTargetPosition`],
    contractId: 'turbowarp-ar/arTargetPosition', contractRevision: '1', validationContext,
    readOnlyArguments: [],
    bindings: [
    enumBinding('arTargetPosition', 'AXIS', ["x", "y", "z"], trimLower)
    ]
  },
  {apiVersion: 1, extensionId, editorId: 'arTargetRotation-fixed', opcodes: [`${extensionId}_arTargetRotation`],
    contractId: 'turbowarp-ar/arTargetRotation', contractRevision: '1', validationContext,
    readOnlyArguments: [],
    bindings: [
    enumBinding('arTargetRotation', 'AXIS', ["x", "y", "z"], trimLower)
    ]
  }
];

/** Registers the editors again for each project, until the returned owner dispose is called. */
export function registerFixedInputEditors(
  scratch: unknown, definitions: readonly FixedInputEditorOptions[], runtimeOverride?: unknown
): () => void {
  const runtime = runtimeOverride ?? (scratch as {vm?: {runtime?: unknown}} | undefined)?.vm?.runtime;
  return (definitions.length ? registerFixedInputDefinitions(scratch, runtime, definitions) : undefined) ?? (() => {});
}
