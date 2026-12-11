import React from 'react';
import jewel from '../assets/verb-logo-jewel.svg';

// Verb logo: jewel (Figma component "logo: jewel", 7175:28699): the Verb mark alone, 24 px wide in the product's header,
// 28 px as the workspace logo in the sidebar, 20 px in the workspace switcher. Inside a named button it is decorative.
export function LogoJewel({ label = 'Verb Notes', size, decorative = !!size }) {
  return (
    <span
      className="vn-logo-jewel"
      style={size ? { width: size } : undefined}
      {...(decorative ? { 'aria-hidden': true } : { role: 'img', 'aria-label': label })}
    >
      <img src={jewel} alt="" />
    </span>
  );
}
