import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

/**
 * SVG bar chart showing recording activity for the last 7 days.
 * @param {Object} props
 * @param {Array} props.recordings - recording metadata array
 */
export function ActivityChart({ recordings = [] }) {
  const [hoveredIndex, setHoveredIndex] = useState(null);

  const chartData = useMemo(() => {
    const days = [];
    const now = new Date();

    for (let i = 6; i >= 0; i--) {
      const date = new Date(now);
      date.setDate(date.getDate() - i);
      date.setHours(0, 0, 0, 0);
      const dayStart = date.getTime();
      const dayEnd = dayStart + 86400000;

      const count = recordings.filter(
        (r) => r.createdAt >= dayStart && r.createdAt < dayEnd
      ).length;

      days.push({
        label: date.toLocaleDateString('en-US', { weekday: 'short' }),
        count,
        date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      });
    }
    return days;
  }, [recordings]);

  const maxCount = Math.max(...chartData.map((d) => d.count), 1);
  const chartHeight = 140;
  const barWidth = 32;
  const gap = 20; // Increased gap slightly for breathing room
  const chartWidth = chartData.length * (barWidth + gap) - gap;

  return (
    <div
      className="glass-card"
      style={{
        padding: '24px',
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        background: 'var(--card-bg)',
        border: '1px solid var(--border-color)',
        borderRadius: 'var(--radius-lg)',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h3
          style={{
            fontFamily: "'Plus Jakarta Sans', sans-serif",
            fontSize: '14px',
            fontWeight: 700,
            color: 'var(--text-primary)',
            letterSpacing: '-0.015em',
            margin: 0,
          }}
        >
          Recording Activity
        </h3>
        <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontFamily: "'Inter', sans-serif", fontWeight: 500 }}>
          Last 7 Days
        </span>
      </div>

      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'flex-end', flex: 1, width: '100%' }}>
        <svg
          width="100%"
          height={chartHeight + 40}
          viewBox={`0 0 ${chartWidth + 20} ${chartHeight + 40}`}
          style={{ overflow: 'visible', maxWidth: '480px' }}
        >
          {/* Subtle grid lines background */}
          {[0, 0.25, 0.5, 0.75, 1].map((ratio, index) => {
            const lineY = chartHeight * ratio;
            return (
              <line
                key={index}
                x1={10}
                y1={lineY}
                x2={chartWidth + 10}
                y2={lineY}
                stroke="var(--surface-3)"
                strokeOpacity={0.4}
                strokeWidth={1}
                strokeDasharray="4 4"
              />
            );
          })}

          {chartData.map((day, i) => {
            const barHeight = maxCount > 0 ? (day.count / maxCount) * chartHeight : 0;
            const x = i * (barWidth + gap) + 10;
            const y = chartHeight - barHeight;
            const isHovered = hoveredIndex === i;
            const isDimmed = hoveredIndex !== null && hoveredIndex !== i;

            return (
              <g 
                key={i} 
                onMouseEnter={() => setHoveredIndex(i)}
                onMouseLeave={() => setHoveredIndex(null)}
                style={{ cursor: 'pointer' }}
              >
                {/* Bar background track */}
                <rect
                  x={x}
                  y={0}
                  width={barWidth}
                  height={chartHeight}
                  rx={8}
                  fill="var(--surface-2)"
                  fillOpacity={0.6}
                  style={{ transition: 'fill-opacity 0.25s' }}
                />

                {/* Animated value bar */}
                <motion.rect
                  x={x}
                  initial={{ y: chartHeight, height: 0 }}
                  animate={{ y, height: barHeight }}
                  transition={{ duration: 0.6, delay: i * 0.05, ease: [0.22, 1, 0.36, 1] }}
                  width={barWidth}
                  rx={8}
                  fill="url(#mulberry-gradient)"
                  opacity={isDimmed ? 0.5 : 1}
                  style={{ transition: 'opacity 0.25s, fill 0.25s' }}
                />

                {/* Day label */}
                <text
                  x={x + barWidth / 2}
                  y={chartHeight + 20}
                  textAnchor="middle"
                  fill={isHovered ? 'var(--text-primary)' : 'var(--text-muted)'}
                  fontSize="10"
                  fontWeight={isHovered ? '700' : '600'}
                  fontFamily="Inter"
                  style={{ transition: 'fill 0.2s, font-weight 0.2s' }}
                >
                  {day.label}
                </text>

                {/* SVG Tooltip */}
                <AnimatePresence>
                  {isHovered && (
                    <motion.g
                      initial={{ opacity: 0, scale: 0.9, y: 5 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.9, y: 5 }}
                      transition={{ duration: 0.15 }}
                    >
                      {/* Tooltip Background */}
                      <rect
                        x={x + barWidth / 2 - 32}
                        y={Math.max(y - 32, 2)}
                        width="64"
                        height="20"
                        rx="6"
                        fill="var(--text-primary)"
                        filter="drop-shadow(0 2px 4px rgba(0,0,0,0.12))"
                      />
                      {/* Tooltip Text */}
                      <text
                        x={x + barWidth / 2}
                        y={Math.max(y - 19, 15)}
                        textAnchor="middle"
                        fill="var(--card-bg)"
                        fontSize="9"
                        fontWeight="700"
                        fontFamily="Inter"
                      >
                        {day.count} {day.count === 1 ? 'video' : 'videos'}
                      </text>
                      {/* Tooltip arrow */}
                      <polygon
                        points={`${x + barWidth / 2 - 4},${Math.max(y - 12, 22)} ${x + barWidth / 2 + 4},${Math.max(y - 12, 22)} ${x + barWidth / 2},${Math.max(y - 8, 26)}`}
                        fill="var(--text-primary)"
                      />
                    </motion.g>
                  )}
                </AnimatePresence>
              </g>
            );
          })}
          {/* Gradient definition */}
          <defs>
            <linearGradient id="mulberry-gradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#E57399" />
              <stop offset="100%" stopColor="#C93B69" />
            </linearGradient>
          </defs>
        </svg>
      </div>
    </div>
  );
}

