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
        {/* Clock face - outer ring */}
        <circle
          cx="50"
          cy="50"
          r="46"
          fill="none"
          stroke="currentColor"
          strokeWidth="4"
          className="text-foreground"
        />
        
        {/* Clock face - inner ring */}
        <circle
          cx="50"
          cy="50"
          r="41"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          className="text-foreground/60"
        />
        
        {/* Hour markers */}
        {[...Array(12)].map((_, i) => {
          const angle = (i * 30 - 90) * (Math.PI / 180);
          const isQuarterHour = i % 3 === 0;
          // Skip markers where numbers will be
          if (isQuarterHour) return null;
          const x1 = 50 + 34 * Math.cos(angle);
          const y1 = 50 + 34 * Math.sin(angle);
          const x2 = 50 + 41 * Math.cos(angle);
          const y2 = 50 + 41 * Math.sin(angle);
          return (
            <line
              key={i}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke="currentColor"
              strokeWidth="2.5"
              className="text-foreground/80"
            />
          );
        })}
        
        {/* Hour numbers - vintage Roman-inspired style */}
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
                fontSize: "12px",
                fontWeight: "500",
                fontFamily: "'Palatino Linotype', 'Book Antiqua', Palatino, 'Times New Roman', serif",
                letterSpacing: "0.5px",
                fontStyle: "italic",
              }}
            >
              {num}
            </text>
          );
        })}
        
        {/* Hour hand - ornate style */}
        <g style={{ transformOrigin: "50px 50px", transform: `rotate(${hourAngle}deg)` }}>
          <polygon
            points="50,28 46,48 50,53 54,48"
            className="fill-foreground"
          />
        </g>
        
        {/* Minute hand - ornate style */}
        <g style={{ transformOrigin: "50px 50px", transform: `rotate(${minuteAngle}deg)` }}>
          <polygon
            points="50,18 47,48 50,53 53,48"
            className="fill-foreground"
          />
        </g>
        
        {/* Second hand - thin elegant */}
        <line
          x1="50"
          y1="55"
          x2="50"
          y2="15"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          className="text-foreground"
          style={{
            transformOrigin: "50px 50px",
            transform: `rotate(${secondAngle}deg)`,
          }}
        />
        
        {/* Center ornament */}
        <circle
          cx="50"
          cy="50"
          r="5"
          className="fill-foreground"
        />
        <circle
          cx="50"
          cy="50"
          r="3"
          className="fill-background"
        />
        <circle
          cx="50"
          cy="50"
          r="1.5"
          className="fill-foreground"
        />
      </svg>
      
      {/* Glow effect */}
      <div className="absolute inset-0 rounded-full bg-foreground/10 blur-md -z-10" />
    </div>
  );
};

export default AnalogClock;