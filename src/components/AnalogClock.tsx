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
        {/* Clock face */}
        <circle
          cx="50"
          cy="50"
          r="44"
          fill="none"
          stroke="currentColor"
          strokeWidth="5"
          className="text-yellow-400"
        />
        
        {/* Hour markers */}
        {[...Array(12)].map((_, i) => {
          const angle = (i * 30 - 90) * (Math.PI / 180);
          const x1 = 50 + 38 * Math.cos(angle);
          const y1 = 50 + 38 * Math.sin(angle);
          const x2 = 50 + 42 * Math.cos(angle);
          const y2 = 50 + 42 * Math.sin(angle);
          return (
            <line
              key={i}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke="currentColor"
              strokeWidth={i % 3 === 0 ? "5" : "2.5"}
              className="text-yellow-400"
            />
          );
        })}
        
        {/* Hour hand */}
        <line
          x1="50"
          y1="50"
          x2="50"
          y2="25"
          stroke="currentColor"
          strokeWidth="6"
          strokeLinecap="round"
          className="text-yellow-400"
          style={{
            transformOrigin: "50px 50px",
            transform: `rotate(${hourAngle}deg)`,
          }}
        />
        
        {/* Minute hand */}
        <line
          x1="50"
          y1="50"
          x2="50"
          y2="15"
          stroke="currentColor"
          strokeWidth="4.5"
          strokeLinecap="round"
          className="text-yellow-300"
          style={{
            transformOrigin: "50px 50px",
            transform: `rotate(${minuteAngle}deg)`,
          }}
        />
        
        {/* Second hand */}
        <line
          x1="50"
          y1="50"
          x2="50"
          y2="12"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          className="text-yellow-200"
          style={{
            transformOrigin: "50px 50px",
            transform: `rotate(${secondAngle}deg)`,
          }}
        />
        
        {/* Center dot */}
        <circle
          cx="50"
          cy="50"
          r="5"
          className="fill-yellow-400"
        />
      </svg>
      
      {/* Glow effect */}
      <div className="absolute inset-0 rounded-full bg-yellow-400/20 blur-md -z-10" />
    </div>
  );
};

export default AnalogClock;