import type { Maker } from './math/compile';
export type RelOp = '=' | '<' | '<=' | '>' | '>=';
export type Axis = 'x' | 'y' | 'z';
export type Plane = 'xy' | 'xz' | 'yz';
export type GraphKind = 'empty' | 'error' | 'parameter' | 'point' | 'parametric2d' | 'parametric3d' | 'parametricSurface' | 'vectorField' | 'explicit2d' | 'implicit2d' | 'inequality2d' | 'explicit3d' | 'implicit3d' | 'inequality3d';
export interface ParsedGraph { kind: GraphKind; plane?: Plane; spatialVars: string[]; freeVars: string[]; op?: RelOp; explicitVar?: Axis; value?: Maker; diff?: Maker; parts?: Maker[]; paramName?: string; paramValue?: number; error?: string }
