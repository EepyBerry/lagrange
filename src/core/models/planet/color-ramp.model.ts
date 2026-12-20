import type { DataEventEmitOptions } from '@core/editor/messaging/data-event.types.ts';
import { clampedPRNG } from '@core/utils/math-utils.ts';
import { sha1 } from 'crypto-hash';
import { nanoid } from 'nanoid';
import { Color, type ColorRepresentation } from 'three';

export class ColorRampStep {
  private readonly _id: string; // internal ID for tracking changes
  private readonly _color: Color;
  private _alpha: number;
  private _factor: number;

  constructor(color: ColorRepresentation, factor: number) {
    this._id = nanoid();
    this._color = new Color(color);
    this._alpha = 1;
    this._factor = factor;
  }

  static newWithAlpha(color: ColorRepresentation, alpha: number, factor: number): ColorRampStep {
    const step = new ColorRampStep(color, factor);
    step.alpha = alpha ?? 1;
    return step;
  }

  clone(): ColorRampStep {
    return ColorRampStep.newWithAlpha(this._color, this._alpha, this._factor);
  }

  public get id() {
    return this._id;
  }

  public get color() {
    return this._color;
  }
  public set color(color: Color) {
    this._color.setRGB(color.r, color.g, color.b);
  }

  public get alpha(): number {
    return this._alpha;
  }
  public set alpha(value: number) {
    this._alpha = value;
  }
  public get factor() {
    return this._factor;
  }
  public set factor(factor: number) {
    this._factor = factor;
  }
}

export class ColorRamp {
  private readonly _eventEmitOpts: DataEventEmitOptions;
  private _hash: string = ''; // internal hash for tracking changes
  private readonly _maxSize: number = 16;
  readonly _steps: ColorRampStep[] = [];

  constructor(eventEmitOpts: DataEventEmitOptions, steps: ColorRampStep[], maxSize: number = 16) {
    this._eventEmitOpts = eventEmitOpts;
    this._maxSize = maxSize;
    this._steps = steps;
  }

  public get hash(): string {
    return this._hash;
  }

  public get steps(): ColorRampStep[] {
    return this._steps;
  }

  // Utility functions

  private async generateHash() {
    this._hash = await sha1(JSON.stringify(this));
  }

  public sortSteps() {
    this._steps.sort((a, b) => a.factor - b.factor);
    this._eventEmitOpts.endpointRef.emit('colorRampUpdate', {
      instanceId: this._eventEmitOpts.instanceId,
      context: this._eventEmitOpts.context,
      value: this,
    });
    this.generateHash();
  }

  public addStep() {
    if (this._steps.length >= this._maxSize) {
      throw new Error('(ColorRamp) Maximum size reached');
    }
    const factor = this._steps.length > 0 ? this._steps.at(-1)!.factor : 0;
    this._steps.push(new ColorRampStep('black', factor));
    this._steps.sort((a, b) => a.factor - b.factor);
    this._eventEmitOpts.endpointRef.emit('colorRampUpdate', {
      instanceId: this._eventEmitOpts.instanceId,
      context: this._eventEmitOpts.context,
      value: this,
    });
    this.generateHash();
  }

  public getStep(stepId: string) {
    const index = this._steps.findIndex((s) => s.id === stepId);
    if (index === -1) {
      throw new Error('Cannot find step with ID ' + stepId);
    }
    return this._steps[index];
  }

  public updateStep(id: string, options: { color?: string; factor?: number; alpha?: number }) {
    const index = this._steps.findIndex((s) => s.id === id);
    if (index === -1) {
      throw new Error('Cannot find step with ID ' + id);
    }

    this._steps[index].color.set(options.color ? options.color : this._steps[index].color);
    this._steps[index].alpha = options.alpha ?? this._steps[index].alpha;
    this._steps[index].factor = options.factor ?? this._steps[index].factor;
    this._eventEmitOpts.endpointRef.emit('colorRampUpdate', {
      instanceId: this._eventEmitOpts.instanceId,
      context: this._eventEmitOpts.context,
      value: this,
    });
    this.generateHash();
  }

  public removeStep(stepId: string) {
    if (this._steps.length <= 1) {
      console.warn('<Lagrange> (ColorRamp) Cannot delete step: a ramp must have at least 1 entry');
      return;
    }
    const index = this._steps.findIndex((s) => s.id === stepId);
    if (index === -1) {
      throw new Error('Cannot find step with ID ' + stepId);
    }
    this._steps.splice(index, 1);
    this._eventEmitOpts.endpointRef.emit('colorRampUpdate', {
      instanceId: this._eventEmitOpts.instanceId,
      context: this._eventEmitOpts.context,
      value: this,
    });
    this.generateHash();
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  public loadFromSteps(data: any[]) {
    if (!data || data.length === 0) {
      return;
    }
    this._steps.splice(0);
    this._steps.push(
      ...data.map((s) =>
        ColorRampStep.newWithAlpha(s._color ?? s.color, s._alpha ?? s.alpha ?? 1, s._factor ?? s.factor ?? 0),
      ),
    );
    this._eventEmitOpts.endpointRef.emit('colorRampUpdate', {
      instanceId: this._eventEmitOpts.instanceId,
      context: this._eventEmitOpts.context,
      value: this,
    });
    this.generateHash();
  }

  public randomize(maxSteps: number = 10) {
    this._steps.splice(0);
    const max = Math.max(1, Math.round(clampedPRNG(1, maxSteps)));
    for (let i = 0; i < max; i++) {
      this._steps.push(ColorRampStep.newWithAlpha(clampedPRNG(0, 1) * 0xffffff, clampedPRNG(0, 1), clampedPRNG(0, 1)));
    }
    this._steps.sort((a, b) => a.factor - b.factor);
    this._eventEmitOpts.endpointRef.emit('colorRampUpdate', {
      instanceId: this._eventEmitOpts.instanceId,
      context: this._eventEmitOpts.context,
      value: this,
    });
    this.generateHash();
  }
}
