import React from 'react';

export default function GoldCoinLoader({
  size = 140,
  speed = 2.2,
  dropOnMount = true,
  showGlow = true,
  showShadow = true,
  className = '',
  style = {},
}) {
  const pixelSize = Number(size) || 140;
  const sunburstRays = Array.from({ length: 32 }, (_, i) => (i * 360) / 32);

  const renderCoinFace = (id) => (
  <img
    src="/laoder-removebg-preview.png"
    alt="Campus Coin"
    style={{
      width: '220%',
      height: '280%',
      objectFit: 'cover',
      borderRadius: '50%',
      display: 'flex',
      justifyContent:'center'
    }}
  />
);

  return (
    <div
      className={className}
      style={{
        display: 'inline-flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
        userSelect: 'none',
        ...style,
      }}
      role="progressbar"
      aria-label="Campus Coin 3D Loader"
    >
      <style>{`
        @keyframes ccSpin3D360 {
          0% { transform: rotateY(0deg); }
          100% { transform: rotateY(360deg); }
        }
        @keyframes ccRigidDrop {
          0% { transform: translateY(-70vh); opacity: 0; }
          25% { opacity: 1; }
          55% { transform: translateY(0); }
          68% { transform: translateY(-30px); }
          80% { transform: translateY(0); }
          88% { transform: translateY(-10px); }
          95% { transform: translateY(0); }
          100% { transform: translateY(0); opacity: 1; }
        }
        @keyframes ccShadowPulse {
          0% { transform: translateX(-50%) scale(0.2); opacity: 0; }
          55% { transform: translateX(-50%) scale(1); opacity: 0.75; }
          68% { transform: translateX(-50%) scale(0.7); opacity: 0.4; }
          80% { transform: translateX(-50%) scale(0.95); opacity: 0.7; }
          88% { transform: translateX(-50%) scale(0.85); opacity: 0.5; }
          100% { transform: translateX(-50%) scale(1); opacity: 0.7; }
        }
        .cc-spin-coinSpin3D {
          animation: ccSpin3D360 ${speed}s linear infinite !important;
        }
        .cc-anim-drop {
          animation: ccRigidDrop 1.5s cubic-bezier(0.25, 1, 0.5, 1) forwards !important;
        }
        .cc-anim-shadow {
          animation: ccShadowPulse 1.5s cubic-bezier(0.25, 1, 0.5, 1) forwards !important;
        }
      `}</style>

      <div
        className={dropOnMount ? 'cc-anim-drop' : ''}
        style={{
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <div
          style={{
            width: `${pixelSize}px`,
            height: `${pixelSize}px`,
            perspective: '1000px',
            WebkitPerspective: '1000px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative',
          }}
        >
          {showGlow && (
            <div
              style={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                width: '130%',
                height: '130%',
                transform: 'translate(-50%, -50%)',
                background: 'radial-gradient(circle, rgba(212, 175, 55, 0.3) 0%, transparent 68%)',
                borderRadius: '50%',
                pointerEvents: 'none',
                filter: 'blur(10px)',
                zIndex: 0,
              }}
              aria-hidden="true"
            />
          )}

          <div
            className="cc-spin-coinSpin3D"
            style={{
              position: 'relative',
              width: '100%',
              height: '100%',
              transformStyle: 'preserve-3d',
              WebkitTransformStyle: 'preserve-3d',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >

            <div
              style={{
                position: 'absolute',
                inset: 0,
                borderRadius: '50%',
                backfaceVisibility: 'hidden',
                WebkitBackfaceVisibility: 'hidden',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transform: 'translateZ(2px)',
                WebkitTransform: 'translateZ(2px)',
                zIndex: 2,
                overflow: 'hidden',
                background: '#09231b',
                boxShadow: '0 4px 16px rgba(0, 0, 0, 0.45)',
              }}
            >
              {renderCoinFace('f')}
            </div>

            <div
              style={{
                position: 'absolute',
                inset: 0,
                borderRadius: '50%',
                border: '1.5px dashed #dfb86e',
                background: 'radial-gradient(circle, #5b3e0c 0%, #d4af37 60%, #8a5e12 100%)',
                transform: 'translateZ(0)',
                pointerEvents: 'none',
              }}
              aria-hidden="true"
            />

            <div
              style={{
                position: 'absolute',
                inset: 0,
                borderRadius: '50%',
                backfaceVisibility: 'hidden',
                WebkitBackfaceVisibility: 'hidden',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transform: 'rotateY(180deg) translateZ(2px)',
                WebkitTransform: 'rotateY(180deg) translateZ(2px)',
                zIndex: 1,
                overflow: 'hidden',
                background: '#09231b',
                boxShadow: '0 4px 16px rgba(0, 0, 0, 0.45)',
              }}
            >
              {renderCoinFace('b')}
            </div>
          </div>
        </div>


        {showShadow && (
          <div
            className={dropOnMount ? 'cc-anim-shadow' : ''}
            style={{
              position: 'absolute',
              bottom: '-12px',
              left: '50%',
              transform: 'translateX(-50%)',
              width: '75%',
              height: '10px',
              borderRadius: '50%',
              background: 'radial-gradient(ellipse at center, rgba(0, 0, 0, 0.55) 0%, rgba(0, 0, 0, 0.15) 55%, transparent 75%)',
              pointerEvents: 'none',
              filter: 'blur(3px)',
              zIndex: 0,
            }}
            aria-hidden="true"
          />
        )}
      </div>
    </div>
  );
}