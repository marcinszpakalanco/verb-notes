import React from 'react';
import jewel from '../assets/verb-logo-jewel.svg';

// Verb logo: jewel (Figma component "logo: jewel", 7175:28699): the Verb mark alone, 24 px wide, for the product's header.
export function LogoJewel({ label = 'Verb Notes' }) {
  return (
    <span className="vn-logo-jewel" role="img" aria-label={label}>
      <img src={jewel} alt="" />
    </span>
  );
}
