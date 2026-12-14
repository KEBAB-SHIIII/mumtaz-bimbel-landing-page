import React, { useState, useRef, useEffect } from 'react';
import { OFFICIAL_WA_NUMBER } from './Footer';

export default function FloatingWhatsApp() {
  const [isExpanded, setIsExpanded] = useState(false);
  const linkRef = useRef(null);

  useEffect(() => {
    if (!isExpanded) return;
    const handleOutside = (e) => {
      if (linkRef.current && !linkRef.current.contains(e.target)) {
        setIsExpanded(false);
      }
    };
    document.addEventListener('pointerdown', handleOutside);
    return () => document.removeEventListener('pointerdown', handleOutside);
  }, [isExpanded]);

  const canHoverFine = () =>
    typeof window !== 'undefined' &&
    window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  const handleClick = (e) => {
    if (!canHoverFine() && !isExpanded) {
      e.preventDefault();
      setIsExpanded(true);
    }
  };

  return (
    <a
      ref={linkRef}
      className={`floating-quick-action ${isExpanded ? 'is-expanded' : ''}`}
      href={`https://wa.me/${OFFICIAL_WA_NUMBER}?text=Halo%20Bimbel%20Mumtaz%20Sampit,%20saya%20ingin%20konsultasi%20les%20privat%20ke%20rumah.`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Tanya Les Privat via WhatsApp Mumtaz Sampit"
      onClick={handleClick}
      onMouseEnter={() => {
        if (canHoverFine()) setIsExpanded(true);
      }}
      onMouseLeave={() => {
        if (canHoverFine()) setIsExpanded(false);
      }}
    >
      <span className="floating-wa-label">Tanya Les Privat</span>
      <span className="floating-wa-icon" aria-hidden="true">
        <svg width="18" height="18" style={{ width: '18px', height: '18px' }} fill="currentColor" viewBox="0 0 24 24">
          <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91c0-2.65-1.03-5.14-2.9-7.01A9.816 9.816 0 0 0 12.04 2zm.01 1.67c2.2 0 4.26.86 5.82 2.42a8.225 8.225 0 0 1 2.41 5.83c0 4.54-3.7 8.24-8.24 8.24-1.48 0-2.93-.39-4.19-1.14l-.3-.18-3.12.82.83-3.04-.2-.32a8.196 8.196 0 0 1-1.26-4.38c.01-4.54 3.7-8.24 8.25-8.24zM8.83 7.36c-.18 0-.48.07-.73.34-.24.26-.93.91-.93 2.23s.96 2.58 1.09 2.76c.13.18 1.89 2.89 4.58 4.05.64.28 1.14.44 1.53.57.64.2 1.22.17 1.68.1.52-.08 1.6-.65 1.82-1.29.23-.63.23-1.17.16-1.28-.07-.11-.25-.17-.52-.31-.26-.14-1.56-.77-1.8-.86-.24-.09-.41-.13-.59.13-.17.27-.67.87-.82 1.04-.15.17-.3.2-.56.07-.26-.13-1.11-.41-2.11-1.3-.78-.7-1.31-1.56-1.46-1.82-.15-.26-.02-.4.12-.54.12-.12.26-.31.39-.47.13-.16.17-.27.26-.44.09-.18.04-.33-.02-.46-.07-.13-.59-1.43-.81-1.96-.22-.51-.43-.44-.59-.45-.15 0-.32-.01-.5-.01z" />
        </svg>
      </span>
    </a>
  );
}
