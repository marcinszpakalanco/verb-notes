import { useEffect, useState } from 'react';

// 17.0 People editing together: other people's carets with a name badge under them.
// Each cursor is anchored to a place in the text (the end of `after`), so it follows
// the text when it wraps at another width.
export function RemoteCursors({ cursors, wrapRef }) {
  const [spots, setSpots] = useState([]);

  // A passive effect: the wrap's ref is attached only after this child's layout effects.
  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap || !cursors?.length) return undefined;
    const editor = wrap.querySelector('.vn-editor');

    const place = () => {
      const box = wrap.getBoundingClientRect();
      const next = [];
      for (const c of cursors) {
        const walker = document.createTreeWalker(editor, NodeFilter.SHOW_TEXT);
        let node;
        while ((node = walker.nextNode())) {
          const i = node.data.indexOf(c.after);
          if (i < 0) continue;
          const range = document.createRange();
          const at = i + c.after.length;
          range.setStart(node, at);
          range.setEnd(node, at);
          const r = range.getClientRects()[0] || range.getBoundingClientRect();
          // A caret is as tall as the line it sits on.
          const line = parseFloat(getComputedStyle(node.parentElement).lineHeight) || r.height;
          next.push({ ...c, x: r.left - box.left, y: r.top - box.top + (r.height - line) / 2, h: line });
          break;
        }
      }
      setSpots(next);
    };

    let raf = requestAnimationFrame(place);
    document.fonts?.ready.then(() => { raf = requestAnimationFrame(place); });
    const ro = new ResizeObserver(() => place());
    ro.observe(wrap);
    // The editor fills its content after mount and on every edit: place the carets again then.
    const mo = new MutationObserver(() => { cancelAnimationFrame(raf); raf = requestAnimationFrame(place); });
    if (editor) mo.observe(editor, { childList: true, subtree: true, characterData: true });
    return () => { cancelAnimationFrame(raf); ro.disconnect(); mo.disconnect(); };
  }, [cursors, wrapRef]);

  if (!cursors?.length) return null;
  return (
    <>
      <p className="vn-sr-only">{`${cursors.map((c) => c.name).join(', ')} are editing this note`}</p>
      <div className="vn-remote-cursors" aria-hidden="true">
        {spots.map((s) => (
          <div key={s.name} className="vn-remote-cursor" style={{ left: s.x, top: s.y, '--vn-cursor-color': s.color, '--vn-cursor-height': `${s.h}px` }}>
            <span className="vn-remote-caret" />
            <span className="vn-remote-name">{s.name}</span>
          </div>
        ))}
      </div>
    </>
  );
}
