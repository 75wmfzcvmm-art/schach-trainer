import { Shield } from "lucide-preact";
import { Button } from "../../components/Button";

/** Banner, wenn die Serie gerissen ist: Schild einsetzen oder per Video retten. */
export function RescueBanner({ rescue, hasShields, shieldCount, canShieldVideo, onUseShield, onVideo }: {
  rescue: { lost: number; saved?: boolean };
  hasShields: boolean;
  shieldCount: number;
  canShieldVideo: boolean;
  onUseShield: () => void | Promise<void>;
  onVideo: () => void;
}) {
  return (
    <div class={`train__rescue${rescue.saved ? " train__rescue--rettung" : ""}`} role="status">
      {rescue.saved ? (
        <>
          <Shield class="train__rescue__schild" aria-hidden="true" />
          <span class="train__rescue__text">Serie gerettet!</span>
        </>
      ) : (
        <>
          <span class="train__rescue__text">×{rescue.lost} Serie gerissen!</span>
          {hasShields && shieldCount > 0 && (
            <Button variant="secondary" size="sm" onClick={() => void onUseShield()}>Serienschutz einsetzen ({shieldCount})</Button>
          )}
          {hasShields && shieldCount <= 0 && canShieldVideo && (
            <Button variant="secondary" size="sm" onClick={onVideo}>Video ansehen und retten</Button>
          )}
        </>
      )}
    </div>
  );
}
