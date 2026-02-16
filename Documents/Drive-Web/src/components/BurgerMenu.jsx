'use client';

import { useState, useEffect, useRef } from 'react';

export default function BurgerMenu({ menuItems, actionItems, isOpen, onToggle }) {
  const menuRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(e) {
      if (menuRef.current && !menuRef.current.contains(e.target) && !e.target.closest('.burger-btn')) {
        onToggle(false);
      }
    }
    if (isOpen) document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen, onToggle]);

  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  return (
    <>
      <button className="burger-btn" onClick={() => onToggle(!isOpen)} aria-label="მენიუ">
        <span className={`burger-line ${isOpen ? 'is-open' : ''}`} />
        <span className={`burger-line ${isOpen ? 'is-open' : ''}`} />
        <span className={`burger-line ${isOpen ? 'is-open' : ''}`} />
      </button>

      {isOpen && <div className="burger-overlay" onClick={() => onToggle(false)} />}

      <nav ref={menuRef} className={`burger-drawer ${isOpen ? 'is-open' : ''}`}>
        <div className="burger-drawer-header">
          <img src="/logo.png" alt="Drive" className="burger-drawer-logo" />
        </div>
        <div className="burger-drawer-content">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <a
                key={item.label}
                href={item.href}
                className={`burger-menu-item ${item.active ? 'is-active' : ''}`}
              >
                {Icon && <Icon />}
                <span>{item.label}</span>
              </a>
            );
          })}
          <div className="burger-divider" />
          {actionItems.map((item) => {
            const Icon = item.icon;
            return (
              <a key={item.label} href={item.href} className="burger-action-item">
                {Icon && <Icon />}
                <span>{item.label}</span>
              </a>
            );
          })}
        </div>
      </nav>
    </>
  );
}
