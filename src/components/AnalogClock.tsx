interface AnalogClockProps {
  time: Date;
  className?: string;
}

const AnalogClock = ({ time, className = "" }: AnalogClockProps) => {
  const hours = time.getHours() % 12;
  const minutes = time.getMinutes();
  const seconds = time.getSeconds();

  // Calculate rotation angles
  const hourAngle = (hours * 30) + (minutes * 0.5); // 30 degrees per hour + 0.5 per minute
  const minuteAngle = (minutes * 6) + (seconds * 0.1); // 6 degrees per minute
  const secondAngle = seconds * 6; // 6 degrees per second

  return (
    <div className={`relative ${className}`}>
      <svg viewBox="0 0 100 100" className="w-full h-full">
        {/* Clock face background with subtle gradient */}
        <defs>
          <radialGradient id="clockFaceGradient" cx="30%" cy="30%" r="70%">
            <stop offset="0%" stopColor="rgba(255,255,255,0.08)" />
            <stop offset="100%" stopColor="rgba(0,0,0,0.15)" />
          </radialGradient>
          <filter id="shadowFilter" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="1" stdDeviation="1" floodOpacity="0.3" />
          </filter>
        </defs>
        
        {/* Clock face background */}
        <circle
          cx="50"
          cy="50"
          r="44"
          fill="url(#clockFaceGradient)"
          className="opacity-50"
        />
        
        {/* Clock face - outer ring with bevel effect */}
        <circle
          cx="50"
          cy="50"
          r="46"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          className="text-foreground"
        />
        <circle
          cx="50"
          cy="50"
          r="44"
          fill="none"
          stroke="currentColor"
          strokeWidth="1"
          className="text-foreground/40"
        />
        
        {/* Minute markers - 60 small ticks */}
        {[...Array(60)].map((_, i) => {
          const angle = (i * 6 - 90) * (Math.PI / 180);
          const isHourMark = i % 5 === 0;
          // Skip hour positions - those have their own markers or numbers
          if (isHourMark) return null;
          const x1 = 50 + 40 * Math.cos(angle);
          const y1 = 50 + 40 * Math.sin(angle);
          const x2 = 50 + 43 * Math.cos(angle);
          const y2 = 50 + 43 * Math.sin(angle);
          return (
            <line
              key={`min-${i}`}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke="currentColor"
              strokeWidth="0.8"
              className="text-foreground/50"
            />
          );
        })}
        
        {/* Hour markers - thicker lines */}
        {[...Array(12)].map((_, i) => {
          const angle = (i * 30 - 90) * (Math.PI / 180);
          const isQuarterHour = i % 3 === 0;
          // Skip markers where numbers will be
          if (isQuarterHour) return null;
          const x1 = 50 + 35 * Math.cos(angle);
          const y1 = 50 + 35 * Math.sin(angle);
          const x2 = 50 + 43 * Math.cos(angle);
          const y2 = 50 + 43 * Math.sin(angle);
          return (
            <line
              key={`hour-${i}`}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              className="text-foreground"
            />
          );
        })}
        
        {/* Hour numbers - classic style */}
        {[12, 3, 6, 9].map((num) => {
          const i = num === 12 ? 0 : num;
          const angle = (i * 30 - 90) * (Math.PI / 180);
          const x = 50 + 30 * Math.cos(angle);
          const y = 50 + 30 * Math.sin(angle);
          return (
            <text
              key={num}
              x={x}
              y={y}
              textAnchor="middle"
              dominantBaseline="central"
              className="fill-white"
              style={{
                fontSize: "11px",
                fontWeight: "600",
                fontFamily: "'Georgia', 'Times New Roman', serif",
                letterSpacing: "0.3px",
              }}
            >
              {num}
            </text>
          );
        })}
        
        {/* Hour hand - with shadow */}
        <g style={{ transformOrigin: "50px 50px", transform: `rotate(${hourAngle}deg)` }} filter="url(#shadowFilter)">
          <polygon
            points="50,26 46.5,47 50,52 53.5,47"
            className="fill-foreground"
          />
          {/* Hour hand highlight */}
          <line x1="50" y1="28" x2="50" y2="45" stroke="rgba(255,255,255,0.2)" strokeWidth="1" />
        </g>
        
        {/* Minute hand - with shadow */}
        <g style={{ transformOrigin: "50px 50px", transform: `rotate(${minuteAngle}deg)` }} filter="url(#shadowFilter)">
          <polygon
            points="50,16 47.5,47 50,52 52.5,47"
            className="fill-foreground"
          />
          {/* Minute hand highlight */}
          <line x1="50" y1="18" x2="50" y2="44" stroke="rgba(255,255,255,0.2)" strokeWidth="0.8" />
        </g>
        
        {/* Second hand - red accent like real clocks */}
        <g style={{ transformOrigin: "50px 50px", transform: `rotate(${secondAngle}deg)` }}>
          <line
            x1="50"
            y1="58"
            x2="50"
            y2="14"
            stroke="#dc2626"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
          {/* Counterweight */}
          <circle cx="50" cy="56" r="2" fill="#dc2626" />
        </g>
        
        {/* Center cap - layered for depth */}
        <circle cx="50" cy="50" r="5" className="fill-foreground" />
        <circle cx="50" cy="50" r="3.5" fill="#1a1a1a" />
        <circle cx="50" cy="50" r="2" fill="#dc2626" />
        <circle cx="50" cy="50" r="1" fill="#1a1a1a" />
      </svg>
      
      {/* Glow effect */}
      <div className="absolute inset-0 rounded-full bg-foreground/10 blur-md -z-10" />
    </div>
  );
};

export default AnalogClock;