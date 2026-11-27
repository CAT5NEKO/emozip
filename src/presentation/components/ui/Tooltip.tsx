import { cloneElement, useId, type ReactElement } from "react";
import * as tooltip from "@zag-js/tooltip";
import { Portal, mergeProps, normalizeProps, useMachine } from "@zag-js/react";

type TooltipProps = {
  label: string;
  children: ReactElement<Record<string, unknown>>;
  placement?: tooltip.Placement;
};

export function Tooltip({ label, children, placement = "top" }: TooltipProps) {
  const id = useId();
  const service = useMachine(tooltip.machine, {
    id,
    openDelay: 250,
    closeDelay: 80,
    positioning: { placement, gutter: 6 },
  });
  const api = tooltip.connect(service, normalizeProps);

  return (
    <>
      {cloneElement(children, mergeProps(api.getTriggerProps(), children.props))}
      {api.open && (
        <Portal>
          <div {...api.getPositionerProps()} className="z-50">
            <div
              {...api.getContentProps()}
              className="max-w-56 rounded-md bg-neutral-900 px-2 py-1 text-xs font-medium leading-snug text-white shadow-sm"
            >
              {label}
            </div>
          </div>
        </Portal>
      )}
    </>
  );
}
