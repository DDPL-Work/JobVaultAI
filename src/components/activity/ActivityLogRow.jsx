import React from "react";
import {
  FiActivity,
  FiCheckCircle,
  FiCopy,
  FiSliders,
} from "react-icons/fi";
import { LuArrowUpDown, LuCloudUpload, LuSparkles } from "react-icons/lu";
import TruncatedText from "../common/TruncatedText";

const ACTOR_ICON_MAP = [
  { match: /upload|screenshot/i, Icon: LuCloudUpload },
  { match: /sort/i, Icon: LuArrowUpDown },
  { match: /verif|review|approv|reject/i, Icon: FiCheckCircle },
  { match: /dedup|duplicat/i, Icon: FiCopy },
  { match: /admin|setting|column|rule|vault/i, Icon: FiSliders },
  { match: /system|server|ai|read/i, Icon: LuSparkles },
];

function getActorIcon(actor) {
  const label = String(actor || "");
  const found = ACTOR_ICON_MAP.find((entry) => entry.match.test(label));
  return found ? found.Icon : FiActivity;
}

export default function ActivityLogRow({ item, isLast = false }) {
  const ActorIcon = getActorIcon(item?.actor);

  return (
    <div
      className={`grid grid-cols-[175px_145px_minmax(0,1fr)] max-[620px]:grid-cols-1 gap-3 max-[620px]:gap-1 px-4 py-3 text-[0.84rem] items-center hover:bg-[#FAFBFD] transition-colors ${
        !isLast ? "border-b border-[#DCE1E8]" : ""
      }`}
    >
      <span className="text-[#5A6777] text-[0.81rem] tabular-nums whitespace-nowrap">
        {item.at}
      </span>

      <div className="flex items-center gap-2 min-w-0">
        <span className="w-6 h-6 rounded-[5px] bg-[#FAF4E8] border border-[#E5D2A8] text-[#9C6B12] flex items-center justify-center shrink-0">
          <ActorIcon className="w-3.5 h-3.5 stroke-[2.1]" />
        </span>
        <TruncatedText
          as="span"
          text={item.actor}
          className="font-['Instrument_Sans',sans-serif] font-semibold text-[#15202C] truncate"
        />
      </div>

      <span className="text-[#15202C] leading-normal break-words">
        {item.message}
      </span>
    </div>
  );
}
