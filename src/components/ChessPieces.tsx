import React from 'react';

interface ChessPieceProps {
  type: 'p' | 'r' | 'n' | 'b' | 'q' | 'k';
  color: 'w' | 'b';
  className?: string;
  id?: string;
}

export const ChessPiece: React.FC<ChessPieceProps> = ({ type, color, className = '', id }) => {
  // Glow IDs unique per piece to avoid gradient collisions in SVG DOM page
  const gradientId = `glass-grad-${color}-${type}-${id || 'default'}`;
  const borderGradId = `border-grad-${color}-${type}-${id || 'default'}`;
  const coreGradId = `core-grad-${color}-${type}-${id || 'default'}`;

  // Color configurations:
  // White Pieces => Neon Blue/Cyan Glass
  // Black Pieces => Neon Pink/Magenta Glass
  const isWhite = color === 'w';

  return (
    <svg
      viewBox="0 0 64 64"
      className={`w-full h-full select-none transition-transform duration-200 hover:scale-105 active:scale-95 ${className}`}
      id={`${color}${type}-svg-${id || 'any'}`}
      style={{
        filter: isWhite 
          ? 'drop-shadow(0 0 6px rgba(6, 182, 212, 0.6)) drop-shadow(0 4px 6px rgba(0,0,0,0.4))' 
          : 'drop-shadow(0 0 6px rgba(236, 72, 153, 0.6)) drop-shadow(0 4px 6px rgba(0,0,0,0.4))',
      }}
    >
      <defs>
        {/* White (Cyan Blue) Glass Gradient */}
        {isWhite ? (
          <>
            <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.45" />
              <stop offset="40%" stopColor="#0891b2" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#0e7490" stopOpacity="0.65" />
            </linearGradient>
            <linearGradient id={borderGradId} x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#0e7490" stopOpacity="0.9" />
              <stop offset="50%" stopColor="#67e8f9" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0.9" />
            </linearGradient>
            <radialGradient id={coreGradId} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#e0f7fa" stopOpacity="0.9" />
              <stop offset="50%" stopColor="#22d3ee" stopOpacity="0.5" />
              <stop offset="100%" stopColor="#0891b2" stopOpacity="0" />
            </radialGradient>
          </>
        ) : (
          /* Black (Pink Magenta) Glass Gradient */
          <>
            <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#f472b6" stopOpacity="0.45" />
              <stop offset="40%" stopColor="#db2777" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#9d174d" stopOpacity="0.65" />
            </linearGradient>
            <linearGradient id={borderGradId} x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#9d174d" stopOpacity="0.9" />
              <stop offset="50%" stopColor="#fbcfe8" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0.9" />
            </linearGradient>
            <radialGradient id={coreGradId} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#fdf2f8" stopOpacity="0.9" />
              <stop offset="50%" stopColor="#f472b6" stopOpacity="0.5" />
              <stop offset="100%" stopColor="#db2777" stopOpacity="0" />
            </radialGradient>
          </>
        )}
      </defs>

      {/* Render detailed 16-bit pixel styled layout with glass textures */}
      {type === 'p' && (
        <g>
          {/* Pawn: Detailed 16-bit spherical helmet shape on a tiered base */}
          {/* Base shadow */}
          <path d="M12 52h40v4H12z" fill="#000000" fillOpacity="0.25" />
          
          {/* Main outer crystal shape (Pixel steps) */}
          <path 
            d="M24 12h16v4h4v4h4v4h2v8h-2v4h-4v4h-8v4h12v4h4v4h2v4H10v-4h2v-4h4v-4h12v-4h-8v-4h-4v-4H14v-8h2v-4h4v-4h4v-4z" 
            fill={`url(#${gradientId})`}
            stroke={`url(#${borderGradId})`}
            strokeWidth="2.5"
            strokeLinejoin="miter"
          />

          {/* Internal glowing central node */}
          <circle cx="32" cy="24" r="7" fill={`url(#${coreGradId})`} />
          <path d="M28 20h8v2h-8z" fill="#ffffff" fillOpacity="0.4" />
          
          {/* Secondary 16-bit step reflections (glass specular) */}
          <path d="M26 14h12v2H26zm14 4h2v4h-2zm4 4h2v4h-2zm-28 0h2v4h-2zm4-4h2v4H16z" fill="#ffffff" fillOpacity="0.25" />
          <path d="M14 48h36v2H14z" fill="#ffffff" fillOpacity="0.15" />
        </g>
      )}

      {type === 'r' && (
        <g>
          {/* Rook: Castle tower with detailed battlements & pixel slots */}
          {/* Base shadow */}
          <path d="M10 52h44v4H10z" fill="#000000" fillOpacity="0.25" />
          
          {/* Tower piece (Pixel crenellated outline) */}
          <path 
            d="M14 12h6v4h4v-4h8v4h8v-4h8v4h6v12h-4v16h6v8H10v-8h6V28h-4V12zm6 28h24v2H20zm4-24h4v4h-4zm12 0h4v4h-4z" 
            fill={`url(#${gradientId})`}
            stroke={`url(#${borderGradId})`}
            strokeWidth="2.5"
            strokeLinejoin="miter"
          />

          {/* Glowing chamber core in the castle heart */}
          <rect x="24" y="28" width="16" height="12" rx="2" fill={`url(#${coreGradId})`} />
          
          {/* Archway window light */}
          <path d="M28 34h8v6h-8z" fill={isWhite ? "#22d3ee" : "#f472b6"} fillOpacity="0.7" />
          <path d="M30 32h4v2h-4z" fill="#ffffff" fillOpacity="0.8" />
          
          {/* Glass highlights */}
          <path d="M16 16h4v12h-4zm28 0h4v12h-4zm-28 24h32v2H12z" fill="#ffffff" fillOpacity="0.25" />
        </g>
      )}

      {type === 'n' && (
        <g>
          {/* Knight: Elegant, tiered pixelated horse silhouette with a mane & sharp eye */}
          {/* Base shadow */}
          <path d="M12 52h40v4H12z" fill="#000000" fillOpacity="0.25" />
          
          {/* Horse body outline (pixel art curvature) */}
          <path 
            d="M32 10h12v4h4v8h-4v4h4v4h2v8h-4v4h-4v8h12v4H10v-4h4v-4h-2v-4h2v-8h2v-8h4v-4h6v-4h2v-4zm4 4h4v2h-4z" 
            fill={`url(#${gradientId})`}
            stroke={`url(#${borderGradId})`}
            strokeWidth="2.5"
            strokeLinejoin="miter"
          />

          {/* Glowing Eye of the stallion */}
          <rect x="22" y="18" width="4" height="4" fill="#ffffff" />
          <rect x="23" y="19" width="2" height="2" fill={isWhite ? "#06b6d4" : "#db2777"} />

          {/* Mane Glow and Inner Power lines */}
          <path d="M38 16h6v12h-6zm4 14h4v8h-4z" fill={`url(#${coreGradId})`} />
          <path d="M18 36h14v2H18zm2-6h12v2H20z" fill="#ffffff" fillOpacity="0.15" />
          <path d="M34 12h4v4h-4z" fill="#ffffff" fillOpacity="0.4" />
        </g>
      )}

      {type === 'b' && (
        <g>
          {/* Bishop: Mitre headpiece with pixel cross standard and glowing central core */}
          {/* Base shadow */}
          <path d="M12 52h40v4H12z" fill="#000000" fillOpacity="0.25" />
          
          {/* Mitre Shape outline */}
          <path 
            d="M30 6h4v6h4v4h4v4h4v8h-4v8h4v4h2v8H12v-8h2v-4h4v-8h-4v-8h4v-4h4v-4h4V6zm-8 28h20v2H22z" 
            fill={`url(#${gradientId})`}
            stroke={`url(#${borderGradId})`}
            strokeWidth="2.5"
            strokeLinejoin="miter"
          />

          {/* Mitre Cross Details in 16-bit */}
          <path d="M30 14h4v4h-4zm-2 2h8v2H28z" fill="#ffffff" fillOpacity="0.8" />

          {/* Central orb chamber (sacred crystal) */}
          <circle cx="32" cy="28" r="7" fill={`url(#${coreGradId})`} />
          
          {/* Glass shine curves */}
          <path d="M18 24h4v8h-4zm24 0h4v8h-4zm-24 16h28v2H18z" fill="#ffffff" fillOpacity="0.2" />
        </g>
      )}

      {type === 'q' && (
        <g>
          {/* Queen: High detailed crown with 5 glowing points, faceted crystal jewels */}
          {/* Base shadow */}
          <path d="M10 52h44v4H10z" fill="#000000" fillOpacity="0.25" />
          
          {/* Queen Crown Silhouette outline */}
          <path 
            d="M8 16h4v4h-4zm10-4h4v4h-4zm10-4h4v4h-4zm10 4h4v4h-4zm10 4h4v4h-4zM10 24l4 12h4l4-8V20h4v12h4V16h4v16h4V20h4v8l4 8h4l4-12v20h4v8H6v-8h4V24z" 
            fill={`url(#${gradientId})`}
            stroke={`url(#${borderGradId})`}
            strokeWidth="2.5"
            strokeLinejoin="miter"
          />

          {/* Giant Heart Core Reactor */}
          <polygon points="32,24 42,34 32,44 22,34" fill={`url(#${coreGradId})`} />
          
          {/* Multi jewel emitters on crown tips */}
          <rect x="9" y="17" width="2" height="2" fill="#ffffff" />
          <rect x="19" y="13" width="2" height="2" fill="#ffffff" />
          <rect x="29" y="9" width="4" height="4" fill="#ffffff" />
          <rect x="41" y="13" width="2" height="2" fill="#ffffff" />
          <rect x="51" y="17" width="2" height="2" fill="#ffffff" />

          {/* Royal reflections */}
          <path d="M12 44h40v2H12zm4-6h32v2H16z" fill="#ffffff" fillOpacity="0.2" />
        </g>
      )}

      {type === 'k' && (
        <g>
          {/* King: Grand crown, topped with pixel cross, holding floating glass orb */}
          {/* Base shadow */}
          <path d="M10 52h44v4H10z" fill="#000000" fillOpacity="0.25" />
          
          {/* King Crown & Cross outline */}
          <path 
            d="M30 4h4v4h-4zm-4 4h12v4H26V8zm-12 8h4v4h-4zm24 0h4v4h-4zM10 24l6 10h4l2-8h2v12h16V26h2l2 8h4l6-10v20h4v8H6v-8h4V24z" 
            fill={`url(#${gradientId})`}
            stroke={`url(#${borderGradId})`}
            strokeWidth="2.5"
            strokeLinejoin="miter"
          />

          {/* Levitating central energy crystal core */}
          <circle cx="32" cy="22" r="6" fill={`url(#${coreGradId})`} />
          <circle cx="32" cy="22" r="2" fill="#ffffff" />
          
          {/* Floating magic pixel dust (crown sparkles) */}
          <rect x="20" y="16" width="3" height="3" fill={isWhite ? "#22d3ee" : "#f472b6"} fillOpacity="0.7" />
          <rect x="41" y="16" width="3" height="3" fill={isWhite ? "#22d3ee" : "#f472b6"} fillOpacity="0.7" />

          {/* Specular accents */}
          <path d="M12 44h40v2H12zm6-6h28v2H18z" fill="#ffffff" fillOpacity="0.2" />
        </g>
      )}
    </svg>
  );
};
