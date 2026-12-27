import { LoaderCircle } from "lucide-react";

export function FullPageLoader() {
  return (
    <div role="status" aria-label="Loading" className="grid min-h-dvh place-items-center text-blue">
      <LoaderCircle size={28} className="animate-spin" aria-hidden />
    </div>
  );
}
