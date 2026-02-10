import React, { useEffect, useRef } from 'react';

export default function CompassChart({ scores }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = 80;

    // Clear canvas
    ctx.fillStyle = '#1a2a4a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw circle
    ctx.strokeStyle = '#4a6fa5';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
    ctx.stroke();

    // Draw quadrants
    ctx.strokeStyle = '#2a4a7a';
    ctx.lineWidth = 1;
    ctx.setLineDash([5, 5]);
    
    // Vertical line
    ctx.beginPath();
    ctx.moveTo(centerX, centerY - radius);
    ctx.lineTo(centerX, centerY + radius);
    ctx.stroke();
    
    // Horizontal line
    ctx.beginPath();
    ctx.moveTo(centerX - radius, centerY);
    ctx.lineTo(centerX + radius, centerY);
    ctx.stroke();
    
    ctx.setLineDash([]);

    // Draw pointers
    const horizons = [
      { name: 'Curto prazo', score: scores.curto, angle: -90, color: '#f59e0b' },
      { name: 'Médio prazo', score: scores.medio, angle: -30, color: '#3b82f6' },
      { name: 'Longo prazo', score: scores.longo, angle: 30, color: '#10b981' }
    ];

    horizons.forEach(horizon => {
      const angle = (horizon.angle * Math.PI) / 180;
      const x = centerX + radius * Math.cos(angle);
      const y = centerY + radius * Math.sin(angle);

      // Draw line
      ctx.strokeStyle = horizon.color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(centerX, centerY);
      ctx.lineTo(x, y);
      ctx.stroke();

      // Draw point
      ctx.fillStyle = horizon.color;
      ctx.beginPath();
      ctx.arc(x, y, 6, 0, Math.PI * 2);
      ctx.fill();

      // Draw label
      ctx.fillStyle = horizon.color;
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(horizon.name, x + 30, y + 5);
    });

    // Draw center point
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(centerX, centerY, 4, 0, Math.PI * 2);
    ctx.fill();
  }, [scores]);

  return (
    <canvas
      ref={canvasRef}
      width={300}
      height={300}
      className="w-full max-w-sm mx-auto rounded-full bg-[#1a2a4a] shadow-inner"
    />
  );
}