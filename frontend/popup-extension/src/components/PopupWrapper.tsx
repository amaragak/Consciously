import React from 'react';

interface PopupWrapperProps {
  children: React.ReactNode;
  width?: string;
  height?: string;
}

const PopupWrapper: React.FC<PopupWrapperProps> = ({ 
  children, 
  width = '475px', 
  height = '435px' 
}) => {
  return (
    <div 
      className="popup-wrapper"
      style={{
        width: width,
        height: height,
        position: 'relative',
        boxSizing: 'border-box'
      }}
    >
      {/* Shadow layer that extends beyond popup boundaries */}
      <div 
        className="shadow-layer"
        style={{
          position: 'absolute',
          top: '0',
          left: '0',
          right: '0',
          bottom: '0',
          boxShadow: `
            0 2px 4px -1px rgba(0, 0, 0, 0.1),
            0 4px 6px -1px rgba(0, 0, 0, 0.1),
            0 10px 15px -3px rgba(0, 0, 0, 0.1),
            0 20px 25px -5px rgba(0, 0, 0, 0.15)
          `,
          pointerEvents: 'none',
          zIndex: -1
        }}
      />
      
      {/* Main content container */}
      <div 
        className="popup-content"
        style={{
          width: '100%',
          height: '100%',
          position: 'relative',
          zIndex: 1
        }}
      >
        {children}
      </div>
    </div>
  );
};

export default PopupWrapper; 