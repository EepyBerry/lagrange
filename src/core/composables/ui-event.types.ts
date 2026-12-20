import type { EditorMessageLevel } from '@core/types.ts';
import type { Middleware, Placement } from '@floating-ui/vue';
import type { Color } from 'three';
import type { ColorChangeDetail } from 'vue-accessible-color-picker';

export type OpenToastUIEvent = {
  type: EditorMessageLevel;
  translationKey: string;
  timeoutMillis: number;
};

export type OpenColorPickerUIEvent = {
  correlationId: string;
  initColor: Color;
  alphaChannel: 'show' | 'hide';
  anchor: HTMLElement;
  placement?: Placement;
  middleware?: Middleware[];
};
export type ColorPickedUIEvent = {
  correlationId: string;
  colorChangeDetail: ColorChangeDetail;
};
export type ColorPickerClosedUIEvent = {
  correlationId: string;
};
