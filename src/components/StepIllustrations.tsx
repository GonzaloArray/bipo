'use client';

interface StepIllustrationProps {
  stepId: string;
}

export function StepIllustration({ stepId }: StepIllustrationProps) {
  switch (stepId) {
    case 's1':
      return (
        <svg viewBox="0 0 260 150" fill="none" className="h-full w-full" aria-hidden="true">
          {/* Open kraft toolkit box on table */}
          <rect x="20" y="54" width="132" height="74" rx="8" fill="#c9ab7e" stroke="#8c6d42" strokeWidth="2" />
          <path d="M20 58 L38 24 L152 24 L152 58 Z" fill="#d9be95" stroke="#8c6d42" strokeWidth="2" />
          {/* Compartments inside */}
          <rect x="30" y="64" width="32" height="24" rx="4" fill="#f3f0e8" stroke="#8c6d42" strokeWidth="1.4" />
          <rect x="68" y="64" width="34" height="24" rx="4" fill="#181c24" stroke="#8c6d42" strokeWidth="1.4" />
          <rect x="74" y="70" width="8" height="10" rx="4" fill="#6cc8ff" />
          <rect x="86" y="70" width="8" height="10" rx="4" fill="#6cc8ff" />
          <circle cx="122" cy="76" r="11" fill="#232833" stroke="#8c6d42" strokeWidth="1.4" />
          <circle cx="122" cy="76" r="3.5" fill="#f2a922" />
          {/* Bottom pieces: speaker + button */}
          <rect x="30" y="95" width="42" height="22" rx="4" fill="#22252c" stroke="#8c6d42" strokeWidth="1.4" />
          <circle cx="51" cy="106" r="6" fill="#3a3f4b" />
          <rect x="80" y="97" width="24" height="16" rx="8" fill="#5ec2ff" stroke="#1c8ce0" strokeWidth="1.5" />
          {/* Kid-friendly blue screwdriver next to box */}
          <rect x="174" y="88" width="44" height="18" rx="9" fill="#5ec2ff" stroke="#1c8ce0" strokeWidth="1.8" />
          <rect x="184" y="93" width="24" height="8" rx="4" fill="#ffffff" opacity="0.7" />
          <rect x="218" y="94.5" width="24" height="5" rx="2" fill="#94a3b8" stroke="#475569" strokeWidth="1.2" />
          {/* Sparkle stars */}
          <path d="M188 40 L191 48 L199 51 L191 54 L188 62 L185 54 L177 51 L185 48 Z" fill="#5ec2ff" />
          <circle cx="216" cy="44" r="3" fill="#f2a922" />
        </svg>
      );

    case 's2':
      return (
        <svg viewBox="0 0 260 150" fill="none" className="h-full w-full" aria-hidden="true">
          {/* Brain board (left) */}
          <rect x="22" y="42" width="76" height="66" rx="8" fill="#181d27" stroke="#334155" strokeWidth="2" />
          <rect x="36" y="56" width="28" height="24" rx="3" fill="#cbd5e1" />
          <rect x="16" y="64" width="10" height="22" rx="3" fill="#94a3b8" />
          {/* Colorful curved wires connecting Brain -> Eyes */}
          <path d="M98 54 C122 54, 128 50, 152 50" stroke="#ef4444" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M98 66 C122 66, 128 64, 152 64" stroke="#f59e0b" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M98 78 C122 78, 128 78, 152 78" stroke="#22c55e" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M98 90 C122 90, 128 92, 152 92" stroke="#38bdf8" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M98 100 C122 100, 128 104, 152 104" stroke="#a855f7" strokeWidth="3.2" strokeLinecap="round" />
          {/* Eyes screen waking up (right) */}
          <rect x="152" y="34" width="84" height="82" rx="12" fill="#0d1118" stroke="#38bdf8" strokeWidth="2.2" />
          <rect x="171" y="60" width="16" height="22" rx="8" fill="#78d2ff" />
          <rect x="201" y="60" width="16" height="22" rx="8" fill="#78d2ff" />
          <circle cx="176" cy="66" r="3" fill="#ffffff" />
          <circle cx="206" cy="66" r="3" fill="#ffffff" />
          {/* Little wake-up rays */}
          <path d="M194 18 L194 26 M172 22 L176 28 M216 22 L212 28" stroke="#5ec2ff" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );

    case 's3':
      return (
        <svg viewBox="0 0 260 150" fill="none" className="h-full w-full" aria-hidden="true">
          {/* Mic ear piece (top-left) */}
          <circle cx="58" cy="54" r="24" fill="#181d27" stroke="#38bdf8" strokeWidth="2" />
          <circle cx="58" cy="54" r="8" fill="#f2a922" />
          {/* Sound waves into mic */}
          <path d="M22 44 C17 50, 17 58, 22 64" stroke="#5ec2ff" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M29 48 C26 52, 26 56, 29 60" stroke="#5ec2ff" strokeWidth="2.2" strokeLinecap="round" />
          {/* Center voice booster */}
          <rect x="106" y="54" width="44" height="42" rx="8" fill="#4c1d95" stroke="#a855f7" strokeWidth="2" />
          <rect x="117" y="65" width="22" height="20" rx="3" fill="#2e1065" />
          <path d="M82 58 C92 58, 96 66, 106 66" stroke="#22c55e" strokeWidth="3" strokeLinecap="round" />
          <path d="M150 75 L176 75" stroke="#f59e0b" strokeWidth="3" strokeLinecap="round" />
          {/* Mini speaker (right) */}
          <rect x="176" y="42" width="52" height="66" rx="10" fill="#1f242d" stroke="#64748b" strokeWidth="2" />
          <circle cx="202" cy="75" r="18" fill="#111318" stroke="#475569" strokeWidth="2" />
          <circle cx="202" cy="75" r="7" fill="#38bdf8" />
          {/* Sound waves coming out */}
          <path d="M236 62 C243 69, 243 81, 236 88" stroke="#f59e0b" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M244 55 C253 66, 253 84, 244 95" stroke="#f59e0b" strokeWidth="2.2" strokeLinecap="round" opacity="0.65" />
        </svg>
      );

    case 's4':
      return (
        <svg viewBox="0 0 260 150" fill="none" className="h-full w-full" aria-hidden="true">
          {/* Side of Bipo shell */}
          <rect x="34" y="28" width="116" height="94" rx="22" fill="#f3f0e8" stroke="#b8b0a0" strokeWidth="2.2" />
          <rect x="52" y="44" width="72" height="52" rx="10" fill="#0d1118" />
          <path d="M70 70 Q76 62 82 70" stroke="#78d2ff" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M96 70 Q102 62 108 70" stroke="#78d2ff" strokeWidth="3.2" strokeLinecap="round" />
          {/* Internal micro clicker */}
          <rect x="134" y="64" width="14" height="22" rx="3" fill="#475569" />
          {/* Sky-blue magic button sliding into right wall */}
          <rect x="164" y="54" width="12" height="42" rx="5" fill="#1c8ce0" />
          <rect x="172" y="60" width="22" height="30" rx="11" fill="#6cc8ff" stroke="#1c8ce0" strokeWidth="2" />
          {/* Motion arrow pushing button in */}
          <path d="M226 75 L202 75 M210 67 L202 75 L210 83" stroke="#1c8ce0" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
          {/* Click sparkle */}
          <path d="M184 38 L188 46 M198 42 L193 48 M172 42 L176 48" stroke="#f59e0b" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );

    case 's5':
      return (
        <svg viewBox="0 0 260 150" fill="none" className="h-full w-full" aria-hidden="true">
          {/* Front shell half (left) */}
          <rect x="26" y="34" width="78" height="82" rx="18" fill="#f3f0e8" stroke="#b8b0a0" strokeWidth="2" />
          <rect x="42" y="48" width="46" height="36" rx="8" fill="#0d1118" />
          <circle cx="58" cy="66" r="4.5" fill="#78d2ff" />
          <circle cx="72" cy="66" r="4.5" fill="#78d2ff" />
          {/* Rear shell half (right) */}
          <rect x="136" y="34" width="78" height="82" rx="18" fill="#e5dfd3" stroke="#b8b0a0" strokeWidth="2" />
          {/* 4 corner screw circles */}
          <circle cx="150" cy="48" r="4" fill="#94a3b8" stroke="#475569" strokeWidth="1.2" />
          <circle cx="200" cy="48" r="4" fill="#94a3b8" stroke="#475569" strokeWidth="1.2" />
          <circle cx="150" cy="102" r="4" fill="#94a3b8" stroke="#475569" strokeWidth="1.2" />
          <circle cx="200" cy="102" r="4" fill="#94a3b8" stroke="#475569" strokeWidth="1.2" />
          {/* Snap together arrows */}
          <path d="M108 75 L132 75 M116 68 L108 75 L116 82 M124 68 L132 75 L124 82" stroke="#1c8ce0" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
          {/* Mini screwdriver turning top-right screw */}
          <path d="M214 34 L234 18" stroke="#64748b" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M228 23 L244 10" stroke="#5ec2ff" strokeWidth="9" strokeLinecap="round" />
        </svg>
      );

    default:
      return (
        <svg viewBox="0 0 260 150" fill="none" className="h-full w-full" aria-hidden="true">
          {/* Braided cable plugging into left recessed ear-hole */}
          <path d="M14 96 C38 96, 40 76, 66 76" stroke="#334155" strokeWidth="5" strokeLinecap="round" />
          <rect x="64" y="69" width="16" height="14" rx="4" fill="#475569" />
          {/* Finished happy Bipo */}
          <rect x="78" y="34" width="96" height="84" rx="20" fill="#f3f0e8" stroke="#b8b0a0" strokeWidth="2.2" />
          <rect x="174" y="62" width="10" height="24" rx="5" fill="#6cc8ff" stroke="#1c8ce0" strokeWidth="1.6" />
          <rect x="94" y="48" width="64" height="46" rx="10" fill="#0d1118" />
          {/* Happy smiling arched eyes */}
          <path d="M108 72 Q115 61 122 72" stroke="#78d2ff" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M130 72 Q137 61 144 72" stroke="#78d2ff" strokeWidth="3.5" strokeLinecap="round" />
          {/* Speaker dots */}
          <circle cx="118" cy="105" r="1.6" fill="#64748b" />
          <circle cx="126" cy="105" r="1.6" fill="#64748b" />
          <circle cx="134" cy="105" r="1.6" fill="#64748b" />
          {/* Friendly speech bubble */}
          <rect x="184" y="22" width="62" height="32" rx="12" fill="#5ec2ff" />
          <path d="M194 52 L186 60 L204 54 Z" fill="#5ec2ff" />
          <circle cx="204" cy="38" r="3" fill="#0b141c" />
          <circle cx="215" cy="38" r="3" fill="#0b141c" />
          <circle cx="226" cy="38" r="3" fill="#0b141c" />
        </svg>
      );
  }
}
