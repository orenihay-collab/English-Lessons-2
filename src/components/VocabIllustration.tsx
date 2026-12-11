import React from 'react';

interface VocabIllustrationProps {
  svgKey: string;
  label?: string;
  className?: string;
}

/**
 * Original stylized vector illustration library for vocabulary & achievements.
 * Strictly zero emoji substitutions (PRD 2.0 §1 & §18).
 */
export const VocabIllustration: React.FC<VocabIllustrationProps> = ({
  svgKey,
  label = 'illustration',
  className = 'w-24 h-24',
}) => {
  const renderArtwork = () => {
    switch (svgKey) {
      case 'apple':
        return (
          <>
            <defs>
              <radialGradient id="gApple" cx="35%" cy="30%" r="70%">
                <stop offset="0%" stopColor="#F87171" />
                <stop offset="65%" stopColor="#DC2626" />
                <stop offset="100%" stopColor="#991B1B" />
              </radialGradient>
            </defs>
            <ellipse cx="60" cy="102" rx="28" ry="6" fill="#0F172A" opacity="0.14" />
            <path d="M60 35 C42 26 24 42 26 66 C28 89 44 100 56 97 C59 96 61 96 64 97 C76 100 92 89 94 66 C96 42 78 26 60 35 Z" fill="url(#gApple)" />
            <ellipse cx="44" cy="52" rx="7" ry="12" fill="#FFFFFF" opacity="0.28" transform="rotate(-18 44 52)" />
            <path d="M60 36 C60 24 65 18 71 15" stroke="#78350F" strokeWidth="5" strokeLinecap="round" fill="none" />
            <path d="M62 27 C75 18 89 23 85 35 C76 38 66 35 62 27 Z" fill="#10B981" />
          </>
        );
      case 'banana':
        return (
          <>
            <ellipse cx="60" cy="102" rx="30" ry="6" fill="#0F172A" opacity="0.14" />
            <path d="M26 78 C46 95 85 84 95 36 C96 30 92 26 88 28 C78 58 55 72 28 68 C22 68 21 74 26 78 Z" fill="#FACC15" stroke="#CA8A04" strokeWidth="2.5" />
            <path d="M36 74 C56 80 78 68 88 41" stroke="#FEF08A" strokeWidth="4" strokeLinecap="round" fill="none" />
            <rect x="87" y="21" width="7" height="10" rx="3" fill="#78350F" transform="rotate(14 90 26)" />
          </>
        );
      case 'orange':
        return (
          <>
            <ellipse cx="60" cy="102" rx="28" ry="6" fill="#0F172A" opacity="0.14" />
            <circle cx="60" cy="64" r="33" fill="#F97316" />
            <circle cx="49" cy="52" r="10" fill="#FDBA74" opacity="0.45" />
            <circle cx="72" cy="70" r="2" fill="#C2410C" opacity="0.5" />
            <circle cx="66" cy="79" r="2" fill="#C2410C" opacity="0.5" />
            <path d="M60 32 C68 20 82 22 80 34 C72 36 65 35 60 32 Z" fill="#16A34A" />
          </>
        );
      case 'dog':
        return (
          <>
            <ellipse cx="60" cy="104" rx="30" ry="6" fill="#0F172A" opacity="0.14" />
            <ellipse cx="32" cy="56" rx="12" ry="22" fill="#92400E" transform="rotate(14 32 56)" />
            <ellipse cx="88" cy="56" rx="12" ry="22" fill="#92400E" transform="rotate(-14 88 56)" />
            <rect x="33" y="34" width="54" height="54" rx="24" fill="#D97706" />
            <ellipse cx="60" cy="70" rx="20" ry="15" fill="#FDE68A" />
            <circle cx="48" cy="54" r="4.5" fill="#1E293B" />
            <circle cx="72" cy="54" r="4.5" fill="#1E293B" />
            <circle cx="49.5" cy="52.5" r="1.5" fill="#FFFFFF" />
            <circle cx="73.5" cy="52.5" r="1.5" fill="#FFFFFF" />
            <ellipse cx="60" cy="66" rx="7" ry="5" fill="#1E293B" />
            <path d="M53 74 Q60 80 67 74" stroke="#78350F" strokeWidth="3" strokeLinecap="round" fill="none" />
          </>
        );
      case 'cat':
        return (
          <>
            <ellipse cx="60" cy="104" rx="28" ry="6" fill="#0F172A" opacity="0.14" />
            <polygon points="30,52 38,22 55,40" fill="#F97316" />
            <polygon points="90,52 82,22 65,40" fill="#F97316" />
            <polygon points="36,46 40,29 50,41" fill="#FDBA74" />
            <polygon points="84,46 80,29 70,41" fill="#FDBA74" />
            <circle cx="60" cy="64" r="30" fill="#FB923C" />
            <circle cx="49" cy="60" r="4.5" fill="#0F172A" />
            <circle cx="71" cy="60" r="4.5" fill="#0F172A" />
            <polygon points="56,68 64,68 60,73" fill="#EC4899" />
            <path d="M26 66 L42 68 M26 73 L42 72 M94 66 L78 68 M94 73 L78 72" stroke="#7C2D12" strokeWidth="2.2" strokeLinecap="round" />
          </>
        );
      case 'lion':
        return (
          <>
            <circle cx="60" cy="60" r="38" fill="#B45309" />
            <circle cx="38" cy="34" r="10" fill="#D97706" />
            <circle cx="82" cy="34" r="10" fill="#D97706" />
            <circle cx="60" cy="62" r="25" fill="#FBBF24" />
            <circle cx="50" cy="58" r="4" fill="#1E293B" />
            <circle cx="70" cy="58" r="4" fill="#1E293B" />
            <polygon points="55,66 65,66 60,72" fill="#78350F" />
            <path d="M52 76 Q60 82 68 76" stroke="#78350F" strokeWidth="2.8" strokeLinecap="round" fill="none" />
          </>
        );
      case 'elephant':
        return (
          <>
            <ellipse cx="30" cy="58" rx="18" ry="24" fill="#94A3B8" />
            <ellipse cx="90" cy="58" rx="18" ry="24" fill="#94A3B8" />
            <ellipse cx="32" cy="60" rx="11" ry="16" fill="#CBD5E1" />
            <ellipse cx="88" cy="60" rx="11" ry="16" fill="#CBD5E1" />
            <circle cx="60" cy="58" r="26" fill="#64748B" />
            <path d="M54 68 C54 88 64 98 76 92 C79 90 77 84 72 86 C66 88 64 81 65 68 Z" fill="#64748B" />
            <circle cx="49" cy="54" r="3.8" fill="#0F172A" />
            <circle cx="71" cy="54" r="3.8" fill="#0F172A" />
          </>
        );
      case 'bird':
        return (
          <>
            <ellipse cx="58" cy="68" rx="28" ry="22" fill="#0EA5E9" />
            <circle cx="76" cy="48" r="16" fill="#38BDF8" />
            <polygon points="90,46 104,51 90,56" fill="#F59E0B" />
            <path d="M36 62 C44 48 64 52 62 72 C52 76 40 74 36 62 Z" fill="#0284C7" />
            <circle cx="80" cy="45" r="3.2" fill="#0F172A" />
            <path d="M52 90 L52 100 M64 90 L64 100" stroke="#D97706" strokeWidth="3.5" strokeLinecap="round" />
          </>
        );
      case 'fish':
      case 'dolphin':
        return (
          <>
            <polygon points="22,60 40,42 40,78" fill="#0284C7" />
            <ellipse cx="64" cy="60" rx="30" ry="19" fill={svgKey === 'dolphin' ? '#38BDF8' : '#FB923C'} />
            <path d="M58 41 C64 28 74 30 70 43 Z" fill={svgKey === 'dolphin' ? '#0284C7' : '#EA580C'} />
            <circle cx="78" cy="56" r="3.5" fill="#0F172A" />
            <circle cx="79" cy="55" r="1.2" fill="#FFFFFF" />
            <path d="M74 67 Q80 71 86 67" stroke="#0F172A" strokeWidth="2.4" strokeLinecap="round" fill="none" />
          </>
        );
      case 'giraffe':
        return (
          <>
            <rect x="52" y="34" width="16" height="62" rx="8" fill="#FBBF24" />
            <circle cx="60" cy="36" r="15" fill="#FCD34D" />
            <circle cx="52" cy="18" r="4" fill="#92400E" />
            <circle cx="68" cy="18" r="4" fill="#92400E" />
            <line x1="54" y1="22" x2="55" y2="28" stroke="#92400E" strokeWidth="3" />
            <line x1="66" y1="22" x2="65" y2="28" stroke="#92400E" strokeWidth="3" />
            <circle cx="56" cy="58" r="4" fill="#B45309" />
            <circle cx="63" cy="74" r="4.5" fill="#B45309" />
            <circle cx="54" cy="35" r="2.8" fill="#0F172A" />
            <circle cx="66" cy="35" r="2.8" fill="#0F172A" />
          </>
        );
      case 'turtle':
        return (
          <>
            <path d="M28 72 C28 42 86 42 86 72 Z" fill="#059669" />
            <path d="M42 70 L50 52 L66 52 L74 70" stroke="#34D399" strokeWidth="3" fill="none" />
            <circle cx="94" cy="64" r="11" fill="#10B981" />
            <circle cx="97" cy="62" r="2.5" fill="#0F172A" />
            <rect x="34" y="72" width="12" height="14" rx="5" fill="#10B981" />
            <rect x="68" y="72" width="12" height="14" rx="5" fill="#10B981" />
          </>
        );
      case 'sun':
        return (
          <>
            <circle cx="60" cy="60" r="24" fill="#FBBF24" />
            <circle cx="60" cy="60" r="18" fill="#FDE047" />
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
              <line
                key={deg}
                x1="60"
                y1="22"
                x2="60"
                y2="30"
                stroke="#F59E0B"
                strokeWidth="5"
                strokeLinecap="round"
                transform={`rotate(${deg} 60 60)`}
              />
            ))}
          </>
        );
      case 'tree':
        return (
          <>
            <rect x="52" y="66" width="16" height="32" rx="4" fill="#92400E" />
            <circle cx="60" cy="48" r="26" fill="#10B981" />
            <circle cx="42" cy="56" r="18" fill="#059669" />
            <circle cx="78" cy="56" r="18" fill="#059669" />
            <circle cx="56" cy="40" r="12" fill="#34D399" opacity="0.55" />
          </>
        );
      case 'rain':
        return (
          <>
            <path d="M32 62 C22 62 18 48 28 43 C31 30 48 25 59 33 C72 26 91 34 90 48 C98 51 96 62 86 62 Z" fill="#94A3B8" />
            <path d="M42 74 L37 88 M60 74 L55 90 M78 74 L73 88" stroke="#38BDF8" strokeWidth="5" strokeLinecap="round" />
          </>
        );
      case 'flower':
        return (
          <>
            <line x1="60" y1="58" x2="60" y2="98" stroke="#16A34A" strokeWidth="5" strokeLinecap="round" />
            <ellipse cx="48" cy="82" rx="10" ry="5" fill="#22C55E" transform="rotate(-25 48 82)" />
            {[0, 60, 120, 180, 240, 300].map((deg) => (
              <circle
                key={deg}
                cx="60"
                cy="34"
                r="12"
                fill="#EC4899"
                transform={`rotate(${deg} 60 50)`}
              />
            ))}
            <circle cx="60" cy="50" r="11" fill="#FACC15" />
          </>
        );
      case 'mountain':
        return (
          <>
            <polygon points="18,94 56,28 94,94" fill="#475569" />
            <polygon points="44,94 78,44 106,94" fill="#64748B" />
            <polygon points="56,28 45,48 56,44 67,48" fill="#F8FAFC" />
          </>
        );
      case 'icecream':
        return (
          <>
            <polygon points="42,60 78,60 60,104" fill="#D97706" />
            <line x1="48" y1="68" x2="72" y2="68" stroke="#B45309" strokeWidth="2" />
            <line x1="52" y1="78" x2="68" y2="78" stroke="#B45309" strokeWidth="2" />
            <circle cx="50" cy="52" r="15" fill="#78350F" />
            <circle cx="70" cy="52" r="15" fill="#F472B6" />
            <circle cx="60" cy="36" r="15" fill="#FEF3C7" />
            <circle cx="60" cy="21" r="5" fill="#EF4444" />
          </>
        );
      case 'bread':
        return (
          <>
            <path d="M22 68 C22 44 40 34 60 34 C80 34 98 44 98 68 C98 80 88 86 78 86 L42 86 C32 86 22 80 22 68 Z" fill="#D97706" />
            <path d="M40 44 L48 62 M58 42 L66 62 M76 46 L82 62" stroke="#FDE68A" strokeWidth="4" strokeLinecap="round" />
          </>
        );
      case 'milk':
      case 'water':
        return (
          <>
            <rect x="38" y="34" width="44" height="62" rx="8" fill={svgKey === 'milk' ? '#F8FAFC' : '#38BDF8'} stroke="#0284C7" strokeWidth="3" />
            <polygon points="38,34 60,18 82,34" fill="#0284C7" />
            <rect x="46" y="54" width="28" height="18" rx="4" fill={svgKey === 'milk' ? '#BAE6FD' : '#E0F2FE'} />
          </>
        );
      case 'pizza':
        return (
          <>
            <polygon points="60,20 96,90 24,90" fill="#FACC15" stroke="#EA580C" strokeWidth="4" strokeLinejoin="round" />
            <path d="M22 88 Q60 98 98 88" stroke="#D97706" strokeWidth="10" strokeLinecap="round" fill="none" />
            <circle cx="58" cy="54" r="6" fill="#DC2626" />
            <circle cx="48" cy="72" r="6" fill="#DC2626" />
            <circle cx="71" cy="74" r="6" fill="#DC2626" />
          </>
        );
      case 'book':
      case 'menu':
        return (
          <>
            <rect x="24" y="26" width="36" height="68" rx="6" fill="#2563EB" />
            <rect x="60" y="26" width="36" height="68" rx="6" fill="#3B82F6" />
            <rect x="29" y="32" width="26" height="56" rx="3" fill="#FAF9F6" />
            <rect x="65" y="32" width="26" height="56" rx="3" fill="#F1F5F9" />
            <line x1="34" y1="44" x2="50" y2="44" stroke="#94A3B8" strokeWidth="3" strokeLinecap="round" />
            <line x1="34" y1="54" x2="50" y2="54" stroke="#94A3B8" strokeWidth="3" strokeLinecap="round" />
            <line x1="70" y1="44" x2="86" y2="44" stroke="#94A3B8" strokeWidth="3" strokeLinecap="round" />
            <line x1="70" y1="54" x2="86" y2="54" stroke="#94A3B8" strokeWidth="3" strokeLinecap="round" />
          </>
        );
      case 'pencil':
        return (
          <>
            <g transform="rotate(-35 60 60)">
              <rect x="48" y="22" width="24" height="64" rx="4" fill="#F59E0B" />
              <rect x="48" y="16" width="24" height="12" rx="4" fill="#F472B6" />
              <polygon points="48,86 72,86 60,106" fill="#FDE68A" />
              <polygon points="56,99 64,99 60,106" fill="#1E293B" />
            </g>
          </>
        );
      case 'backpack':
      case 'suitcase':
        return (
          <>
            <path d="M46 30 C46 18 74 18 74 30" stroke="#1E40AF" strokeWidth="6" fill="none" strokeLinecap="round" />
            <rect x="30" y="32" width="60" height="64" rx="16" fill="#0D9488" />
            <rect x="40" y="60" width="40" height="26" rx="8" fill="#14B8A6" />
            <line x1="46" y1="68" x2="74" y2="68" stroke="#F8FAFC" strokeWidth="3" strokeLinecap="round" />
          </>
        );
      case 'rocket':
        return (
          <>
            <path d="M60 16 C76 34 78 60 74 78 L46 78 C42 60 44 34 60 16 Z" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="2" />
            <path d="M60 16 C68 24 72 34 72 36 L48 36 C48 34 52 24 60 16 Z" fill="#EA580C" />
            <circle cx="60" cy="52" r="9" fill="#38BDF8" stroke="#1E3A8A" strokeWidth="3" />
            <polygon points="46,64 30,84 46,78" fill="#2563EB" />
            <polygon points="74,64 90,84 74,78" fill="#2563EB" />
            <polygon points="52,78 68,78 60,102" fill="#F59E0B" />
          </>
        );
      case 'planet':
        return (
          <>
            <circle cx="60" cy="60" r="26" fill="#6366F1" />
            <ellipse cx="60" cy="62" rx="44" ry="12" fill="none" stroke="#38BDF8" strokeWidth="6" transform="rotate(-18 60 62)" />
            <circle cx="50" cy="50" r="5" fill="#818CF8" />
          </>
        );
      case 'airplane':
        return (
          <>
            <g transform="rotate(-20 60 60)">
              <rect x="20" y="52" width="80" height="16" rx="8" fill="#EF4444" />
              <polygon points="50,52 68,22 76,22 66,52" fill="#DC2626" />
              <polygon points="50,68 68,98 76,98 66,68" fill="#DC2626" />
              <polygon points="22,52 14,36 24,36 32,52" fill="#F8FAFC" />
              <circle cx="80" cy="60" r="3.5" fill="#E0F2FE" />
            </g>
          </>
        );
      case 'passport':
      case 'ticket':
        return (
          <>
            <rect x="30" y="22" width="60" height="76" rx="8" fill="#1E3A8A" />
            <circle cx="60" cy="54" r="15" fill="none" stroke="#FBBF24" strokeWidth="3" />
            <line x1="45" y1="54" x2="75" y2="54" stroke="#FBBF24" strokeWidth="2.5" />
            <ellipse cx="60" cy="54" rx="7" ry="15" fill="none" stroke="#FBBF24" strokeWidth="2.5" />
            <rect x="42" y="78" width="36" height="5" rx="2.5" fill="#FBBF24" />
          </>
        );
      case 'color_red':
      case 'color_blue':
      case 'color_green':
      case 'color_yellow': {
        const cMap: Record<string, string> = {
          color_red: '#EF4444',
          color_blue: '#2563EB',
          color_green: '#10B981',
          color_yellow: '#FACC15',
        };
        const hex = cMap[svgKey] || '#2563EB';
        return (
          <>
            <path d="M60 20 C84 20 98 38 98 58 C98 78 82 94 64 94 C54 94 52 84 58 78 C64 72 56 68 48 76 C36 86 22 74 22 56 C22 36 38 20 60 20 Z" fill={hex} />
            <circle cx="44" cy="46" r="6" fill="#FFFFFF" opacity="0.45" />
          </>
        );
      }
      case 'number_five':
      case 'number_ten':
        return (
          <>
            <rect x="22" y="22" width="76" height="76" rx="20" fill="#1B1F4B" stroke="#38BDF8" strokeWidth="4" />
            <text x="60" y="76" textAnchor="middle" fill="#FBBF24" fontSize="48" fontWeight="800" fontFamily="Plus Jakarta Sans, sans-serif">
              {svgKey === 'number_five' ? '5' : '10'}
            </text>
          </>
        );
      case 'compass':
        return (
          <>
            <circle cx="60" cy="60" r="36" fill="#F59E0B" />
            <circle cx="60" cy="60" r="29" fill="#FAF9F6" />
            <polygon points="60,34 68,60 60,56 52,60" fill="#EF4444" />
            <polygon points="60,86 68,60 60,64 52,60" fill="#1E3A8A" />
            <circle cx="60" cy="60" r="4" fill="#F59E0B" />
          </>
        );
      case 'star':
      case 'spark':
      case 'trophy':
        return (
          <>
            <polygon
              points="60,18 71,44 99,46 77,64 84,92 60,77 36,92 43,64 21,46 49,44"
              fill="#F59E0B"
              stroke="#FEF08A"
              strokeWidth="3"
              strokeLinejoin="round"
            />
          </>
        );
      case 'home':
      case 'school':
        return (
          <>
            <polygon points="20,56 60,22 100,56" fill="#EA580C" />
            <rect x="30" y="54" width="60" height="42" rx="4" fill="#FEF3C7" />
            <rect x="52" y="70" width="16" height="26" rx="3" fill="#92400E" />
            <rect x="37" y="62" width="11" height="11" rx="2" fill="#38BDF8" />
            <rect x="72" y="62" width="11" height="11" rx="2" fill="#38BDF8" />
          </>
        );
      case 'ball':
        return (
          <>
            <circle cx="60" cy="60" r="34" fill="#F8FAFC" stroke="#1E293B" strokeWidth="4" />
            <polygon points="60,44 73,53 68,69 52,69 47,53" fill="#1E293B" />
          </>
        );
      case 'headphones':
        return (
          <>
            <path d="M28 66 C28 36 92 36 92 66" stroke="#2563EB" strokeWidth="9" fill="none" strokeLinecap="round" />
            <rect x="20" y="60" width="16" height="28" rx="8" fill="#0D9488" />
            <rect x="84" y="60" width="16" height="28" rx="8" fill="#0D9488" />
          </>
        );
      case 'beach':
        return (
          <>
            <circle cx="82" cy="34" r="14" fill="#FACC15" />
            <path d="M16 74 Q38 64 60 74 T104 74 L104 96 L16 96 Z" fill="#0EA5E9" />
            <path d="M16 86 Q60 78 104 88 L104 98 L16 98 Z" fill="#FDE68A" />
          </>
        );
      case 'heart':
        return (
          <path d="M60 94 C34 76 22 60 22 44 C22 30 33 22 44 22 C52 22 57 27 60 33 C63 27 68 22 76 22 C87 22 98 30 98 44 C98 60 86 76 60 94 Z" fill="#F43F5E" />
        );
      case 'monkey':
        return (
          <>
            <circle cx="30" cy="56" r="13" fill="#92400E" />
            <circle cx="90" cy="56" r="13" fill="#92400E" />
            <circle cx="30" cy="56" r="7" fill="#FDE68A" />
            <circle cx="90" cy="56" r="7" fill="#FDE68A" />
            <circle cx="60" cy="60" r="29" fill="#92400E" />
            <ellipse cx="60" cy="68" rx="22" ry="17" fill="#FDE68A" />
            <circle cx="49" cy="54" r="4" fill="#0F172A" />
            <circle cx="71" cy="54" r="4" fill="#0F172A" />
            <path d="M49 71 Q60 80 71 71" stroke="#78350F" strokeWidth="3" strokeLinecap="round" fill="none" />
          </>
        );
      case 'bear':
        return (
          <>
            <circle cx="36" cy="34" r="13" fill="#78350F" />
            <circle cx="84" cy="34" r="13" fill="#78350F" />
            <circle cx="36" cy="34" r="7" fill="#D97706" />
            <circle cx="84" cy="34" r="7" fill="#D97706" />
            <circle cx="60" cy="62" r="32" fill="#92400E" />
            <ellipse cx="60" cy="71" rx="16" ry="13" fill="#FDE68A" />
            <circle cx="48" cy="56" r="4" fill="#0F172A" />
            <circle cx="72" cy="56" r="4" fill="#0F172A" />
            <ellipse cx="60" cy="66" rx="6" ry="4.5" fill="#1E293B" />
          </>
        );
      case 'frog':
        return (
          <>
            <circle cx="42" cy="40" r="13" fill="#16A34A" />
            <circle cx="78" cy="40" r="13" fill="#16A34A" />
            <circle cx="42" cy="40" r="7" fill="#FFFFFF" />
            <circle cx="78" cy="40" r="7" fill="#FFFFFF" />
            <circle cx="43" cy="40" r="3.5" fill="#0F172A" />
            <circle cx="77" cy="40" r="3.5" fill="#0F172A" />
            <ellipse cx="60" cy="68" rx="34" ry="24" fill="#22C55E" />
            <ellipse cx="60" cy="75" rx="22" ry="13" fill="#BBF7D0" />
            <path d="M44 68 Q60 78 76 68" stroke="#14532D" strokeWidth="3" strokeLinecap="round" fill="none" />
          </>
        );
      case 'car':
        return (
          <>
            <path d="M22 68 L30 46 C33 38 42 36 60 36 C78 36 86 39 90 48 L98 68 Z" fill="#2563EB" />
            <rect x="16" y="64" width="88" height="22" rx="9" fill="#3B82F6" />
            <rect x="36" y="44" width="22" height="16" rx="4" fill="#BAE6FD" />
            <rect x="62" y="44" width="22" height="16" rx="4" fill="#BAE6FD" />
            <circle cx="36" cy="88" r="11" fill="#0F172A" />
            <circle cx="84" cy="88" r="11" fill="#0F172A" />
            <circle cx="36" cy="88" r="4.5" fill="#CBD5E1" />
            <circle cx="84" cy="88" r="4.5" fill="#CBD5E1" />
          </>
        );
      case 'train':
        return (
          <>
            <rect x="24" y="34" width="54" height="48" rx="8" fill="#DC2626" />
            <rect x="74" y="46" width="24" height="36" rx="6" fill="#EF4444" />
            <rect x="80" y="26" width="12" height="20" rx="3" fill="#1E293B" />
            <rect x="34" y="44" width="34" height="18" rx="4" fill="#BAE6FD" />
            <circle cx="38" cy="88" r="10" fill="#1E293B" />
            <circle cx="66" cy="88" r="10" fill="#1E293B" />
            <circle cx="88" cy="88" r="8" fill="#1E293B" />
            <circle cx="86" cy="18" r="6" fill="#E2E8F0" opacity="0.85" />
          </>
        );
      case 'bicycle':
        return (
          <>
            <circle cx="32" cy="78" r="18" fill="none" stroke="#1E293B" strokeWidth="5" />
            <circle cx="88" cy="78" r="18" fill="none" stroke="#1E293B" strokeWidth="5" />
            <path d="M32 78 L54 48 L80 48 L88 78 M54 48 L60 78 L32 78 M80 48 L76 34 L88 34" stroke="#EA580C" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <line x1="46" y1="44" x2="60" y2="44" stroke="#1E293B" strokeWidth="5" strokeLinecap="round" />
          </>
        );
      case 'clock':
        return (
          <>
            <circle cx="60" cy="60" r="36" fill="#2563EB" />
            <circle cx="60" cy="60" r="29" fill="#FFFFFF" />
            <line x1="60" y1="60" x2="60" y2="40" stroke="#1E293B" strokeWidth="4.5" strokeLinecap="round" />
            <line x1="60" y1="60" x2="76" y2="66" stroke="#EF4444" strokeWidth="3.5" strokeLinecap="round" />
            <circle cx="60" cy="60" r="4" fill="#1E293B" />
          </>
        );
      case 'music':
        return (
          <>
            <path d="M46 84 L46 34 L88 26 L88 76" stroke="#6366F1" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <circle cx="38" cy="84" r="11" fill="#4F46E5" />
            <circle cx="80" cy="76" r="11" fill="#4F46E5" />
          </>
        );
      case 'cookie':
        return (
          <>
            <circle cx="60" cy="60" r="34" fill="#D97706" />
            <circle cx="46" cy="48" r="5" fill="#451A03" />
            <circle cx="72" cy="46" r="4.5" fill="#451A03" />
            <circle cx="58" cy="64" r="5.5" fill="#451A03" />
            <circle cx="74" cy="72" r="4.5" fill="#451A03" />
            <circle cx="43" cy="72" r="4" fill="#451A03" />
          </>
        );
      case 'strawberry':
        return (
          <>
            <path d="M60 96 C36 86 28 58 34 40 C42 30 78 30 86 40 C92 58 84 86 60 96 Z" fill="#EF4444" />
            <path d="M40 36 L60 22 L80 36 L68 42 L60 32 L52 42 Z" fill="#16A34A" />
            <circle cx="48" cy="54" r="2.2" fill="#FEF08A" />
            <circle cx="64" cy="52" r="2.2" fill="#FEF08A" />
            <circle cx="56" cy="68" r="2.2" fill="#FEF08A" />
            <circle cx="72" cy="66" r="2.2" fill="#FEF08A" />
            <circle cx="60" cy="82" r="2.2" fill="#FEF08A" />
          </>
        );
      case 'moon':
        return (
          <>
            <path d="M74 26 C48 26 30 44 30 66 C30 84 46 98 66 96 C78 95 88 88 92 78 C78 82 62 72 60 56 C58 42 64 32 74 26 Z" fill="#FACC15" />
            <circle cx="82" cy="36" r="4" fill="#FEF08A" />
            <circle cx="92" cy="50" r="3" fill="#FEF08A" />
          </>
        );
      case 'robot':
        return (
          <>
            <line x1="60" y1="18" x2="60" y2="32" stroke="#64748B" strokeWidth="4" />
            <circle cx="60" cy="16" r="6" fill="#F59E0B" />
            <rect x="28" y="32" width="64" height="54" rx="14" fill="#475569" />
            <rect x="38" y="44" width="44" height="22" rx="8" fill="#0F172A" />
            <circle cx="50" cy="55" r="5" fill="#38BDF8" />
            <circle cx="70" cy="55" r="5" fill="#38BDF8" />
            <rect x="44" y="74" width="32" height="6" rx="3" fill="#34D399" />
          </>
        );
      case 'umbrella':
        return (
          <>
            <path d="M20 58 C20 26 100 26 100 58 Z" fill="#EC4899" />
            <path d="M40 58 C40 28 80 28 80 58 Z" fill="#F472B6" />
            <path d="M60 58 L60 88 C60 96 48 96 48 88" stroke="#1E293B" strokeWidth="5" strokeLinecap="round" fill="none" />
          </>
        );
      case 'glasses':
        return (
          <>
            <circle cx="38" cy="60" r="18" fill="#BAE6FD" stroke="#1E293B" strokeWidth="5" />
            <circle cx="82" cy="60" r="18" fill="#BAE6FD" stroke="#1E293B" strokeWidth="5" />
            <line x1="56" y1="60" x2="64" y2="60" stroke="#1E293B" strokeWidth="5" />
          </>
        );
      default:
        return (
          <>
            <rect x="22" y="24" width="76" height="72" rx="18" fill="#1E3A8A" stroke="#38BDF8" strokeWidth="3" />
            <circle cx="60" cy="60" r="18" fill="#0D9488" />
            <polygon points="60,46 66,58 78,60 66,64 60,76 54,64 42,60 54,58" fill="#FEF08A" />
          </>
        );
    }
  };

  return (
    <svg
      viewBox="0 0 120 120"
      role="img"
      aria-label={label}
      className={`ea-art-alive ${className}`}
      xmlns="http://www.w3.org/2000/svg"
    >
      {renderArtwork()}
    </svg>
  );
};
