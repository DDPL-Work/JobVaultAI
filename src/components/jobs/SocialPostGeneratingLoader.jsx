import { useEffect, useRef } from "react";
import gsap from "gsap";

/**
 * Clean, theme-matched AI content generation loader for AI Social Post Generator modal.
 */
export default function SocialPostGeneratingLoader() {
  const stageRef = useRef(null);
  const robotRef = useRef(null);
  const shadowRef = useRef(null);
  const eyesRef = useRef(null);
  const antennaRef = useRef(null);
  const sparkleRef = useRef(null);
  const orbitArcRef = useRef(null);
  const postCardRef = useRef(null);
  const leftArmRef = useRef(null);
  const rightArmRef = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Gentle levitation for robot & laptop
      gsap.to(robotRef.current, {
        y: -5,
        duration: 1.9,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });

      // Breathing floor shadow
      gsap.to(shadowRef.current, {
        scaleX: 0.86,
        opacity: 0.22,
        duration: 1.9,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });

      // Single clean golden loader ring rotation
      gsap.to(orbitArcRef.current, {
        rotation: 360,
        duration: 3.2,
        repeat: -1,
        ease: "none",
        transformOrigin: "center center",
      });

      // Antenna beacon pulse
      gsap.to(antennaRef.current, {
        scale: 1.3,
        opacity: 0.65,
        duration: 0.85,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
        transformOrigin: "center center",
      });

      // Laptop AI sparkle pulse
      gsap.to(sparkleRef.current, {
        scale: 1.18,
        opacity: 1,
        duration: 0.9,
        repeat: -1,
        yoyo: true,
        ease: "power1.inOut",
        transformOrigin: "center center",
      });

      // Friendly eye blink cycle
      const blinkTl = gsap.timeline({ repeat: -1, repeatDelay: 2.4 });
      blinkTl
        .to(eyesRef.current, { scaleY: 0.12, duration: 0.09, transformOrigin: "center center" })
        .to(eyesRef.current, { scaleY: 1, duration: 0.12, transformOrigin: "center center" });

      // Subtle floating motion on drafted post card
      gsap.to(postCardRef.current, {
        y: -6,
        rotation: 4,
        duration: 2.3,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });

      // Subtle typing motion on robot arms
      gsap.to(leftArmRef.current, {
        y: -1.8,
        duration: 0.34,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });
      gsap.to(rightArmRef.current, {
        y: -1.8,
        duration: 0.34,
        delay: 0.17,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });
    }, stageRef);

    return () => ctx.revert();
  }, []);

  return (
    <div
      ref={stageRef}
      className="relative flex-1 min-h-[340px] w-full bg-white overflow-hidden flex flex-col items-center justify-center px-6 py-8 select-none"
    >
      {/* Subtle warm champagne corner accents matching JobVault AI theme */}
      <svg
        aria-hidden="true"
        viewBox="0 0 380 220"
        className="pointer-events-none absolute bottom-0 left-0 w-[230px] sm:w-[290px] h-auto jv-ai-wave-drift"
      >
        <defs>
          <linearGradient id="jvThemeWaveLeft" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#F5EAD3" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#FAF4E8" stopOpacity="0.12" />
          </linearGradient>
        </defs>
        <path
          d="M0,64 C68,72 114,132 184,166 C228,188 264,204 300,220 L0,220 Z"
          fill="url(#jvThemeWaveLeft)"
        />
      </svg>

      <svg
        aria-hidden="true"
        viewBox="0 0 380 220"
        className="pointer-events-none absolute bottom-0 right-0 w-[230px] sm:w-[290px] h-auto jv-ai-wave-drift"
        style={{ animationDelay: "1.4s" }}
      >
        <defs>
          <linearGradient id="jvThemeWaveRight" x1="1" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#F5EAD3" stopOpacity="0.58" />
            <stop offset="100%" stopColor="#FAF4E8" stopOpacity="0.12" />
          </linearGradient>
        </defs>
        <path
          d="M380,58 C312,72 266,130 198,164 C154,186 116,204 82,220 L380,220 Z"
          fill="url(#jvThemeWaveRight)"
        />
      </svg>

      {/* Center Minimal Robot + Drafting Post Stage */}
      <div className="relative z-10 flex flex-col items-center text-center max-w-[360px]">
        <div className="relative w-36 h-[116px] flex items-center justify-center">
          {/* Soft warm gold ambient glow */}
          <div className="absolute w-24 h-24 rounded-full bg-[#DF9F2D]/15 blur-[20px] pointer-events-none" />

          {/* Single clean rotating golden loader ring */}
          <svg
            ref={orbitArcRef}
            className="absolute w-[108px] h-[108px] pointer-events-none"
            viewBox="0 0 120 120"
            fill="none"
          >
            <defs>
              <linearGradient id="jvGoldArcGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#E0A838" stopOpacity="0.95" />
                <stop offset="55%" stopColor="#9C6B12" stopOpacity="0.55" />
                <stop offset="100%" stopColor="#F5EAD3" stopOpacity="0.05" />
              </linearGradient>
            </defs>
            <circle
              cx="60"
              cy="60"
              r="54"
              stroke="#DCE1E8"
              strokeWidth="1.2"
              strokeOpacity="0.6"
            />
            <circle
              cx="60"
              cy="60"
              r="54"
              stroke="url(#jvGoldArcGrad)"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeDasharray="105 240"
            />
            <circle cx="60" cy="6" r="3" fill="#DF9F2D" />
          </svg>

          {/* Simple Floating Generated Post Preview Card */}
          <div
            ref={postCardRef}
            className="absolute right-0.5 top-5 z-20 w-8 h-9 rounded-[5px] bg-white border border-[#E5C98E] shadow-[0_4px_10px_rgba(156,107,18,0.12)] p-1 flex flex-col gap-0.5 rotate-6"
          >
            <div className="flex items-center gap-0.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#C68A1E]" />
              <span className="h-0.5 flex-1 rounded-full bg-[#DCE1E8]" />
            </div>
            <div className="w-full h-2.5 rounded-[2px] bg-[#FAF4E8] border border-[#F5EAD3]" />
            <div className="h-0.5 w-4/5 rounded-full bg-[#C68A1E]/55 animate-pulse" />
            <div
              className="h-0.5 w-3/5 rounded-full bg-[#DCE1E8] animate-pulse"
              style={{ animationDelay: "0.3s" }}
            />
          </div>

          {/* Simple Theme-Matched Robot Writing on Laptop */}
          <div ref={robotRef} className="relative z-10 flex flex-col items-center">
            <svg
              className="w-[78px] h-[78px] drop-shadow-[0_6px_12px_rgba(156,107,18,0.16)]"
              viewBox="0 0 180 175"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <defs>
                <linearGradient id="jvRobotShell" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#FFFFFF" />
                  <stop offset="60%" stopColor="#F6F7F9" />
                  <stop offset="100%" stopColor="#DCE1E8" />
                </linearGradient>

                <linearGradient id="jvRobotGold" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#F6C860" />
                  <stop offset="50%" stopColor="#DF9F2D" />
                  <stop offset="100%" stopColor="#9C6B12" />
                </linearGradient>

                <linearGradient id="jvVisorSlate" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#1E293B" />
                  <stop offset="100%" stopColor="#15202C" />
                </linearGradient>

                <linearGradient id="jvLaptopSlate" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#26333F" />
                  <stop offset="100%" stopColor="#15202C" />
                </linearGradient>
              </defs>

              {/* Gold Headphone Band */}
              <path
                d="M46 66 C46 36, 134 36, 134 66"
                stroke="url(#jvRobotGold)"
                strokeWidth="6.5"
                strokeLinecap="round"
                fill="none"
              />

              {/* Antenna Stem & Warm Gold AI Beacon */}
              <rect x="88" y="21" width="4" height="18" rx="2" fill="#9C6B12" />
              <circle ref={antennaRef} cx="90" cy="18" r="6.5" fill="#FBBF24" />
              <circle cx="90" cy="18" r="2.6" fill="#FFFFFF" />

              {/* Robot Head */}
              <rect
                x="44"
                y="37"
                width="92"
                height="68"
                rx="32"
                fill="url(#jvRobotShell)"
                stroke="#CBD5E1"
                strokeWidth="1.6"
              />

              {/* Gold Side Ear Cups */}
              <rect x="34" y="54" width="12" height="32" rx="6" fill="url(#jvRobotGold)" />
              <rect x="134" y="54" width="12" height="32" rx="6" fill="url(#jvRobotGold)" />
              <circle cx="40" cy="70" r="2.8" fill="#FFFBEB" />
              <circle cx="140" cy="70" r="2.8" fill="#FFFBEB" />

              {/* Dark Slate Visor */}
              <rect
                x="53"
                y="47"
                width="74"
                height="46"
                rx="18"
                fill="url(#jvVisorSlate)"
                stroke="#DF9F2D"
                strokeOpacity="0.45"
                strokeWidth="1.3"
              />

              {/* Subtle Glass Highlight */}
              <path
                d="M61 53 C76 52, 104 52, 117 58 C103 55, 76 55, 61 58 Z"
                fill="#FFFFFF"
                fillOpacity="0.18"
              />

              {/* Blinking Warm Gold Friendly Eyes */}
              <g ref={eyesRef}>
                <path
                  d="M66 72 C68 64, 79 64, 81 72"
                  stroke="#FCD34D"
                  strokeWidth="4.2"
                  strokeLinecap="round"
                  fill="none"
                />
                <path
                  d="M99 72 C101 64, 112 64, 114 72"
                  stroke="#FCD34D"
                  strokeWidth="4.2"
                  strokeLinecap="round"
                  fill="none"
                />
              </g>

              {/* Neck & Torso */}
              <rect x="81" y="103" width="18" height="6" rx="3" fill="#5A6777" />
              <path
                d="M57 109 C66 106, 114 106, 123 109 C129 111, 132 117, 129 127 L124 146 L56 146 L51 127 C48 117, 51 111, 57 109 Z"
                fill="url(#jvRobotShell)"
                stroke="#CBD5E1"
                strokeWidth="1.6"
              />

              {/* Typing Arms */}
              <g ref={leftArmRef}>
                <rect
                  x="44"
                  y="122"
                  width="22"
                  height="10"
                  rx="5"
                  transform="rotate(14 44 122)"
                  fill="url(#jvRobotShell)"
                  stroke="#CBD5E1"
                  strokeWidth="1.3"
                />
              </g>
              <g ref={rightArmRef}>
                <rect
                  x="114"
                  y="126"
                  width="22"
                  height="10"
                  rx="5"
                  transform="rotate(-14 114 126)"
                  fill="url(#jvRobotShell)"
                  stroke="#CBD5E1"
                  strokeWidth="1.3"
                />
              </g>

              {/* Theme Dark Slate Laptop with Glowing Gold AI Sparkle */}
              <path
                d="M63 114 L125 107 C128 106.7, 130.5 109, 130 112 L123 149 L59 152 L63 114 Z"
                fill="url(#jvLaptopSlate)"
                stroke="#DF9F2D"
                strokeOpacity="0.65"
                strokeWidth="1.3"
              />
              <path d="M42 150 L124 148 L128 154 L46 156 Z" fill="#15202C" />

              <g ref={sparkleRef}>
                <path
                  d="M95 119 L98 126.8 L106 130 L98 133.2 L95 141 L92 133.2 L84 130 L92 126.8 Z"
                  fill="#FBBF24"
                />
                <path
                  d="M95 123 L97 128 L102 130 L97 132 L95 137 L93 132 L88 130 L93 128 Z"
                  fill="#FFFBEB"
                />
              </g>
            </svg>

            {/* Breathing Shadow */}
            <div
              ref={shadowRef}
              className="w-14 h-1.5 -mt-1 rounded-full bg-[#9C6B12]/20 blur-[2.5px]"
            />
          </div>
        </div>

        {/* Clean Heading & Subtitle */}
        <h4 className="mt-1.5 text-[0.95rem] sm:text-[1.02rem] font-bold tracking-[-0.015em] text-[#15202C] leading-snug">
          AI is crafting your{" "}
          <span className="bg-gradient-to-r from-[#9C6B12] via-[#C68A1E] to-[#E0A838] bg-clip-text text-transparent">
            perfect
          </span>{" "}
          post...
        </h4>

        <p className="mt-1 text-[0.74rem] sm:text-[0.77rem] text-[#5A6777] font-medium">
          Reading job details, drafting social content...
        </p>

        {/* Active 3-dot staggered pulse loader (JobVault Gold theme) */}
        <div
          className="mt-3 flex items-center justify-center gap-1.5"
          aria-label="Generating post content"
        >
          <span
            className="w-2 h-2 rounded-full bg-[#9C6B12] jv-ai-dot-pulse"
            style={{ animationDelay: "0s" }}
          />
          <span
            className="w-2 h-2 rounded-full bg-[#C68A1E] jv-ai-dot-pulse"
            style={{ animationDelay: "0.2s" }}
          />
          <span
            className="w-2 h-2 rounded-full bg-[#E5C98E] jv-ai-dot-pulse"
            style={{ animationDelay: "0.4s" }}
          />
        </div>
      </div>
    </div>
  );
}
