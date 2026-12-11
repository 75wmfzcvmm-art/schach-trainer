import { useEffect, useState } from "preact/hooks";
import { ideaFor } from "../../core/ideas";
import { RARE, type StationView } from "../../core/path";
import { germanName } from "../../core/names";
import type { ActiveEntry } from "../screens/Home";
import { Sheet } from "./Feedback";

const LABEL: Record<StationView["stage"], string> = { open: "Offen – kommt gerade dran oder später", learned: "Gelernt – alle Karten einmal gesehen", solid: "Sitzt", mastered: "Gemeistert" };
export function StationSheet({ entry, station, onClose }: { entry: ActiveEntry; station: StationView; onClose: () => void }) {
  const [idea, setIdea] = useState<{ plan: string; variation?: string }>();
  useEffect(() => {
    let active = true;
    import("../../core/ideas-data").then(({ IDEAS }) => {
      const result = ideaFor(IDEAS, entry.slug, station.name);
      if (active) setIdea(result);
    }).catch(() => undefined);
    return () => { active = false; };
  }, [entry.slug, station.name]);
  const rare = station.name === RARE;
  return <Sheet open onClose={onClose} title={germanName(station.name)}>
    <div class="path-sheet">
      <p>{LABEL[station.stage]}</p>
      <p>{station.solid} von {station.total} sitzen</p>
      <p>{station.mastered} von {station.total} gemeistert</p>
      {idea && <p>{!rare && idea.variation ? idea.variation : idea.plan}</p>}
    </div>
  </Sheet>;
}
