import { ChevronLeft } from "lucide-preact";
import { useEffect, useState } from "preact/hooks";
import { canBuy, shopList, SLOT_LABEL, type PieceSlot, type Skin } from "../../core/skins";
import { balanceOf, buySkin, equipSkin, loadWallet, type Wallet } from "../../core/wallet";
import { levelFor } from "../../core/xp";
import { Button } from "../components/Button";
import { skinImage } from "../skinArt";
import { toast } from "../components/Feedback";
import { navigate } from "../router";

const until = (s: Skin) => s.special ? `${s.special.label} · nur bis ${s.special.to[1]}.${s.special.to[0]}.` : "";

interface ShopProps {
  wallet: Wallet; now: Date;
  onBuy: (skin: Skin) => void;
  onEquip: (slot: PieceSlot, skinId: string | null) => void;
  onBack: () => void;
}

/** Shop: Skins für einzelne Figuren mit XP kaufen, gekaufte an- und ablegen. */
export function ShopView({ wallet, now, onBuy, onEquip, onBack }: ShopProps) {
  const balance = balanceOf(wallet);
  const lv = levelFor(wallet.earned);
  return (
    <div class="stack shop">
      <header class="row row--between">
        <div class="row">
          <button class="icon-btn" aria-label="Zurück" onClick={onBack}><ChevronLeft /></button>
          <h1 class="title-lg">Shop</h1>
        </div>
        <span class="chip chip--brass num shop__balance" aria-label={`${balance} XP zum Ausgeben`}>{balance} XP</span>
      </header>
      <div class="panel stack stack--sm">
        <span class="row row--between"><strong>Stufe {lv.level}</strong><span class="faint num">{lv.into} / {lv.needed} XP</span></span>
        <div class="daily__bar"><div style={{ transform: `scaleX(${lv.into / lv.needed})` }} /></div>
        <p class="faint">Jeder Skin gilt für eine einzelne Figur – zum Beispiel deinen h-Bauern. Im Training steht deine Figur dann verkleidet auf dem Brett.</p>
      </div>
      <div class="shop__grid">
        {shopList(now, wallet.owned).map(s => {
          const owned = wallet.owned.includes(s.id);
          const worn = wallet.equipped[s.slot] === s.id;
          const check = canBuy(s, balance, wallet.owned, now);
          return (
            <div class={`panel shop__item${s.special ? " shop__item--special" : ""}${worn ? " shop__item--worn" : ""}`}>
              <span class="shop__piece" aria-hidden="true"><img src={skinImage(s.id, "white") ?? ""} alt="" width={64} height={64} /></span>
              <strong>{s.name}</strong>
              <span class="faint">{SLOT_LABEL[s.slot]}</span>
              {s.special && <span class="chip chip--coral shop__special">{until(s)}</span>}
              {owned ? (
                worn
                  ? <Button size="sm" block onClick={() => onEquip(s.slot, null)} aria-label={`${s.name} ablegen`}>Angezogen ✓</Button>
                  : <Button size="sm" variant="secondary" block onClick={() => onEquip(s.slot, s.id)} aria-label={`${s.name} anziehen`}>Anziehen</Button>
              ) : check.ok
                ? <Button size="sm" variant="primary" block onClick={() => onBuy(s)} aria-label={`${s.name} kaufen für ${s.price} XP`}>{s.price} XP</Button>
                : <Button size="sm" block disabled aria-label={`${s.name}: noch ${s.price - balance} XP`}>{s.price} XP</Button>}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function ShopScreen() {
  const [wallet, setWallet] = useState<Wallet | null>(null);
  const reload = () => loadWallet().then(setWallet);
  useEffect(() => { void reload(); }, []);
  if (!wallet) return <main class="screen" />;
  return (
    <main class="screen">
      <ShopView wallet={wallet} now={new Date()} onBack={() => navigate("home")}
        onBuy={async s => { const r = await buySkin(s); if (r.ok) toast(`${s.name} gehört jetzt dir – dein ${SLOT_LABEL[s.slot]} ist verkleidet.`); await reload(); }}
        onEquip={async (slot, id) => { await equipSkin(slot, id); await reload(); }} />
    </main>
  );
}
