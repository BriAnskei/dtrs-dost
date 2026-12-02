import { RefreshCw, SearchX, WifiOff } from "lucide-react";
import type { TrackingErrorKind } from "../hooks/use-tracking-page";

interface Props {
  kind: TrackingErrorKind;
  onRetry: () => void;
}

export default function TrackingError({ kind, onRetry }: Props) {
  const invalid = kind === "invalid-link";
  const Icon = invalid ? SearchX : WifiOff;

  return (
    <div
      role="alert"
      className="flex flex-col items-center rounded-2xl border border-gray-100 bg-white px-6 py-10 text-center shadow-theme-xs"
    >
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-gray-100 text-gray-500">
        <Icon className="h-6 w-6" aria-hidden="true" />
      </span>

      <h1 className="mt-4 text-theme-xl font-semibold text-gray-800">
        {invalid ? "This tracking link isn't valid" : "We couldn't load the status"}
      </h1>
      <p className="mt-1.5 max-w-sm text-theme-sm text-gray-500">
        {invalid
          ? "The link may be incomplete or no longer active. Make sure you copied the whole link, or scan the QR code again. If it still doesn't work, please contact the Provincial Engineering Office."
          : "Please check your internet connection and try again."}
      </p>

      {!invalid && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-theme-sm font-medium text-white transition-colors hover:bg-primary/90"
        >
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
          Try again
        </button>
      )}
    </div>
  );
}
