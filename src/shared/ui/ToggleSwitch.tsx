import { useId } from "react";
import * as zagSwitch from "@zag-js/switch";
import { normalizeProps, useMachine } from "@zag-js/react";
import { cn } from "../lib/cn.ts";

type ToggleSwitchProps = {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  label: string;
  description?: string;
  disabled?: boolean;
  className?: string;
};

export function ToggleSwitch({
  checked,
  onCheckedChange,
  label,
  description,
  disabled = false,
  className,
}: ToggleSwitchProps) {
  const id = useId();
  const service = useMachine(zagSwitch.machine, {
    id,
    checked,
    disabled,
    onCheckedChange: (details) => onCheckedChange(details.checked),
  });
  const api = zagSwitch.connect(service, normalizeProps);

  return (
    <label
      {...api.getRootProps()}
      className={cn(
        "flex cursor-pointer select-none items-start justify-between gap-4",
        disabled && "cursor-not-allowed opacity-50",
        className,
      )}
    >
      <span className="min-w-0">
        <span {...api.getLabelProps()} className="block text-sm font-medium text-neutral-900">
          {label}
        </span>
        {description && (
          <span className="mt-0.5 block text-xs leading-relaxed text-neutral-500">
            {description}
          </span>
        )}
      </span>
      <span
        {...api.getControlProps()}
        className="relative mt-0.5 inline-flex h-5 w-9 shrink-0 items-center rounded-full border border-neutral-300 bg-neutral-200 transition-colors data-[state=checked]:border-neutral-900 data-[state=checked]:bg-neutral-900 data-[focus-visible]:ring-2 data-[focus-visible]:ring-neutral-400 data-[focus-visible]:ring-offset-2"
      >
        <input {...api.getHiddenInputProps()} />
        <span
          {...api.getThumbProps()}
          className="h-4 w-4 translate-x-0.5 rounded-full bg-white transition-transform data-[state=checked]:translate-x-4"
        />
      </span>
    </label>
  );
}
