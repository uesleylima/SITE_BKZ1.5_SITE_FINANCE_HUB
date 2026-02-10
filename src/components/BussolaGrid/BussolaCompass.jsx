import React, { useEffect, useRef } from 'react';

export default function BussolaCompass({ products, onProductClick }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    drawCompass();
  }, [products]);

  const drawCompass = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    // Ensure high resolution on retina displays if needed, but standard usually works for simple 2D
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = 80;

    // Clear
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Outer golden ring
    ctx.strokeStyle = '#d4af37';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius + 6, 0, Math.PI * 2);
    ctx.stroke();

    // Inner dark circle
    ctx.fillStyle = '#1a1a1a';
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
    ctx.fill();

    // Degree markings
    for (let i = 0; i < 360; i += 10) {
      const rad = (i * Math.PI) / 180;
      const x1 = centerX + Math.cos(rad - Math.PI / 2) * radius;
      const y1 = centerY + Math.sin(rad - Math.PI / 2) * radius;
      
      let lineLength = 6;
      let lineWidth = 1;
      
      if (i % 30 === 0) {
        lineLength = 10;
        lineWidth = 2;
      }
      
      const x2 = centerX + Math.cos(rad - Math.PI / 2) * (radius - lineLength);
      const y2 = centerY + Math.sin(rad - Math.PI / 2) * (radius - lineLength);
      
      ctx.strokeStyle = '#d4af37';
      ctx.lineWidth = lineWidth;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }

    // Cardinal directions
    ctx.fillStyle = '#d4af37';
    ctx.font = 'bold 12px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const cardinals = [
      { label: 'N', angle: 0 },
      { label: 'E', angle: 90 },
      { label: 'S', angle: 180 },
      { label: 'W', angle: 270 }
    ];

    cardinals.forEach(({ label, angle }) => {
      const rad = (angle * Math.PI) / 180;
      const x = centerX + Math.cos(rad - Math.PI / 2) * (radius - 30);
      const y = centerY + Math.sin(rad - Math.PI / 2) * (radius - 30);
      ctx.fillText(label, x, y);
    });

    // Product names
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 9px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    products.forEach((product) => {
      const angleMap = { 'N': 0, 'NE': 45, 'E': 90, 'SE': 135, 'S': 180, 'SO': 225, 'O': 270, 'NO': 315 };
      const angle = angleMap[product.direction] || 0;
      const rad = (angle * Math.PI) / 180;
      const x = centerX + Math.cos(rad - Math.PI / 2) * (radius + 25);
      const y = centerY + Math.sin(rad - Math.PI / 2) * (radius + 25);
      ctx.fillText(product.name, x, y);
    });

    // Inner circles
    ctx.strokeStyle = '#444444';
    ctx.lineWidth = 1;
    
    for (let i = 0.3; i < 1; i += 0.2) {
      ctx.beginPath();
      ctx.arc(centerX, centerY, radius * i, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Center circle
    ctx.fillStyle = '#d4af37';
    ctx.beginPath();
    ctx.arc(centerX, centerY, 8, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(centerX, centerY, 4, 0, Math.PI * 2);
    ctx.fill();

    // Find hottest and draw needle
    if (products.length > 0) {
      const hottest = products.reduce((prev, current) => 
        (current.strength || 0) > (prev.strength || 0) ? current : prev
      , products[0]);

      const angleMap = { 'N': 0, 'NE': 45, 'E': 90, 'SE': 135, 'S': 180, 'SO': 225, 'O': 270, 'NO': 315 };
      const needleAngle = angleMap[hottest.direction] || 0;
      const needleRad = (needleAngle * Math.PI) / 180;
      const needleLength = radius * 0.65;
      const needleX = centerX + Math.cos(needleRad - Math.PI / 2) * needleLength;
      const needleY = centerY + Math.sin(needleRad - Math.PI / 2) * needleLength;

      // Needle
      ctx.strokeStyle = '#dc2626';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(centerX, centerY);
      ctx.lineTo(needleX, needleY);
      ctx.stroke();

      // Needle head
      const headSize = 6;
      const headRad = needleRad - Math.PI / 2;
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.moveTo(needleX, needleY);
      ctx.lineTo(
        needleX + Math.cos(headRad + Math.PI / 6) * headSize,
        needleY + Math.sin(headRad + Math.PI / 6) * headSize
      );
      ctx.lineTo(
        needleX + Math.cos(headRad - Math.PI / 6) * headSize,
        needleY + Math.sin(headRad - Math.PI / 6) * headSize
      );
      ctx.closePath();
      ctx.fill();
    }
  };

  return (
    <div className="flex justify-center mb-4">
      <canvas
        ref={canvasRef}
        width={300}
        height={300}
        className="w-full max-w-xs rounded-full shadow-lg border border-gray-200"
      />
    </div>
  );
}