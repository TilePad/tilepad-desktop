import type { Attachment } from "svelte/attachments";

import { watch } from "runed";

export type ResizableOptions = {
  direction: ResizeDirection;
  distanceThreshold: number;
  onResize: (detail: ResizeEventDetail) => void;
};

export type ResizeEventDetail = {
  scaleX: number;
  scaleY: number;
  commit: boolean;
};

export enum ResizeDirection {
  HORIZONTAL,
  VERTICAL,
  DIAGONAL,
}

export const resizeHandle = (
  getOptions: () => ResizableOptions,
): Attachment<HTMLElement> => {
  return (node: HTMLElement) => {
    let startPosition = { x: 0, y: 0 };
    let options = getOptions();

    watch(getOptions, (newOptions) => {
      options = newOptions;
    });

    const getScale = (event: PointerEvent) => {
      const deltaX = event.clientX - startPosition.x;
      const deltaY = event.clientY - startPosition.y;

      let scaleX = 0;
      let scaleY = 0;

      if (options.direction !== ResizeDirection.VERTICAL) {
        scaleX = deltaX / options.distanceThreshold;
      }

      if (options.direction !== ResizeDirection.HORIZONTAL) {
        scaleY = deltaY / options.distanceThreshold;
      }

      return { scaleX: Math.round(scaleX), scaleY: Math.round(scaleY) };
    };

    const handlePointerDown = (event: PointerEvent) => {
      event.preventDefault();
      event.stopPropagation();

      // Capture mouse cursor
      (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);

      // Set initial position
      startPosition = { x: event.clientX, y: event.clientY };

      // Start listening for pointer events
      node.addEventListener("pointermove", handlePointerMove);
      node.addEventListener("pointerup", handlePointerUp);
    };

    const handlePointerMove = (event: PointerEvent) => {
      const scale = getScale(event);
      options.onResize({ ...scale, commit: false });
    };

    const handlePointerUp = (event: PointerEvent) => {
      const scale = getScale(event);
      node.removeEventListener("pointermove", handlePointerMove);
      node.removeEventListener("pointerup", handlePointerUp);
      options.onResize({ ...scale, commit: true });
    };

    node.addEventListener("pointerdown", handlePointerDown);
    return () => {
      node.removeEventListener("pointerdown", handlePointerDown);
      node.removeEventListener("pointermove", handlePointerMove);
      node.removeEventListener("pointerup", handlePointerUp);
    };
  };
};
