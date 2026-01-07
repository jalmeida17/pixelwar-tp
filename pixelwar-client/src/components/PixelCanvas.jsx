import { useEffect, useRef, useState } from 'react';
import './PixelCanvas.css';

const PixelCanvas = () => {
  const canvasRef = useRef(null);
  const wsRef = useRef(null);
  const [pageId] = useState(() => Math.floor(Math.random() * 100));
  const [connectionStatus, setConnectionStatus] = useState('Connecting...');

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');

    // Connect to WebSocket server
    const ws = new WebSocket('ws://localhost:8080');
    wsRef.current = ws;

    ws.onopen = () => {
      console.log('WebSocket connected');
      setConnectionStatus('Connected');
    };

    ws.onmessage = (event) => {
      const { action, data } = JSON.parse(event.data);
      console.log(action, data);

      if (action === 'draw') {
        ctx.fillStyle = data.color;
        ctx.fillRect(data.x, data.y, 10, 10);
      } else if (action === 'init') {
        Object.values(data).forEach((p) => {
          console.log(p.color, p.x, p.y);
          ctx.fillStyle = p.color;
          ctx.fillRect(p.x, p.y, 10, 10);
        });
      }
    };

    ws.onclose = (event) => {
      console.log('WebSocket is closed:', event.reason);
      setConnectionStatus('Disconnected');
    };

    ws.onerror = (error) => {
      console.error('WebSocket error:', error);
      setConnectionStatus('Error');
    };

    // Cleanup function
    return () => {
      if (ws.readyState === WebSocket.OPEN) {
        ws.close();
      }
    };
  }, []);

  const handleCanvasClick = (event) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const id = `${x},${y}`;

    const pixelData = {
      action: 'draw',
      data: { id, x, y, color: 'black' },
      id: pageId
    };

    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(pixelData));
    } else {
      console.error('WebSocket is not open:', wsRef.current?.readyState);
    }
  };

  return (
    <div className="pixel-canvas-container">
      <h1 style={{color: 'black'}}>Pixel War</h1>
      <div className="status">Status: {connectionStatus} | Page ID: {pageId}</div>
      <canvas
        ref={canvasRef}
        width="500"
        height="500"
        onClick={handleCanvasClick}
      />
    </div>
  );
};

export default PixelCanvas;
