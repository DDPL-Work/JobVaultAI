import { formatClientJobId } from "./jobsData";
import gravitasGEmblemUrl from "../../assets/gravitas-g-emblem.png";

const THEME = {
  bgTop: "#FDFBF6",
  bgBottom: "#FDFBF6",
  bandBg: "#FBF7EC",
  bandBorder: "rgba(218, 186, 122, 0.22)",
  navy: "#02203C",
  navyText: "#101C33",
  navyMuted: "#13233D",
  goldLight: "#FAE09E",
  goldMid: "#EBB95B",
  goldDeep: "#DA9D35",
  goldStroke: "#C99131",
  goldPillIcon: "#E8BA5D",
  goldCircleBg: "#FBEBD0",
  goldDivider: "#CFA047",
};

const SANS = `"Inter","Plus Jakarta Sans","Instrument Sans","Segoe UI","Arial","Helvetica Neue",Helvetica,sans-serif`;
const HEADING_FONT = `"Montserrat","Plus Jakarta Sans","Inter","Segoe UI","Arial",sans-serif`;
const SERIF = `Georgia,"Times New Roman",Times,serif`;

const usable = (v) =>
  v !== null &&
  v !== undefined &&
  String(v).trim() !== "" &&
  !/^(—|-|–|not stated|not specified|unclear|company unclear|location unclear|n\/a|none)$/i.test(
    String(v).trim()
  );

