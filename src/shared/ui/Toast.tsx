type ToastProps = {
  message: string | null;
};

export function Toast({ message }: ToastProps) {
  if (!message) {
    return null;
  }

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-[60] flex justify-center px-4 sm:justify-end sm:px-6">
      <div
        role="status"
        aria-live="polite"
        className="animate-toast-in rounded-sm border border-neutral-700 bg-neutral-900 px-3 py-2 text-sm font-medium text-white"
      >
        {message}
      </div>
    </div>
  );
}
