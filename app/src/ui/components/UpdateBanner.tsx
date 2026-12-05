import { RefreshCw } from "lucide-preact";
import { Button } from "./Button";

export function UpdateBanner({ needRefresh, onUpdate }: { needRefresh: boolean; onUpdate: () => void }) {
  if (!needRefresh) return null;
  return (
    <div class="update-banner" role="status">
      <span>Neue Version verfügbar</span>
      <Button size="sm" variant="primary" icon={<RefreshCw />} onClick={onUpdate}>Neu laden</Button>
    </div>
  );
}