function stripDecorations(text) {
  return String(text || "")
    .replace(/\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g, "$2")
    .replace(/\*\*/g, "")
    .replace(/\p{Extended_Pictographic}|\uFE0F/gu, "")
    .replace(/(?:^|\s)#[A-Za-z0-9_]+/g, "")
    .replace(/^[•\-–—*●○▪▫◾◽➤➔►▶✓✔>\s]+/, "")
    .replace(/\s+/g, " ")
    .trim();
}

const DEFAULT_DESCRIPTION =
  "Gravitas Edge Consulting curates career opportunities through professional networks, connecting talent with recruiters, hiring managers and recruitment consultants across global markets.";

/**
 * Parses live generated LinkedIn/Instagram content + job metadata into static poster fields.
 */
export function parseGeneratedContentToStaticTemplate(
  job,
  postText = "",
  customSummary = ""
) {
  const safeJob = job || {};
  const rawLines = String(postText || "")
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l && !/^[━─=]{3,}$/.test(l));

  let parsedTitle = "";
  let parsedCompany = "";
  let parsedSector = "";
  let parsedLocation = "";
  let parsedExperience = "";
  let parsedCompensation = "";
  let parsedJobId = "";
  let parsedApplyLine = "";
  const introLines = [];
  const responsibilityItems = [];
  let activeListLabel = "";
  let responsibilityLabel = "";
  let expectApplyValue = false;
  let pendingApplyPrefix = "";

  for (const raw of rawLines) {
    if (/^(?:#[A-Za-z0-9_]+\s*)+$/.test(raw)) continue;

    const isBullet =
      /^(?:[•\-–—*●○▪▫◾◽➤➔►▶✓✔✅☑🔹🔸🔺🔻📌]\s*|\d+[.)]\s)/u.test(raw);
    const cleaned = stripDecorations(raw);
    if (!cleaned) continue;

    const emailMatches =
      cleaned.match(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g) || [];
    const urlMatch = cleaned.match(/(?:https?:\/\/|www\.)\S+/i);
    const hasDirectContact = emailMatches.length > 0 || Boolean(urlMatch);
    const formatExactCtaLine = (text) =>
      String(text || "")
        .replace(/[!?\s]+$/, "")
        .trim();

    // Detect Apply / Contact lines first, keeping exact generated phrasing from the right side
    const applyWithValueMatch = cleaned.match(
      /^(?:how\s+to\s+apply|apply\s+(?:now|here|directly|via|at)|send\s+your\s+resume(?:\s*\/\s*(?:cv|contact))?|interested\s+candidates[^:]*|(?:contact|reach\s+out|write|email)(?:\s+to)?(?:\s+us)?(?:\s+(?:at|via|on))?)\s*:\s*(.+)$/i
    );
    if (applyWithValueMatch?.[1]?.trim()) {
      activeListLabel = "";
      expectApplyValue = false;
      pendingApplyPrefix = "";
      if (!parsedApplyLine) {
        parsedApplyLine = formatExactCtaLine(cleaned);
      }
      continue;
    }

    const mixedReadyApplyMatch = cleaned.match(
      /^(?:ready\s+to\s+make\s+an\s+impact\??|interested\??)\s+.*?(?:apply\s+(?:now|here|directly|via|at)|(?:contact|reach\s+out|write|email)(?:\s+to)?(?:\s+us)?(?:\s+(?:at|via|on))?)\s*:\s*(.+)$/i
    );
    if (mixedReadyApplyMatch?.[1]?.trim()) {
      activeListLabel = "";
      expectApplyValue = false;
      pendingApplyPrefix = "";
      if (!parsedApplyLine) {
        parsedApplyLine = formatExactCtaLine(cleaned);
      }
      continue;
    }

    const phraseContactMatch = hasDirectContact
      ? cleaned.match(
          /(?:reach\s+out(?:\s+to\s+us)?|contact(?:\s+us)?|write(?:\s+to\s+us)?|email(?:\s+us)?|apply(?:\s+(?:now|here|directly|via|at|to))?|send\s+(?:your\s+)?(?:resume|cv|application|profile)|share\s+(?:your\s+)?(?:resume|cv|application|profile)|drop\s+(?:your\s+)?(?:resume|cv))\s+(?:to|at|via|on)\s+(.+)$/i
        )
      : null;
    if (phraseContactMatch?.[1]?.trim()) {
      activeListLabel = "";
      expectApplyValue = false;
      pendingApplyPrefix = "";
      if (!parsedApplyLine) {
        parsedApplyLine = formatExactCtaLine(cleaned);
      }
      continue;
    }

    if (
      /^(?:how\s+to\s+apply\s*:?|ready\s+to\s+make\s+an\s+impact\??(?:\s+apply\s+now!?)?|interested\??(?:\s*(?:apply\s+now!?|reach\s+out!?))?|apply\s+now!?|interested\s+candidates.*)$/i.test(
        cleaned
      )
    ) {
      activeListLabel = "";
      expectApplyValue = true;
      if (!pendingApplyPrefix) pendingApplyPrefix = cleaned;
      continue;
    }

    if (
      /^[^@\s]+@[^@\s]+\.[^@\s]+/.test(cleaned) ||
      /^(?:https?:\/\/|www\.)\S+$/i.test(cleaned) ||
      /\b(?:apply\s+(?:now|here|directly|via)|send your resume)\b/i.test(cleaned) ||
      (hasDirectContact &&
        (!isBullet ||
          expectApplyValue ||
          /\b(?:interested|apply|reach\s+out|contact|resume|cv|email|send|share|dm)\b/i.test(
            cleaned
          )))
    ) {
      activeListLabel = "";
      if (!parsedApplyLine) {
        parsedApplyLine = pendingApplyPrefix
          ? formatExactCtaLine(`${pendingApplyPrefix} ${cleaned}`)
          : formatExactCtaLine(cleaned);
      }
      pendingApplyPrefix = "";
      expectApplyValue = false;
      continue;
    }

    if (expectApplyValue) {
      expectApplyValue = false;
      if (!parsedApplyLine && /[@/]/.test(cleaned)) {
        parsedApplyLine = pendingApplyPrefix
          ? formatExactCtaLine(`${pendingApplyPrefix} ${cleaned}`)
          : formatExactCtaLine(cleaned);
        pendingApplyPrefix = "";
        continue;
      }
      pendingApplyPrefix = "";
    }

    // Preserve exact section headings from generated content (e.g. "Responsibilities:", "Key Responsibilities:", "Perks:")
    const hasHeadingColon = /^[^:]{2,40}:/.test(cleaned);
    const listHeadingMatch = cleaned.match(
      /^(key\s+responsibilities|responsibilities(?:\s*(?:&|and)\s*skills?)?|key\s+skills|skills|requirements|perks|benefits|what\s+we\s+offer|highlights|qualifications|eligibility|role\s+overview|about\s+the\s+role|what\s+you(?:'|’)ll\s+do|your\s+impact)\s*:?\s*(.*)$/i
    );
    if ((!isBullet || hasHeadingColon) && listHeadingMatch) {
      const headingRaw = listHeadingMatch[1].replace(/:+$/, "").trim();
      activeListLabel = headingRaw;
      responsibilityLabel = headingRaw;
      const inlineTail = listHeadingMatch[2]?.trim().replace(/[.!?]+$/, "");
      if (inlineTail) {
        responsibilityItems.push(inlineTail);
      }
      continue;
    }

    const customHeadingOnlyMatch = cleaned.match(
      /^([A-Za-z][A-Za-z\s&/-]{2,32}):\s*$/
    );
    if (
      customHeadingOnlyMatch &&
      !/^(?:role|position|job title|title|company|sector|industry|domain|department|location|work\s+experience|experience|exp|salary|compensation|ctc|package|pay|stipend|remuneration|qualification|job\s*id|description)$/i.test(
        customHeadingOnlyMatch[1].trim()
      )
    ) {
      const headingRaw = customHeadingOnlyMatch[1].trim();
      activeListLabel = headingRaw;
      responsibilityLabel = headingRaw;
      continue;
    }

    if (
      /^(?:key opportunity details|description|know someone|save this post|contact us|dm us|join us(?:\s+and\s+make\s+an\s+impact|\s+today)?)\b/i.test(
        cleaned
      )
    ) {
      activeListLabel = "";
      const descInline = cleaned.match(/^description\s*:\s*(.+)$/i);
      if (descInline?.[1]?.trim()) {
        introLines.push(descInline[1].trim().replace(/[.!?]+$/, ""));
      }
      continue;
    }

    const roleMatch = cleaned.match(/^(?:role|position|job title|title)\s*:\s*(.+)$/i);
    if (roleMatch) {
      activeListLabel = "";
      if (!parsedTitle) parsedTitle = roleMatch[1].trim();
      continue;
    }

    const companyMatch = cleaned.match(/^company\s*:\s*(.+)$/i);
    if (companyMatch) {
      activeListLabel = "";
      if (!parsedCompany) parsedCompany = companyMatch[1].trim();
      continue;
    }

    const sectorMatch = cleaned.match(
      /^(?:domain\s*\/\s*sector|industry\s*\/\s*sector|sector|industry|domain|department)\s*:\s*(.+)$/i
    );
    if (sectorMatch) {
      activeListLabel = "";
      if (!parsedSector) parsedSector = sectorMatch[1].trim();
      continue;
    }

    const locMatch = cleaned.match(/^location\s*:\s*(.+)$/i);
    if (locMatch) {
      activeListLabel = "";
      if (!parsedLocation) parsedLocation = locMatch[1].trim();
      continue;
    }

    const expMatch = cleaned.match(
      /^(?:work\s+experience|experience\s+required|min(?:imum)?\s+experience|experience|exp)\s*:\s*(.+)$/i
    );
    if (expMatch) {
      activeListLabel = "";
      if (!parsedExperience) parsedExperience = expMatch[1].trim();
      continue;
    }

    const compMatch = cleaned.match(
      /^(?:package\s*\/\s*salary|salary\s*\/\s*ctc|monthly\s+salary|compensation\s*(?:\([^)]*\))?|salary|compensation|ctc|package|pay|stipend|remuneration)\s*:\s*(.+)$/i
    );
    if (compMatch) {
      activeListLabel = "";
      if (!parsedCompensation) parsedCompensation = compMatch[1].trim();
      continue;
    }

    if (/^qualification\s*:/i.test(cleaned)) {
      activeListLabel = "";
      continue;
    }

    const idMatch = cleaned.match(/^job\s*id\s*:\s*(.+)$/i);
    if (idMatch) {
      activeListLabel = "";
      if (!parsedJobId) parsedJobId = idMatch[1].trim();
      continue;
    }

    // Always skip social-media opening hook lines (e.g. "We are hiring **Research Associates** in Noida!", "We're looking for...")
    const isOpeningHook =
      /^(?:we\s+are\s+hiring|we(?:'|’)re\s+hiring|we\s+are\s+looking\s+for|we(?:'|’)re\s+looking\s+for|now\s+hiring|new\s+job\s+alert|exciting\s+opportunity(?:\s+alert)?|hiring\s+now|hiring|job\s+alert|looking\s+for)\b/i.test(
        cleaned
      ) ||
      (/opportunity!?$/i.test(cleaned) && cleaned.length <= 48);

    if (isOpeningHook) {
      const oppCompanyMatch = cleaned.match(
        /^(?:exciting|new|great|career|job)\s+opportunity\s+at\s+([^!.,\n]+?)(?:[!.,]|$)/i
      );
      if (oppCompanyMatch?.[1]?.trim() && !parsedCompany) {
        parsedCompany = oppCompanyMatch[1].trim();
      }
      if (!parsedTitle) {
        let candidate = cleaned;
        if (candidate.includes("|")) {
          candidate = candidate.split("|").slice(1).join(" ").trim();
        } else {
          const colonSplit = candidate.match(/^[^:]+:\s*(.+)$/);
          if (colonSplit) {
            candidate = colonSplit[1].trim();
          } else {
            candidate = candidate
              .replace(
                /^(?:we\s+are\s+hiring|we(?:'|’)re\s+hiring|we\s+are\s+looking\s+for|we(?:'|’)re\s+looking\s+for|now\s+hiring|hiring\s+now|hiring|looking\s+for)\s+(?:an?\s+)?/i,
                ""
              )
              .trim();
          }
        }
        candidate = candidate
          .replace(/[.!?]+$/, "")
          .replace(/\s+(?:at|in)\s+[^,]+(?:,\s*[^,]+)?$/i, "")
          .trim();
        const isGenericHook = /^(?:exciting|new|great|amazing|curated|career|job|hiring)\s+opportunity(?:\s+alert)?$/i.test(
          candidate
        );
        if (candidate && candidate.length <= 72 && !isGenericHook) {
          parsedTitle = candidate;
        }
      }
      continue;
    }

    if (/^are you ready to take the next step/i.test(cleaned)) {
      continue;
    }
    if (/is looking for enthusiastic talent/i.test(cleaned)) {
      continue;
    }

    if (isBullet || activeListLabel) {
      const item = cleaned.replace(/[.!?]+$/, "");
      if (item.length >= 3) {
        responsibilityItems.push(item);
      }
      continue;
    }

    if (cleaned.length >= 12) {
      const joinAsMatch = cleaned.match(
        /^join\s+(.+?)\s+as\s+(?:an?\s+)?(.+?)(?:[!.,]|$)/i
      );
      if (joinAsMatch) {
        if (joinAsMatch[1]?.trim() && !parsedCompany && !/^(?:our\s+team|us)$/i.test(joinAsMatch[1].trim())) {
          parsedCompany = joinAsMatch[1].trim();
        }
        if (joinAsMatch[2]?.trim() && !parsedTitle) {
          parsedTitle = joinAsMatch[2].trim();
        }
      }
      const joinCompanyMatch = cleaned.match(
        /^join\s+(?:our\s+team|us)\s+at\s+([^!.,\n]+?)(?:[!.,]|$)/i
      );
      if (joinCompanyMatch?.[1]?.trim() && !parsedCompany) {
        parsedCompany = joinCompanyMatch[1].trim();
      }
      introLines.push(cleaned.replace(/[.!?]+$/, ""));
    }
  }

  if (!parsedApplyLine && pendingApplyPrefix) {
    parsedApplyLine = pendingApplyPrefix.replace(/[!?\s]+$/, "").trim();
  }

  const title = usable(parsedTitle)
    ? parsedTitle
    : usable(safeJob.title)
    ? String(safeJob.title).trim()
    : "Curated Career Opportunity";

  const company = usable(parsedCompany)
    ? parsedCompany
    : usable(safeJob.company)
    ? String(safeJob.company).trim()
    : "";

  const rawSector = usable(parsedSector)
    ? parsedSector
    : usable(safeJob.sector)
    ? String(safeJob.sector).trim()
    : usable(safeJob.vault)
    ? String(safeJob.vault).replace(/\s*Access Vault$/i, "").trim()
    : "Corporate & Global";

  // Prefer Company Name in the building row (fall back to sector when company is unavailable)
  const sector = company || rawSector;

  const location = usable(parsedLocation)
    ? parsedLocation
    : usable(safeJob.location)
    ? String(safeJob.location).trim()
    : usable(safeJob.work_mode)
    ? String(safeJob.work_mode).trim()
    : "Global / Remote";

  const experience = usable(parsedExperience)
    ? parsedExperience
    : usable(safeJob.experience)
    ? String(safeJob.experience).trim()
    : "Not Specified";

  const compensation = usable(parsedCompensation)
    ? parsedCompensation
    : usable(safeJob.salary)
    ? String(safeJob.salary).trim()
    : "Not Disclosed";

  const jobId = usable(parsedJobId)
    ? parsedJobId
    : usable(safeJob.code)
    ? String(safeJob.code).trim()
    : formatClientJobId(safeJob.vault, safeJob.created_at || new Date());

  const hasRightSidePost = usable(postText);
  const applyLine = parsedApplyLine
    ? parsedApplyLine
    : !hasRightSidePost && usable(safeJob.apply_contact)
    ? `Apply now: ${String(safeJob.apply_contact).trim()}`
    : "";

  let description;
  if (usable(customSummary)) {
    description = String(customSummary).trim();
  } else if (responsibilityItems.length > 0 || introLines.length > 0) {
    const parts = [];
    if (introLines.length > 0) {
      let intro = introLines[0].trim();
      if (!/[.!?]$/.test(intro)) intro += ".";
      parts.push(intro);
    }
    if (responsibilityItems.length === 1 && responsibilityLabel) {
      parts.push(`${responsibilityLabel}: ${responsibilityItems[0]}`);
    } else if (responsibilityItems.length > 0) {
      if (responsibilityLabel) {
        parts.push(`${responsibilityLabel}:`);
      }
      responsibilityItems.slice(0, 4).forEach((item) => {
        parts.push(`• ${item}`);
      });
    }
    description = parts.join("\n");
  } else if (!hasRightSidePost && usable(safeJob.other_details)) {
    description = String(safeJob.other_details).trim();
  } else {
    description = DEFAULT_DESCRIPTION;
  }

  return {
    title,
    sector,
    location,
    experience,
    compensation,
    jobId,
    description,
    applyLine: usable(customSummary) ? "" : applyLine,
  };
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function wrapText(ctx, text, maxWidth) {
  const paragraphs = String(text || "")
    .split(/\r?\n/)
    .map((p) => p.trim())
    .filter(Boolean);
  if (paragraphs.length === 0) return [];

  const lines = [];
  for (const para of paragraphs) {
    const words = para.split(/\s+/).filter(Boolean);
    if (words.length === 0) continue;
    let current = words[0];

    for (let i = 1; i < words.length; i += 1) {
      const test = `${current} ${words[i]}`;
      if (ctx.measureText(test).width <= maxWidth) {
        current = test;
      } else {
        lines.push(current);
        current = words[i];
      }
    }
    lines.push(current);
  }
  return lines;
}

function drawTrackedText(ctx, text, startX, y, targetWidth, stroke = false) {
  const chars = Array.from(text);
  if (chars.length <= 1) {
    ctx.fillText(text, startX, y);
    if (stroke) ctx.strokeText(text, startX, y);
    return;
  }
  const charWidths = chars.map((ch) => ctx.measureText(ch).width);
  const naturalWidth = charWidths.reduce((sum, w) => sum + w, 0);
  const extraPerGap = (targetWidth - naturalWidth) / (chars.length - 1);

  let cx = startX;
  chars.forEach((ch, idx) => {
    ctx.fillText(ch, cx, y);
    if (stroke) ctx.strokeText(ch, cx, y);
    cx += charWidths[idx] + extraPerGap;
  });
}

function drawRoundedPill(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function createGoldPillGradient(ctx, x0, y0, x1, y1) {
  const grad = ctx.createLinearGradient(x0, y0, x0, y1);
  grad.addColorStop(0, THEME.goldLight);
  grad.addColorStop(0.45, THEME.goldMid);
  grad.addColorStop(1, THEME.goldDeep);
  return grad;
}

function drawHeaderLogo(ctx, W, emblemImg, customLogoImg, topY = 24) {
  if (customLogoImg) {
    const maxW = 480;
    const maxH = 136;
    const scale = Math.min(maxW / customLogoImg.width, maxH / customLogoImg.height);
    const dw = Math.round(customLogoImg.width * scale);
    const dh = Math.round(customLogoImg.height * scale);
    ctx.drawImage(
      customLogoImg,
      Math.round((W - dw) / 2),
      Math.round(topY + (maxH - dh) / 2),
      dw,
      dh
    );
    return;
  }

  const emblemH = 124;
  const emblemW = emblemImg
    ? Math.round(emblemH * (emblemImg.width / emblemImg.height))
    : 126;
  const gap = 8;

  ctx.font = `700 56px ${SERIF}`;
  const gravitasW = ctx.measureText("GRAVITAS").width;

  const lockupW = emblemW + gap + gravitasW;
  const startX = (W - lockupW) / 2;
  const rightEdge = startX + lockupW;

  if (emblemImg) {
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(emblemImg, startX, topY, emblemW, emblemH);
    ctx.restore();
  }

  const textX = startX + emblemW + gap;
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";

  ctx.save();
  ctx.font = `700 56px ${SERIF}`;
  ctx.fillStyle = THEME.navyText;
  ctx.strokeStyle = THEME.navyText;
  ctx.lineWidth = 1.1;
  ctx.lineJoin = "round";
  ctx.fillText("GRAVITAS", textX, topY + 56);
  ctx.strokeText("GRAVITAS", textX, topY + 56);
  ctx.restore();

  ctx.save();
  ctx.font = `700 54px ${SERIF}`;
  ctx.fillStyle = THEME.goldStroke;
  ctx.strokeStyle = THEME.goldStroke;
  ctx.lineWidth = 1.0;
  ctx.lineJoin = "round";
  ctx.fillText("EDGE", textX, topY + 101);
  ctx.strokeText("EDGE", textX, topY + 101);
  const edgeW = ctx.measureText("EDGE").width;
  ctx.restore();

  const consX = textX + edgeW + 13;
  const consTargetW = Math.max(40, rightEdge - consX);
  ctx.save();
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = THEME.navyText;
  ctx.font = `800 17.5px ${SANS}`;
  drawTrackedText(ctx, "CONSULTING", consX, topY + 86, consTargetW);

  ctx.fillStyle = THEME.goldStroke;
  ctx.fillRect(consX, topY + 99, consTargetW, 2.5);
  ctx.restore();

  const taglineStart = startX + 3;
  const taglineWidth = rightEdge - taglineStart;
  ctx.save();
  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  ctx.fillStyle = THEME.navyText;
  ctx.font = `700 15.5px ${SANS}`;
  drawTrackedText(
    ctx,
    "GLOBAL OPPORTUNITIES. REAL CONNECTIONS.",
    taglineStart,
    topY + 134,
    taglineWidth
  );
  ctx.restore();
}

function drawBuildingIcon(ctx, x, y) {
  ctx.save();
  ctx.strokeStyle = THEME.goldStroke;
  ctx.lineWidth = 3.8;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";

  ctx.beginPath();
  ctx.roundRect(x + 4, y + 6, 30, 44, [3, 3, 0, 0]);
  ctx.stroke();

  ctx.beginPath();
  ctx.roundRect(x + 34, y + 20, 19, 30, [0, 3, 0, 0]);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(x + 11, y + 6);
  ctx.lineTo(x + 11, y + 1);
  ctx.lineTo(x + 27, y + 1);
  ctx.lineTo(x + 27, y + 6);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(x, y + 50);
  ctx.lineTo(x + 57, y + 50);
  ctx.stroke();

  ctx.fillStyle = THEME.goldStroke;
  for (let row = 0; row < 3; row += 1) {
    for (let col = 0; col < 2; col += 1) {
      ctx.beginPath();
      ctx.roundRect(x + 10 + col * 11.5, y + 13 + row * 9, 6.5, 5.2, 1);
      ctx.fill();
    }
  }
  ctx.beginPath();
  ctx.roundRect(x + 15.5, y + 40, 7, 10, [2, 2, 0, 0]);
  ctx.stroke();

  ctx.beginPath();
  ctx.roundRect(x + 40.5, y + 27, 6.5, 5.2, 1);
  ctx.roundRect(x + 40.5, y + 36, 6.5, 5.2, 1);
  ctx.fill();
  ctx.restore();
}

function drawPinIcon(ctx, cx, topY, color = THEME.goldStroke, scale = 1, lineWidth = 4.3) {
  ctx.save();
  ctx.translate(cx, topY);
  ctx.scale(scale, scale);
  ctx.strokeStyle = color;
  ctx.lineWidth = lineWidth / scale;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";

  ctx.beginPath();
  ctx.arc(0, 19, 16.5, Math.PI * 0.82, Math.PI * 0.18, false);
  ctx.quadraticCurveTo(13, 36, 0, 51);
  ctx.quadraticCurveTo(-13, 36, -14.5, 27.5);
  ctx.closePath();
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, 19, 6.8, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function drawBriefcaseIcon(ctx, cx, topY, color = THEME.goldStroke, scale = 1, lineWidth = 4.3) {
  ctx.save();
  ctx.translate(cx, topY);
  ctx.scale(scale, scale);
  ctx.strokeStyle = color;
  ctx.lineWidth = lineWidth / scale;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";

  ctx.beginPath();
  ctx.roundRect(-25, 14, 50, 35, 5.5);
  ctx.stroke();

  ctx.beginPath();
  ctx.roundRect(-10.5, 4, 21, 10, [4, 4, 0, 0]);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(-25, 28);
  ctx.quadraticCurveTo(0, 34, 25, 28);
  ctx.stroke();

  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(-4.5, 26, 9, 8.5, 2);
  ctx.fill();
  ctx.restore();
}

function drawCoinsIcon(
  ctx,
  cx,
  topY,
  color = THEME.goldStroke,
  fillBg = THEME.bandBg,
  scale = 1,
  lineWidth = 3.8,
  leftCount = 3,
  rightCount = 5
) {
  ctx.save();
  ctx.translate(cx, topY);
  ctx.scale(scale, scale);
  ctx.strokeStyle = color;
  ctx.lineWidth = lineWidth / scale;
  ctx.lineJoin = "round";

  const drawStack = (sx, bottomY, count, rx = 14.5, ry = 5.4, step = 8.2) => {
    for (let i = 0; i < count; i += 1) {
      const cy = bottomY - i * step;
      ctx.beginPath();
      ctx.ellipse(sx, cy, rx, ry, 0, 0, Math.PI * 2);
      ctx.fillStyle = fillBg;
      ctx.fill();
      ctx.stroke();
    }
  };

  drawStack(11, 42, rightCount);
  drawStack(-11, 46, leftCount);
  ctx.restore();
}

function drawGlobeIcon(ctx, cx, cy, r, color = "#FFFFFF", lineWidth = 2.2) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();

  ctx.beginPath();
  ctx.ellipse(cx, cy, r * 0.48, r, 0, 0, Math.PI * 2);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(cx - r, cy);
  ctx.lineTo(cx + r, cy);
  ctx.moveTo(cx - r * 0.85, cy - r * 0.45);
  ctx.lineTo(cx + r * 0.85, cy - r * 0.45);
  ctx.moveTo(cx - r * 0.85, cy + r * 0.45);
  ctx.lineTo(cx + r * 0.85, cy + r * 0.45);
  ctx.stroke();
  ctx.restore();
}

function drawStarFeatureIcon(ctx, cx, cy) {
  ctx.save();
  ctx.strokeStyle = THEME.navyText;
  ctx.lineWidth = 2.6;
  ctx.lineJoin = "round";
  const spikes = 5;
  const outerR = 16;
  const innerR = 7.2;
  ctx.beginPath();
  for (let i = 0; i < spikes * 2; i += 1) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = (i * Math.PI) / spikes - Math.PI / 2;
    const px = cx + Math.cos(angle) * r;
    const py = cy + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.stroke();
  ctx.restore();
}

function drawUserFeatureIcon(ctx, cx, cy) {
  ctx.save();
  ctx.strokeStyle = THEME.navyText;
  ctx.lineWidth = 2.6;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.arc(cx, cy - 5.5, 6.2, 0, Math.PI * 2);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy + 14.5, 11.5, Math.PI * 1.15, Math.PI * 1.85);
  ctx.stroke();
  ctx.restore();
}

function drawRefreshFeatureIcon(ctx, cx, cy) {
  ctx.save();
  ctx.strokeStyle = THEME.navyText;
  ctx.lineWidth = 2.8;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.arc(cx, cy, 12.5, -Math.PI * 0.2, Math.PI * 1.45);
  ctx.stroke();

  // Arrowhead at end of arc
  const ax = cx + Math.cos(-Math.PI * 0.2) * 12.5;
  const ay = cy + Math.sin(-Math.PI * 0.2) * 12.5;
  ctx.beginPath();
  ctx.moveTo(ax - 7, ay - 2);
  ctx.lineTo(ax, ay + 1);
  ctx.lineTo(ax + 3, ay - 6);
  ctx.stroke();
  ctx.restore();
}

function drawCtaPill(ctx, W, ctaY, ctaW = 638, ctaH = 78, fontSize = 39) {
  const ctaX = (W - ctaW) / 2;

  ctx.save();
  ctx.shadowColor = "rgba(180, 130, 40, 0.16)";
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 3;
  ctx.fillStyle = createGoldPillGradient(ctx, ctaX, ctaY, ctaX + ctaW, ctaY + ctaH);
  drawRoundedPill(ctx, ctaX, ctaY, ctaW, ctaH, ctaH / 2);
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.strokeStyle = "rgba(255, 250, 232, 0.78)";
  ctx.lineWidth = 1.5;
  drawRoundedPill(ctx, ctaX + 1, ctaY + 1, ctaW - 2, ctaH - 2, ctaH / 2 - 1);
  ctx.stroke();
  ctx.restore();

  const ctaLabel = "Explore Free Preview";
  ctx.font = `800 ${fontSize}px ${HEADING_FONT}`;
  const ctaTextW = ctx.measureText(ctaLabel).width;
  const arrowR = Math.round(ctaH * 0.29);
  const ctaGap = 22;
  const ctaGroupW = ctaTextW + ctaGap + arrowR * 2;
  const ctaStartX = (W - ctaGroupW) / 2;
  const ctaCenterY = ctaY + ctaH / 2 + 1;

  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillStyle = THEME.navyText;
  ctx.fillText(ctaLabel, ctaStartX, ctaCenterY);

  const arrowCx = ctaStartX + ctaTextW + ctaGap + arrowR;
  ctx.save();
  ctx.strokeStyle = THEME.navyText;
  ctx.lineWidth = 3.2;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.arc(arrowCx, ctaCenterY - 1, arrowR, 0, Math.PI * 2);
  ctx.stroke();

  ctx.lineWidth = 3.6;
  ctx.beginPath();
  ctx.moveTo(arrowCx - 5, ctaCenterY - 9);
  ctx.lineTo(arrowCx + 6, ctaCenterY - 1);
  ctx.lineTo(arrowCx - 5, ctaCenterY + 7);
  ctx.stroke();
  ctx.restore();
}

function drawBottomWaveFooter(ctx, W, H, compact = false) {
  ctx.save();

  if (compact) {
    // Instagram/Facebook bottom wave matching reference image silhouette cleanly without touching CTA pill
    const swooshGrad = ctx.createLinearGradient(700, H - 64, W, H - 160);
    swooshGrad.addColorStop(0, "#D39833");
    swooshGrad.addColorStop(0.55, "#F4CE79");
    swooshGrad.addColorStop(1, "#DFA23C");

    ctx.fillStyle = swooshGrad;
    ctx.beginPath();
    ctx.moveTo(640, H - 72);
    ctx.bezierCurveTo(840, H - 66, 975, H - 98, W, H - 160);
    ctx.lineTo(W, H - 124);
    ctx.bezierCurveTo(965, H - 74, 835, H - 52, 640, H - 58);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = THEME.navy;
    ctx.beginPath();
    ctx.moveTo(0, H - 56);
    ctx.bezierCurveTo(185, H - 102, 430, H - 64, 740, H - 66);
    ctx.bezierCurveTo(915, H - 68, 1015, H - 94, W, H - 136);
    ctx.lineTo(W, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fill();

    const textY = H - 33;
    ctx.textBaseline = "middle";
    ctx.textAlign = "left";

    const siteText = "gravitasedgeconsulting.com";
    const disclaimerText = "Not the hiring employer.";

    ctx.font = `500 24px ${SANS}`;
    const siteW = ctx.measureText(siteText).width;
    ctx.font = `italic 500 24px ${SANS}`;
    const discW = ctx.measureText(disclaimerText).width;

    const iconW = 34;
    const gap1 = 13;
    const gapPipe = 34;
    const totalW = iconW + gap1 + siteW + gapPipe * 2 + 2 + discW;
    let x = (W - totalW) / 2;

    drawGlobeIcon(ctx, x + 16.5, textY, 16.5);
    x += iconW + gap1;

    ctx.fillStyle = "#FFFFFF";
    ctx.font = `500 24px ${SANS}`;
    ctx.fillText(siteText, x, textY);
    x += siteW + gapPipe;

    ctx.fillStyle = "rgba(255, 255, 255, 0.65)";
    ctx.fillRect(x, textY - 15, 2.2, 30);
    x += 2.2 + gapPipe;

    ctx.fillStyle = "#FFFFFF";
    ctx.font = `italic 500 24px ${SANS}`;
    ctx.fillText(disclaimerText, x, textY);

    ctx.restore();
    return;
  }

  const swooshLift = 172;
  const navyRight = 148;
  const navyLeft = 72;
  const navyMid = 82;

  const swooshGrad = ctx.createLinearGradient(680, H - 70, W, H - swooshLift);
  swooshGrad.addColorStop(0, "#D39833");
  swooshGrad.addColorStop(0.55, "#F4CE79");
  swooshGrad.addColorStop(1, "#DFA23C");

  ctx.fillStyle = swooshGrad;
  ctx.beginPath();
  ctx.moveTo(640, H - navyMid);
  ctx.bezierCurveTo(845, H - (navyMid - 6), 975, H - (navyRight - 22), W, H - swooshLift);
  ctx.lineTo(W, H - (navyRight - 14));
  ctx.bezierCurveTo(965, H - (navyMid - 2), 835, H - (navyMid - 26), 640, H - (navyMid - 20));
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = THEME.navy;
  ctx.beginPath();
  ctx.moveTo(0, H - navyLeft);
  ctx.bezierCurveTo(190, H - (navyLeft + 46), 460, H - navyMid, 760, H - navyMid);
  ctx.bezierCurveTo(920, H - navyMid, 1020, H - (navyRight - 42), W, H - navyRight);
  ctx.lineTo(W, H);
  ctx.lineTo(0, H);
  ctx.closePath();
  ctx.fill();

  const textY = H - 42;
  ctx.textBaseline = "middle";
  ctx.textAlign = "left";

  const siteText = "gravitasedgeconsulting.com";
  const disclaimerText = "Not the hiring employer.";

  ctx.font = `500 25px ${SANS}`;
  const siteW = ctx.measureText(siteText).width;
  ctx.font = `italic 500 25px ${SANS}`;
  const discW = ctx.measureText(disclaimerText).width;

  const iconW = 34;
  const gap1 = 14;
  const gapPipe = 36;
  const totalW = iconW + gap1 + siteW + gapPipe * 2 + 2 + discW;
  let x = (W - totalW) / 2;

  drawGlobeIcon(ctx, x + 17, textY, 17);
  x += iconW + gap1;

  ctx.fillStyle = "#FFFFFF";
  ctx.font = `500 25px ${SANS}`;
  ctx.fillText(siteText, x, textY);
  x += siteW + gapPipe;

  ctx.fillStyle = "rgba(255, 255, 255, 0.65)";
  ctx.fillRect(x, textY - 16, 2.2, 32);
  x += 2.2 + gapPipe;

  ctx.fillStyle = "#FFFFFF";
  ctx.font = `italic 500 25px ${SANS}`;
  ctx.fillText(disclaimerText, x, textY);

  ctx.restore();
}

const hasLeadingLabel = (text) => {
  if (!text || text.startsWith("•")) return false;
  const colonIdx = text.indexOf(":");
  return colonIdx > 1 && colonIdx <= 36;
};

function wrapStructuredText(ctx, text, maxWidth) {
  const paragraphs = String(text || "")
    .split(/\r?\n/)
    .map((p) => p.trim())
    .filter(Boolean);
  if (paragraphs.length === 0) return [];

  const rows = [];
  for (const para of paragraphs) {
    const isBullet = para.startsWith("• ");
    const indent = isBullet ? ctx.measureText("• ").width : 0;
    const words = para.split(/\s+/).filter(Boolean);
    if (words.length === 0) continue;

    let current = isBullet && words.length > 1 ? `• ${words[1]}` : words[0];
    let isFirst = true;
    const startIdx = isBullet && words.length > 1 ? 2 : 1;

    for (let i = startIdx; i < words.length; i += 1) {
      const test = `${current} ${words[i]}`;
      const limitW = isFirst ? maxWidth : Math.max(80, maxWidth - indent);
      if (ctx.measureText(test).width <= limitW) {
        current = test;
      } else {
        rows.push({
          text: current,
          indentX: isFirst ? 0 : indent,
          isLabelFirstLine: isFirst && hasLeadingLabel(para),
        });
        current = words[i];
        isFirst = false;
      }
    }
    rows.push({
      text: current,
      indentX: isFirst ? 0 : indent,
      isLabelFirstLine: isFirst && hasLeadingLabel(para),
    });
  }
  return rows;
}

/**
 * Renders the left-gold-bar description callout with clean structured bullets,
 * bold section headings, and any `Apply now: ...` line on its own separate point.
 */
function drawDescriptionBlock(
  ctx,
  {
    description,
    applyLine = "",
    barX,
    barW = 8,
    descX,
    descMaxW,
    descZoneTop,
    descZoneH,
    baseFontSize = 26,
    minBarHeight = 64,
  }
) {
  const sizes = [
    baseFontSize,
    baseFontSize - 2.5,
    baseFontSize - 4.5,
    baseFontSize - 6.5,
    Math.max(17, baseFontSize - 8.5),
  ];

  let chosenSize = sizes[sizes.length - 1];
  let descRows = [];
  let applyRows = [];
  let lineH = 26;
  let applyGap = 0;

  for (let i = 0; i < sizes.length; i += 1) {
    const fs = sizes[i];
    ctx.font = `600 ${fs}px ${SANS}`;
    const dRows = wrapStructuredText(ctx, description, descMaxW);
    const aRows = applyLine ? wrapStructuredText(ctx, applyLine, descMaxW) : [];
    const lh = Math.round(fs * 1.34);
    const gap = dRows.length > 0 && aRows.length > 0 ? 7 : 0;
    const totalH = (dRows.length + aRows.length) * lh + gap;

    chosenSize = fs;
    descRows = dRows;
    applyRows = aRows;
    lineH = lh;
    applyGap = gap;

    if (totalH <= descZoneH) break;
  }

  const maxTotalLines = Math.max(2, Math.floor((descZoneH - applyGap) / lineH));
  if (descRows.length + applyRows.length > maxTotalLines) {
    const keepApply = Math.min(applyRows.length, 2);
    const keepDesc = Math.max(1, maxTotalLines - keepApply);
    descRows = descRows.slice(0, keepDesc);
    applyRows = applyRows.slice(0, keepApply);
  }

  const contentH = (descRows.length + applyRows.length) * lineH + applyGap;
  const blockH = Math.max(contentH, minBarHeight);
  const topY = descZoneTop + Math.max(0, (descZoneH - blockH) / 2);

  ctx.fillStyle = THEME.goldStroke;
  drawRoundedPill(ctx, barX, topY + 2, barW, Math.max(blockH - 4, 38), barW / 2);
  ctx.fill();

  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  let dy = topY;

  const drawLabelOrPlainRow = (row, allowBoldPrefix, isApplyRow = false) => {
    const x = descX + row.indentX;
    const maxW = Math.max(40, descMaxW - row.indentX);
    if (allowBoldPrefix || isApplyRow) {
      const colonIdx = row.text.indexOf(":");
      const qIdx = row.text.indexOf("?");
      let splitIdx = -1;
      if (colonIdx > 1 && colonIdx <= 36) {
        splitIdx = colonIdx + 1;
      } else if (isApplyRow && qIdx > 1 && qIdx <= 32) {
        splitIdx = qIdx + 1;
      }

      if (splitIdx > 0) {
        const prefix = row.text.slice(0, splitIdx);
        const rest = row.text.slice(splitIdx);

        ctx.font = `800 ${chosenSize}px ${SANS}`;
        ctx.fillStyle = THEME.navy;
        ctx.fillText(prefix, x, dy, maxW);

        if (rest) {
          const prefixW = ctx.measureText(prefix).width;
          ctx.font = `600 ${chosenSize}px ${SANS}`;
          ctx.fillStyle = THEME.navyText;
          ctx.fillText(rest, x + prefixW, dy, Math.max(40, maxW - prefixW));
        }
        return;
      }
    }
    ctx.font = `${isApplyRow ? 700 : 600} ${chosenSize}px ${SANS}`;
    ctx.fillStyle = THEME.navyText;
    ctx.fillText(row.text, x, dy, maxW);
  };

  descRows.forEach((row) => {
    drawLabelOrPlainRow(row, row.isLabelFirstLine, false);
    dy += lineH;
  });

  if (applyRows.length > 0) {
    dy += applyGap;
    applyRows.forEach((row, idx) => {
      drawLabelOrPlainRow(row, false, idx === 0);
      dy += lineH;
    });
  }
}

/**
 * Renders the LinkedIn static poster template (1200 x 1200, 1:1).
 */
function renderLinkedInPoster(ctx, data, emblemImg, customLogoImg) {
  const W = 1200;
  const H = 1200;

  ctx.fillStyle = THEME.bgTop;
  ctx.fillRect(0, 0, W, H);

  drawHeaderLogo(ctx, W, emblemImg, customLogoImg, 26);

  // Top Pill Badge
  const badgeW = 710;
  const badgeH = 64;
  const badgeX = (W - badgeW) / 2;
  const badgeY = 208;

  ctx.save();
  ctx.shadowColor = "rgba(180, 130, 40, 0.14)";
  ctx.shadowBlur = 8;
  ctx.shadowOffsetY = 3;
  ctx.fillStyle = createGoldPillGradient(ctx, badgeX, badgeY, badgeX + badgeW, badgeY + badgeH);
  drawRoundedPill(ctx, badgeX, badgeY, badgeW, badgeH, badgeH / 2);
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.strokeStyle = "rgba(255, 250, 232, 0.75)";
  ctx.lineWidth = 1.5;
  drawRoundedPill(ctx, badgeX + 1, badgeY + 1, badgeW - 2, badgeH - 2, badgeH / 2 - 1);
  ctx.stroke();
  ctx.restore();

  ctx.save();
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillStyle = THEME.navyText;
  ctx.font = `700 27.5px ${HEADING_FONT}`;
  const badgeInnerW = 604;
  drawTrackedText(
    ctx,
    "CURATED CAREER OPPORTUNITY",
    (W - badgeInnerW) / 2,
    badgeY + badgeH / 2 + 1,
    badgeInnerW
  );
  ctx.restore();

  // Opportunity Title (centered)
  let titleSize = 78;
  ctx.font = `800 ${titleSize}px ${HEADING_FONT}`;
  let titleLines = wrapText(ctx, data.title, W - 120);
  if (titleLines.length > 1) {
    titleSize = 58;
    ctx.font = `800 ${titleSize}px ${HEADING_FONT}`;
    titleLines = wrapText(ctx, data.title, W - 120);
  }
  if (titleLines.length > 2) {
    titleSize = 46;
    ctx.font = `800 ${titleSize}px ${HEADING_FONT}`;
    titleLines = wrapText(ctx, data.title, W - 120).slice(0, 2);
  }

  const titleLineH = Math.round(titleSize * 1.14);
  const titleBlockH = titleLines.length * titleLineH;
  const titleZoneTop = 296;
  const titleZoneH = 122;
  let ty = titleZoneTop + Math.max(0, (titleZoneH - titleBlockH) / 2) + titleLineH / 2;

  ctx.fillStyle = THEME.navyText;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  titleLines.forEach((line) => {
    ctx.fillText(line, W / 2, ty, W - 120);
    ty += titleLineH;
  });

  // Industry / Sector Row (left-aligned)
  const sectorY = 434;
  const sectorStartX = 110;
  const sectorIconW = 57;
  const sectorGap = 24;
  const sectorTextStartX = sectorStartX + sectorIconW + sectorGap + 3 + sectorGap;
  const maxSectorW = W - sectorTextStartX - 100;

  let sectorFontSize = 38;
  ctx.font = `700 ${sectorFontSize}px ${HEADING_FONT}`;
  if (ctx.measureText(data.sector).width > maxSectorW) {
    sectorFontSize = 30;
    ctx.font = `700 ${sectorFontSize}px ${HEADING_FONT}`;
  }

  let sx = sectorStartX;
  drawBuildingIcon(ctx, sx, sectorY);
  sx += sectorIconW + sectorGap;

  ctx.fillStyle = THEME.goldStroke;
  ctx.fillRect(sx, sectorY + 2, 2.8, 48);
  sx += 3 + sectorGap;

  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillStyle = THEME.navyText;
  ctx.fillText(data.sector, sx, sectorY + 26, maxSectorW);

  // 3-Column Details Band
  const bandY = 510;
  const bandH = 188;

  ctx.fillStyle = THEME.bandBg;
  ctx.fillRect(0, bandY, W, bandH);
  ctx.fillStyle = THEME.bandBorder;
  ctx.fillRect(0, bandY, W, 1.5);
  ctx.fillRect(0, bandY + bandH, W, 1.5);

  const colW = W / 3;
  ctx.fillStyle = THEME.goldStroke;
  ctx.fillRect(colW, bandY + 20, 2.5, bandH - 40);
  ctx.fillRect(colW * 2, bandY + 20, 2.5, bandH - 40);

  const metaCols = [
    { label: "Location", value: data.location, drawIcon: drawPinIcon },
    { label: "Experience", value: data.experience, drawIcon: drawBriefcaseIcon },
    { label: "Compensation", value: data.compensation, drawIcon: drawCoinsIcon },
  ];

  metaCols.forEach((col, idx) => {
    const colCx = colW * idx + colW / 2;
    col.drawIcon(ctx, colCx, bandY + 14);

    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.fillStyle = THEME.navyText;
    ctx.font = `700 25.5px ${SANS}`;
    ctx.fillText(col.label, colCx, bandY + 78);

    let valSize = 29;
    ctx.font = `800 ${valSize}px ${HEADING_FONT}`;
    let valLines = wrapText(ctx, col.value, colW - 48);
    if (valLines.length > 2) {
      valSize = 23;
      ctx.font = `800 ${valSize}px ${HEADING_FONT}`;
      valLines = wrapText(ctx, col.value, colW - 44).slice(0, 2);
    }

    ctx.fillStyle = THEME.navyText;
    let vy = bandY + 114;
    valLines.forEach((line) => {
      ctx.fillText(line, colCx, vy, colW - 40);
      vy += Math.round(valSize * 1.2);
    });
  });

  // Job ID Divider Row
  const jobIdY = 732;
  const jobIdLabel = `Job ID: ${data.jobId}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = THEME.navyText;
  ctx.font = `800 33px ${HEADING_FONT}`;
  const jobIdW = ctx.measureText(jobIdLabel).width;
  ctx.fillText(jobIdLabel, W / 2, jobIdY);

  const barH = 5.5;
  const lineStartL = 148;
  const lineEndL = W / 2 - jobIdW / 2 - 36;
  const lineStartR = W / 2 + jobIdW / 2 + 36;
  const lineEndR = W - 148;

  ctx.fillStyle = THEME.goldStroke;
  if (lineEndL > lineStartL) {
    drawRoundedPill(ctx, lineStartL, jobIdY - barH / 2, lineEndL - lineStartL, barH, barH / 2);
    ctx.fill();
  }
  if (lineEndR > lineStartR) {
    drawRoundedPill(ctx, lineStartR, jobIdY - barH / 2, lineEndR - lineStartR, barH, barH / 2);
    ctx.fill();
  }

  // Left-Gold-Bar Description Callout (with Apply now on its own separate line)
  drawDescriptionBlock(ctx, {
    description: data.description,
    applyLine: data.applyLine,
    barX: 96,
    barW: 8,
    descX: 128,
    descMaxW: W - 128 - 92,
    descZoneTop: 766,
    descZoneH: 192,
    baseFontSize: 26,
    minBarHeight: 74,
  });

  drawCtaPill(ctx, W, 1002, 668, 78, 39);
  drawBottomWaveFooter(ctx, W, H, false);
}

/**
 * Renders the Instagram & Facebook static poster template (1080 x 1350, 4:5)
 * matching the client specification and reference layout.
 */
function renderInstagramPoster(ctx, data, emblemImg, customLogoImg) {
  const W = 1080;
  const H = 1350;

  ctx.fillStyle = THEME.bgTop;
  ctx.fillRect(0, 0, W, H);

  // 1. Header Logo
  drawHeaderLogo(ctx, W, emblemImg, customLogoImg, 24);

  // 2. 4-Feature Highlights Strip
  const featY = 204;
  const featColW = (W - 72) / 4;
  const featStartX = 36;
  const features = [
    { lines: ["Quality", "Opportunities"], drawIcon: drawStarFeatureIcon },
    { lines: ["Direct", "Contacts"], drawIcon: drawUserFeatureIcon },
    {
      lines: ["Across", "Global Markets"],
      drawIcon: (c, x, y) => drawGlobeIcon(c, x, y, 15, THEME.navyText, 2.4),
    },
    { lines: ["Regularly", "Updated"], drawIcon: drawRefreshFeatureIcon },
  ];

  features.forEach((feat, idx) => {
    const cx = featStartX + featColW * idx + featColW / 2;
    const circleY = featY + 28;

    ctx.save();
    ctx.fillStyle = THEME.goldCircleBg;
    ctx.beginPath();
    ctx.arc(cx, circleY, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    feat.drawIcon(ctx, cx, circleY);

    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.fillStyle = THEME.navyText;
    ctx.font = `700 21px ${SANS}`;
    feat.lines.forEach((line, lIdx) => {
      ctx.fillText(line, cx, featY + 66 + lIdx * 25);
    });

    if (idx < 3) {
      const divX = featStartX + featColW * (idx + 1);
      ctx.fillStyle = THEME.goldStroke;
      ctx.fillRect(divX, featY + 20, 2, 80);
    }
  });

  // 3. Left-Aligned Bold Eyebrow + Thick Gold Underline
  const leftMargin = 74;
  ctx.save();
  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  ctx.fillStyle = "#C48E2B";
  ctx.strokeStyle = "#C48E2B";
  ctx.lineWidth = 0.65;
  ctx.lineJoin = "round";
  ctx.font = `800 28px ${HEADING_FONT}`;
  drawTrackedText(ctx, "CURATED CAREER OPPORTUNITY", leftMargin, 346, 660, true);

  ctx.fillStyle = THEME.goldStroke;
  drawRoundedPill(ctx, leftMargin, 384, 178, 6, 3);
  ctx.fill();
  ctx.restore();

  // 4. Left-Aligned Opportunity Title
  let titleSize = 70;
  ctx.font = `800 ${titleSize}px ${HEADING_FONT}`;
  let titleLines = wrapText(ctx, data.title, W - leftMargin * 2);
  if (titleLines.length > 1) {
    titleSize = 50;
    ctx.font = `800 ${titleSize}px ${HEADING_FONT}`;
    titleLines = wrapText(ctx, data.title, W - leftMargin * 2);
  }
  if (titleLines.length > 2) {
    titleSize = 42;
    ctx.font = `800 ${titleSize}px ${HEADING_FONT}`;
    titleLines = wrapText(ctx, data.title, W - leftMargin * 2).slice(0, 2);
  }

  const titleLineH = Math.round(titleSize * 1.14);
  const titleZoneTop = 402;
  const titleZoneH = 100;
  let ty =
    titleZoneTop +
    Math.max(0, (titleZoneH - titleLines.length * titleLineH) / 2) +
    titleLineH / 2;

  ctx.fillStyle = THEME.navyText;
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  titleLines.forEach((line) => {
    ctx.fillText(line, leftMargin, ty, W - leftMargin * 2);
    ty += titleLineH;
  });

  // 5. Left-Aligned Industry / Sector Row
  const sectorY = 514;
  const sectorIconW = 57;
  const sectorGap = 22;
  const sectorTextStartX = leftMargin + sectorIconW + sectorGap + 3 + sectorGap;
  const maxSectorW = W - sectorTextStartX - 70;

  let sectorFontSize = 36;
  ctx.font = `700 ${sectorFontSize}px ${HEADING_FONT}`;
  if (ctx.measureText(data.sector).width > maxSectorW) {
    sectorFontSize = 28;
    ctx.font = `700 ${sectorFontSize}px ${HEADING_FONT}`;
  }

  let sx = leftMargin;
  drawBuildingIcon(ctx, sx, sectorY);
  sx += sectorIconW + sectorGap;

  ctx.fillStyle = THEME.goldStroke;
  ctx.fillRect(sx, sectorY + 2, 2.8, 46);
  sx += 3 + sectorGap;

  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillStyle = THEME.navyText;
  ctx.fillText(data.sector, sx, sectorY + 26, maxSectorW);

  // 6. Signature Curved Dark Navy Wave Band + Gold Top-Right Swoosh + Rounded Info Card
  ctx.save();
  const bandSwoosh = ctx.createLinearGradient(420, 628, W, 554);
  bandSwoosh.addColorStop(0, "#D39833");
  bandSwoosh.addColorStop(0.55, "#F2CA74");
  bandSwoosh.addColorStop(1, "#DFA23C");

  ctx.fillStyle = bandSwoosh;
  ctx.beginPath();
  ctx.moveTo(410, 628);
  ctx.bezierCurveTo(640, 630, 880, 606, W, 554);
  ctx.lineTo(W, 590);
  ctx.bezierCurveTo(880, 626, 640, 642, 410, 636);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = THEME.navy;
  ctx.beginPath();
  ctx.moveTo(0, 640);
  ctx.bezierCurveTo(150, 596, 330, 624, 530, 626);
  ctx.bezierCurveTo(750, 628, 930, 612, W, 574);
  ctx.lineTo(W, 878);
  ctx.bezierCurveTo(1035, 906, 975, 912, 840, 912);
  ctx.bezierCurveTo(540, 910, 220, 910, 130, 916);
  ctx.bezierCurveTo(75, 920, 35, 930, 0, 946);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Inner rounded-rectangle card centered cleanly inside the navy wave
  const cardX = 58;
  const cardY = 644;
  const cardW = W - 116;
  const cardH = 248;
  const iconGold = "#F1C258";

  ctx.save();
  ctx.strokeStyle = "rgba(255, 255, 255, 0.56)";
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(cardX, cardY, cardW, cardH, 26);
  ctx.stroke();

  const midDivY = cardY + 122;
  ctx.fillStyle = "rgba(255, 255, 255, 0.44)";
  ctx.fillRect(cardX + 54, midDivY, cardW - 108, 1.5);

  const splitX = cardX + Math.round(cardW * 0.49);
  ctx.fillStyle = iconGold;
  ctx.fillRect(splitX, cardY + 26, 2.8, 72);

  // Top-left: LOCATION
  const locIconX = cardX + 98;
  const locTextX = cardX + 162;
  drawPinIcon(ctx, locIconX, cardY + 28, iconGold, 1.2, 5.2);
  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  ctx.fillStyle = "rgba(255, 255, 255, 0.90)";
  ctx.font = `600 19.5px ${SANS}`;
  ctx.fillText("LOCATION", locTextX, cardY + 26);

  let locSize = 29;
  ctx.font = `800 ${locSize}px ${HEADING_FONT}`;
  const locMaxW = splitX - locTextX - 24;
  if (ctx.measureText(data.location).width > locMaxW) {
    locSize = 23;
    ctx.font = `800 ${locSize}px ${HEADING_FONT}`;
  }
  ctx.fillStyle = "#FFFFFF";
  ctx.fillText(data.location, locTextX, cardY + 56, locMaxW);

  // Top-right: EXPERIENCE
  const expIconX = splitX + 74;
  const expTextX = splitX + 140;
  drawBriefcaseIcon(ctx, expIconX, cardY + 28, iconGold, 1.2, 5.2);
  ctx.fillStyle = "rgba(255, 255, 255, 0.90)";
  ctx.font = `600 19.5px ${SANS}`;
  ctx.fillText("EXPERIENCE", expTextX, cardY + 26);

  let expSize = 29;
  ctx.font = `800 ${expSize}px ${HEADING_FONT}`;
  const expMaxW = cardX + cardW - expTextX - 36;
  if (ctx.measureText(data.experience).width > expMaxW) {
    expSize = 23;
    ctx.font = `800 ${expSize}px ${HEADING_FONT}`;
  }
  ctx.fillStyle = "#FFFFFF";
  ctx.fillText(data.experience, expTextX, cardY + 56, expMaxW);

  // Bottom full-width row: COMPENSATION (MONTHLY / CTC)
  const compIconX = cardX + 178;
  const compTextX = cardX + 252;
  drawCoinsIcon(
    ctx,
    compIconX,
    midDivY + 28,
    iconGold,
    THEME.navy,
    1.24,
    4.6,
    4,
    5
  );
  ctx.fillStyle = "rgba(255, 255, 255, 0.90)";
  ctx.font = `600 19.5px ${SANS}`;
  ctx.fillText("COMPENSATION (MONTHLY / CTC)", compTextX, midDivY + 24);

  let compSize = 33;
  ctx.font = `800 ${compSize}px ${HEADING_FONT}`;
  const compMaxW = cardX + cardW - compTextX - 42;
  if (ctx.measureText(data.compensation).width > compMaxW) {
    compSize = 25.5;
    ctx.font = `800 ${compSize}px ${HEADING_FONT}`;
  }
  ctx.fillStyle = "#FFFFFF";
  ctx.fillText(data.compensation, compTextX, midDivY + 56, compMaxW);
  ctx.restore();

  // 7. Left-Gold-Bar Description Callout (with Apply now on its own separate line)
  drawDescriptionBlock(ctx, {
    description: data.description,
    applyLine: data.applyLine,
    barX: 76,
    barW: 8,
    descX: 108,
    descMaxW: W - 108 - 72,
    descZoneTop: 936,
    descZoneH: 158,
    baseFontSize: 24.5,
    minBarHeight: 44,
  });

  // 8. Job ID Divider Row
  const jobIdY = 1114;
  const jobIdLabel = `Job ID: ${data.jobId}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = THEME.navyText;
  ctx.font = `800 31px ${HEADING_FONT}`;
  const jobIdW = ctx.measureText(jobIdLabel).width;
  ctx.fillText(jobIdLabel, W / 2, jobIdY);

  const barH = 5.5;
  const lineStartL = 132;
  const lineEndL = W / 2 - jobIdW / 2 - 32;
  const lineStartR = W / 2 + jobIdW / 2 + 32;
  const lineEndR = W - 132;

  ctx.fillStyle = THEME.goldStroke;
  if (lineEndL > lineStartL) {
    drawRoundedPill(ctx, lineStartL, jobIdY - barH / 2, lineEndL - lineStartL, barH, barH / 2);
    ctx.fill();
  }
  if (lineEndR > lineStartR) {
    drawRoundedPill(ctx, lineStartR, jobIdY - barH / 2, lineEndR - lineStartR, barH, barH / 2);
    ctx.fill();
  }

  // 9. Explore Free Preview CTA Pill (cleanly clear above the bottom wave)
  drawCtaPill(ctx, W, 1148, 636, 72, 36);

  // 10. Bottom Wave Footer
  drawBottomWaveFooter(ctx, W, H, true);
}

async function renderStaticPosterCanvas({
  job,
  platform = "linkedin",
  postText = "",
  customSummary = "",
  logoUrl = "",
}) {
  const data = parseGeneratedContentToStaticTemplate(job, postText, customSummary);
  const isInstagram = String(platform).toLowerCase() === "instagram";
  const W = isInstagram ? 1080 : 1200;
  const H = isInstagram ? 1350 : 1200;

  try {
    await Promise.all([
      document.fonts?.load(`600 28px "Inter"`),
      document.fonts?.load(`700 28px "Inter"`),
      document.fonts?.load(`700 28px "Montserrat"`),
      document.fonts?.load(`800 39px "Montserrat"`),
      document.fonts?.load(`800 76px "Montserrat"`),
      document.fonts?.ready,
    ]);
  } catch {
    /* ignore font readiness errors */
  }

  let emblemImg = null;
  let customLogoImg = null;
  await Promise.all([
    !logoUrl
      ? loadImage(gravitasGEmblemUrl)
          .then((img) => {
            emblemImg = img;
          })
          .catch(() => {})
      : Promise.resolve(),
    logoUrl
      ? loadImage(logoUrl)
          .then((img) => {
            customLogoImg = img;
          })
          .catch(() => {})
      : Promise.resolve(),
  ]);

  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");

  if (isInstagram) {
    renderInstagramPoster(ctx, data, emblemImg, customLogoImg);
  } else {
    renderLinkedInPoster(ctx, data, emblemImg, customLogoImg);
  }

  return { canvas, title: data.title };
}

/**
 * Generates a PNG Data URL for preview lightbox or download from the static poster template.
 */
export async function renderAiPosterWithLogoDataUrl(posterInput, logoUrl = "") {
  const payload =
    posterInput && typeof posterInput === "object"
      ? posterInput
      : { job: null, platform: "linkedin", postText: "", customSummary: "" };

  const { canvas } = await renderStaticPosterCanvas({
    job: payload.job,
    platform: payload.platform || "linkedin",
    postText: payload.postText || "",
    customSummary: payload.customSummary || "",
    logoUrl: payload.logoUrl ?? logoUrl,
  });
  return canvas.toDataURL("image/png");
}

/**
 * Downloads the rendered static poster template as a high-res PNG.
 */
export async function downloadAiPosterPng({
  job,
  platform = "linkedin",
  postText = "",
  customSummary = "",
  logoUrl = "",
  fileSlug,
}) {
  const { canvas, title } = await renderStaticPosterCanvas({
    job,
    platform,
    postText,
    customSummary,
    logoUrl,
  });

  const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
  if (!blob) return false;

  const cleanSlug =
    String(fileSlug || job?.code || title || "job-poster")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "job-poster";
  const platSlug = String(platform).toLowerCase() === "instagram" ? "instagram-fb" : "linkedin";

  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = objectUrl;
  link.download = `${cleanSlug}-${platSlug}-poster.png`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(objectUrl);
  return true;
}
