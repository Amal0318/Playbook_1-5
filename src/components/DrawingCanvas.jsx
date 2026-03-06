import React, { useRef, useEffect, useState, useCallback } from 'react';
import '../styles/drawingcanvas.css';

/**
 * DrawingCanvas Component
 * A fully interactive HTML5 canvas drawing tool for kids.
 * Features: colour palette, brush sizes, eraser, undo, clear, download.
 * Calls onSave(dataURL) whenever the stroke is lifted (mouseup / touchend).
 */

const COLORS = [
  '#e74c3c', // red
  '#e67e22', // orange
  '#f1c40f', // yellow
  '#2ecc71', // green
  '#3498db', // blue
  '#9b59b6', // purple
  '#e91e8c', // pink
  '#1abc9c', // teal
  '#ffffff', // white
  '#2d3436', // dark / black
];

const BRUSH_SIZES = [
  { label: '●', value: 4,  title: 'Thin' },
  { label: '●', value: 10, title: 'Medium' },
  { label: '●', value: 20, title: 'Thick' },
  { label: '●', value: 36, title: 'Chunky' },
];

const DrawingCanvas = ({ onSave, initialDataUrl = null }) => {
  const canvasRef    = useRef(null);
  const isDrawing    = useRef(false);
  const lastPos      = useRef(null);
  const historyRef   = useRef([]);   // array of ImageData snapshots for undo

  const [activeColor, setActiveColor] = useState('#3498db');
  const [brushSize,   setBrushSize]   = useState(10);
  const [isEraser,    setIsEraser]    = useState(false);
  const [canUndo,     setCanUndo]     = useState(false);
  const [saved,       setSaved]       = useState(false);

  /* ---------- helpers ---------- */
  const getCtx = () => canvasRef.current?.getContext('2d');

  /** Convert pointer/touch event to canvas-relative coordinates */
  const getPos = (e) => {
    const canvas = canvasRef.current;
    const rect   = canvas.getBoundingClientRect();
    const scaleX = canvas.width  / rect.width;
    const scaleY = canvas.height / rect.height;

    if (e.touches) {
      return {
        x: (e.touches[0].clientX - rect.left) * scaleX,
        y: (e.touches[0].clientY - rect.top)  * scaleY,
      };
    }
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top)  * scaleY,
    };
  };

  /** Save a snapshot so we can undo */
  const pushHistory = useCallback(() => {
    const ctx = getCtx();
    if (!ctx) return;
    const snap = ctx.getImageData(0, 0, canvasRef.current.width, canvasRef.current.height);
    historyRef.current.push(snap);
    if (historyRef.current.length > 40) historyRef.current.shift(); // cap memory
    setCanUndo(true);
  }, []);

  /** Draw a smooth line segment */
  const drawSegment = useCallback((from, to) => {
    const ctx = getCtx();
    if (!ctx) return;
    ctx.globalCompositeOperation = isEraser ? 'destination-out' : 'source-over';
    ctx.strokeStyle = isEraser ? 'rgba(0,0,0,1)' : activeColor;
    ctx.lineWidth   = isEraser ? brushSize * 2 : brushSize;
    ctx.lineCap     = 'round';
    ctx.lineJoin    = 'round';
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(to.x,   to.y);
    ctx.stroke();
  }, [activeColor, brushSize, isEraser]);

  /* ---------- initialise canvas + load saved drawing ---------- */
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    // Fill white background
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    if (initialDataUrl) {
      const img = new Image();
      img.onload = () => ctx.drawImage(img, 0, 0);
      img.src = initialDataUrl;
    }
  }, []); // run once on mount

  /* ---------- pointer events (mouse) ---------- */
  const onMouseDown = (e) => {
    e.preventDefault();
    pushHistory();
    isDrawing.current = true;
    lastPos.current   = getPos(e);
    // draw a dot for single clicks
    const ctx = getCtx();
    const pos = lastPos.current;
    ctx.globalCompositeOperation = isEraser ? 'destination-out' : 'source-over';
    ctx.fillStyle = isEraser ? 'rgba(0,0,0,1)' : activeColor;
    ctx.beginPath();
    ctx.arc(pos.x, pos.y, (isEraser ? brushSize : brushSize / 2), 0, Math.PI * 2);
    ctx.fill();
  };

  const onMouseMove = (e) => {
    if (!isDrawing.current) return;
    e.preventDefault();
    const pos = getPos(e);
    drawSegment(lastPos.current, pos);
    lastPos.current = pos;
  };

  const onMouseUp = (e) => {
    if (!isDrawing.current) return;
    isDrawing.current = false;
    // notify parent with the current drawing
    const dataUrl = canvasRef.current.toDataURL('image/png');
    if (onSave) onSave(dataUrl);
  };

  /* ---------- touch events ---------- */
  const onTouchStart = (e) => { onMouseDown(e); };
  const onTouchMove  = (e) => { onMouseMove(e); };
  const onTouchEnd   = (e) => { onMouseUp(e);   };

  /* ---------- toolbar actions ---------- */
  const handleUndo = () => {
    if (!historyRef.current.length) return;
    const snap = historyRef.current.pop();
    getCtx().putImageData(snap, 0, 0);
    setCanUndo(historyRef.current.length > 0);
    const dataUrl = canvasRef.current.toDataURL('image/png');
    if (onSave) onSave(dataUrl);
  };

  const handleClear = () => {
    pushHistory();
    const ctx    = getCtx();
    const canvas = canvasRef.current;
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    if (onSave) onSave(null);
  };

  const handleDownload = () => {
    const dataUrl = canvasRef.current.toDataURL('image/png');
    const a       = document.createElement('a');
    a.href        = dataUrl;
    a.download    = 'my-design-thinking-idea.png';
    a.click();
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleColorPick = (c) => {
    setActiveColor(c);
    setIsEraser(false);
  };

  return (
    <div className="drawing-canvas-wrap">

      {/* ── Top toolbar ── */}
      <div className="dc-toolbar">

        {/* Colour palette */}
        <div className="dc-section" aria-label="Colour palette">
          {COLORS.map(c => (
            <button
              key={c}
              title={c}
              aria-label={`Pick colour ${c}`}
              className={`dc-color-btn${activeColor === c && !isEraser ? ' dc-color-btn--active' : ''}`}
              style={{ background: c, border: c === '#ffffff' ? '2px solid #ccc' : `2px solid ${c}` }}
              onClick={() => handleColorPick(c)}
            />
          ))}
        </div>

        {/* Brush size */}
        <div className="dc-section dc-section--sizes" aria-label="Brush size">
          {BRUSH_SIZES.map(bs => (
            <button
              key={bs.value}
              title={bs.title}
              aria-label={`${bs.title} brush`}
              className={`dc-size-btn${brushSize === bs.value && !isEraser ? ' dc-size-btn--active' : ''}`}
              onClick={() => { setBrushSize(bs.value); setIsEraser(false); }}
            >
              <span style={{ fontSize: `${bs.value * 0.5 + 4}px`, lineHeight: 1 }}>●</span>
            </button>
          ))}
        </div>

        {/* Tools */}
        <div className="dc-section dc-section--tools">
          <button
            title="Eraser"
            aria-label="Eraser"
            className={`dc-tool-btn${isEraser ? ' dc-tool-btn--active' : ''}`}
            onClick={() => setIsEraser(v => !v)}
          >Eraser</button>

          <button
            title="Undo last stroke"
            aria-label="Undo"
            className="dc-tool-btn"
            onClick={handleUndo}
            disabled={!canUndo}
          >Undo</button>

          <button
            title="Clear canvas"
            aria-label="Clear"
            className="dc-tool-btn dc-tool-btn--danger"
            onClick={handleClear}
          >Clear</button>

          <button
            title="Download your drawing as PNG"
            aria-label="Save image"
            className={`dc-tool-btn dc-tool-btn--save${saved ? ' dc-tool-btn--saved' : ''}`}
            onClick={handleDownload}
          >{saved ? 'Saved!' : 'Save'}</button>
        </div>
      </div>

      {/* ── Canvas ── */}
      <div className="dc-canvas-container">
        <canvas
          ref={canvasRef}
          width={900}
          height={500}
          className={`dc-canvas${isEraser ? ' dc-canvas--eraser' : ''}`}
          onMouseDown={onMouseDown}
          onMouseMove={onMouseMove}
          onMouseUp={onMouseUp}
          onMouseLeave={onMouseUp}
          onTouchStart={onTouchStart}
          onTouchMove={onTouchMove}
          onTouchEnd={onTouchEnd}
          aria-label="Drawing canvas"
        />
        {/* active-tool badge */}
        <div className="dc-active-tool">
          <span
            className="dc-preview-dot"
            style={{
              width:      `${isEraser ? brushSize * 2 : brushSize}px`,
              height:     `${isEraser ? brushSize * 2 : brushSize}px`,
              background: isEraser ? '#ccc' : activeColor,
              border:     isEraser ? '2px dashed #999' : 'none',
            }}
          />
          <span className="dc-preview-label">{isEraser ? 'Eraser' : 'Pen'}</span>
        </div>
      </div>
    </div>
  );
};

export default DrawingCanvas;
