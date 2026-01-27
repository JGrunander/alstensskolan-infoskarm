interface AnalogClockProps {
  time: Date;
  className?: string;
}

const AnalogClock = ({ time, className = "" }: AnalogClockProps) => {
  const hours = time.getHours() % 12;
  const minutes = time.getMinutes();
  const seconds = time.getSeconds();

  // Calculate rotation angles
  const hourAngle = (hours * 30) + (minutes * 0.5);
  const minuteAngle = (minutes * 6) + (seconds * 0.1);
  const secondAngle = seconds * 6;

  // All 12 hours for outer ring
  const hours12 = [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
  // 24-hour markings for inner ring
  const hours24 = [24, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23];

  return (
    <div className={`relative ${className}`}>
      <svg viewBox="0 0 100 100" className="w-full h-full">
        {/* Clock face - outer ring */}
        <circle
          cx="50"
          cy="50"
          r="47"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          className="text-white"
        />
        
        {/* Hour tick marks */}
        {[...Array(12)].map((_, i) => {
          const angle = (i * 30 - 90) * (Math.PI / 180);
          const x1 = 50 + 44 * Math.cos(angle);
          const y1 = 50 + 44 * Math.sin(angle);
          const x2 = 50 + 47 * Math.cos(angle);
          const y2 = 50 + 47 * Math.sin(angle);
          return (
            <line
              key={i}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke="currentColor"
              strokeWidth="1.5"
              className="text-white"
            />
          );
        })}
        
        {/* 12-hour numbers - outer ring */}
        {hours12.map((num, idx) => {
          const angle = (idx * 30 - 90) * (Math.PI / 180);
          const x = 50 + 38 * Math.cos(angle);
          const y = 50 + 38 * Math.sin(angle);
          return (
            <text
              key={num}
              x={x}
              y={y}
              textAnchor="middle"
              dominantBaseline="central"
              className="fill-white"
              style={{
                fontSize: "9px",
                fontWeight: "500",
                fontFamily: "'Times New Roman', Georgia, serif",
                fontStyle: "italic",
              }}
            >
              {num}
            </text>
          );
        })}
        
        {/* 24-hour numbers - inner ring */}
        {hours24.map((num, idx) => {
          const angle = (idx * 30 - 90) * (Math.PI / 180);
          const x = 50 + 29 * Math.cos(angle);
          const y = 50 + 29 * Math.sin(angle);
          return (
            <text
              key={num}
              x={x}
              y={y}
              textAnchor="middle"
              dominantBaseline="central"
              className="fill-white/70"
              style={{
                fontSize: "6px",
                fontWeight: "400",
                fontFamily: "'Times New Roman', Georgia, serif",
                fontStyle: "italic",
              }}
            >
              {num}
            </text>
          );
        })}
        
        {/* Hour hand - ornate arrow style */}
        <g style={{ transformOrigin: "50px 50px", transform: `rotate(${hourAngle}deg)` }}>
          {/* Main body */}
          <polygon
            points="50,25 47,45 50,48 53,45"
            className="fill-white"
          />
          {/* Arrow head */}
          <polygon
            points="50,22 46,30 50,28 54,30"
            className="fill-white"
          />
          {/* Tail */}
          <line
            x1="50"
            y1="48"
            x2="50"
            y2="58"
            stroke="currentColor"
            strokeWidth="2"
            className="text-white"
          />
        </g>
        
        {/* Minute hand - long ornate arrow style */}
        <g style={{ transformOrigin: "50px 50px", transform: `rotate(${minuteAngle}deg)` }}>
          {/* Main body */}
          <polygon
            points="50,12 48,42 50,46 52,42"
            className="fill-white"
          />
          {/* Arrow head */}
          <polygon
            points="50,8 46,18 50,15 54,18"
            className="fill-white"
          />
          {/* Decorative circle near tip */}
          <circle
            cx="50"
            cy="20"
            r="2"
            fill="none"
            stroke="currentColor"
            strokeWidth="1"
            className="text-white"
          />
          {/* Tail */}
          <line
            x1="50"
            y1="46"
            x2="50"
            y2="60"
            stroke="currentColor"
            strokeWidth="1.5"
            className="text-white"
          />
        </g>
        
        {/* Second hand - thin elegant */}
        <line
          x1="50"
          y1="58"
          x2="50"
          y2="15"
          stroke="currentColor"
          strokeWidth="1"
          strokeLinecap="round"
          className="text-white/80"
          style={{
            transformOrigin: "50px 50px",
            transform: `rotate(${secondAngle}deg)`,
          }}
        />
        
        {/* Center ornament - sun burst style */}
        <circle
          cx="50"
          cy="50"
          r="4"
          className="fill-white"
        />
        {/* Sun rays */}
        {[...Array(8)].map((_, i) => {
          const angle = (i * 45) * (Math.PI / 180);
          const x1 = 50 + 4 * Math.cos(angle);
          const y1 = 50 + 4 * Math.sin(angle);
          const x2 = 50 + 7 * Math.cos(angle);
          const y2 = 50 + 7 * Math.sin(angle);
          return (
            <line
              key={i}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke="currentColor"
              strokeWidth="1"
              className="text-white"
            />
          );
        })}
      </svg>
      
      {/* Glow effect */}
      <div className="absolute inset-0 rounded-full bg-white/5 blur-md -z-10" />
    </div>
  );
};

export default AnalogClock;