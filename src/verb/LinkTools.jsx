import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Button, Dialog, Heading, Modal, ModalOverlay, Popover } from 'react-aria-components';
import { Icon } from './icons.jsx';

const cx = (...a) => a.filter(Boolean).join(' ');
const focusRing = ({ isFocusVisible }) => (isFocusVisible ? 'effect-focus-neutral' : '');

// Something that reads as an address: a protocol, www., or a domain with a dot
export const looksLikeUrl = (v) => /^(https?:\/\/|www\.)\S+$/i.test(v.trim()) || /^[\w-]+(\.[\w-]+)+(\/\S*)?$/i.test(v.trim());
// A URL without a protocol gets https:// (9.2)
export const normalizeUrl = (v) => (/^[a-z]+:\/\//i.test(v.trim()) ? v.trim() : `https://${v.trim()}`);

/* Add link and Edit link (9.1, 9.2, 9.4, 9.7): one field takes an address or searches note titles. Matches show under
   "Notes" with their folder; the arrow keys move the highlight, Enter or a click links the note. Esc or X closes and keeps
   the selection. Edit opens with the address selected; Save with an empty field removes the link. */
export function LinkDialog({ isOpen, mode = 'add', initial = '', notesIndex, onSubmit, onRemove, onClose, isMobile }) {
  const [value, setValue] = useState(initial);
  const [active, setActive] = useState(0);
  const [focus, setFocus] = useState(null);
  const inputRef = useRef(null);
  useEffect(() => { if (isOpen) { setValue(initial); setActive(0); } }, [isOpen, initial]);
  useEffect(() => {
    if (isOpen && mode === 'edit') requestAnimationFrame(() => inputRef.current?.select());
  }, [isOpen, mode]);

  const query = value.trim();
  const isUrl = looksLikeUrl(query);
  const matches = useMemo(() => {
    if (!query || isUrl) return [];
    const q = query.toLowerCase();
    return notesIndex.filter((n) => n.title.toLowerCase().includes(q)).slice(0, 5);
  }, [query, isUrl, notesIndex]);

  const submit = () => {
    if (!query) { if (mode === 'edit') onRemove(); return; }
    if (matches.length) { onSubmit({ note: matches[active] || matches[0] }); return; }
    onSubmit({ href: normalizeUrl(query) });
  };
  const label = mode === 'edit' ? 'Save' : 'Add';
  const listId = 'vn-link-suggestions';

  return (
    <ModalOverlay isOpen={isOpen} onOpenChange={(o) => !o && onClose()} isDismissable className="vn-scrim vn-scrim--dialog motion-enter-scrim motion-exit-scrim">
      <Modal className="vn-dialog vn-dialog--link motion-enter-dialog motion-exit-dialog">
        <Dialog className="vn-dialog-inner">
          <div className="vn-dialog-top vn-dialog-top--link">
            <Heading slot="title" className="vn-dialog-title">{mode === 'edit' ? 'Edit link' : 'Add link'}</Heading>
            <Button className={(s) => cx('vn-icon-button', 'vn-icon-button--40', 'vn-icon-button--square', 'motion-feedback-hover', 'motion-feedback-press', focusRing(s))} aria-label="Close" onPress={onClose}>
              <Icon name="close" />
            </Button>
          </div>
          <div className="vn-link-content">
            <div className={cx('vn-link-row', isMobile && 'is-stacked')}>
              <div className={cx('vn-link-field', value && 'is-filled', focus === 'keyboard' && 'effect-focus-neutral')} data-focus-within={focus ? '' : undefined}>
                <input
                  ref={inputRef}
                  // eslint-disable-next-line jsx-a11y/no-autofocus
                  autoFocus
                  className="vn-link-input"
                  placeholder="Paste a link or search notes"
                  aria-label="Link or note"
                  role="combobox"
                  aria-expanded={matches.length > 0}
                  aria-controls={listId}
                  aria-autocomplete="list"
                  aria-activedescendant={matches.length ? `${listId}-${active}` : undefined}
                  value={value}
                  // The field shows the focus ring like Search does (3.0): a text field focused from the keyboard
                  onFocus={(e) => setFocus(e.target.matches(':focus-visible') ? 'keyboard' : 'pointer')}
                  onBlur={() => setFocus(null)}
                  onChange={(e) => { setValue(e.target.value); setActive(0); }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') { e.preventDefault(); submit(); }
                    if (e.key === 'ArrowDown' && matches.length) { e.preventDefault(); setActive((a) => (a + 1) % matches.length); }
                    if (e.key === 'ArrowUp' && matches.length) { e.preventDefault(); setActive((a) => (a - 1 + matches.length) % matches.length); }
                  }}
                />
                {value && (
                  <Button className={(s) => cx('vn-icon-button', 'vn-icon-button--40', 'motion-feedback-hover', 'motion-feedback-press', focusRing(s))} aria-label="Clear" onPress={() => { setValue(''); inputRef.current?.focus(); }}>
                    <Icon name="close" />
                  </Button>
                )}
              </div>
              <Button className={(s) => cx('vn-link-submit', 'motion-feedback-press', focusRing(s))} isDisabled={!query && mode !== 'edit'} onPress={submit}>
                {label}
              </Button>
            </div>
            {matches.length > 0 && (
              <div className="vn-link-suggestions">
                <div className="vn-nav-label" id={`${listId}-label`}>Notes</div>
                <div role="listbox" id={listId} aria-labelledby={`${listId}-label`} className="vn-link-list">
                  {matches.map((n, i) => (
                    <div
                      key={n.id}
                      id={`${listId}-${i}`}
                      role="option"
                      aria-selected={i === active}
                      className={cx('vn-link-option', i === active && 'is-active')}
                      onPointerEnter={() => setActive(i)}
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => onSubmit({ note: n })}
                    >
                      <Icon name="file" />
                      <span className="vn-link-option-title">{n.title}</span>
                      <span className="vn-link-option-folder">{n.folder}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </Dialog>
      </Modal>
    </ModalOverlay>
  );
}

/* The bar under a clicked link (9.6): the address and Copy link, Edit link, Remove link. A click elsewhere or Esc closes it. */
export function LinkBar({ anchor, isNote, onOpen, onCopy, onEdit, onRemove, onClose, Tip }) {
  const triggerRef = useMemo(() => ({ current: anchor }), [anchor]);
  const [copied, setCopied] = useState(false);
  const action = (icon, text, onPress) => (
    <Tip label={text}>
      <Button aria-label={text} className={(s) => cx('vn-icon-button', 'vn-icon-button--32', 'motion-feedback-hover', 'motion-feedback-press', focusRing(s))} onPress={onPress}>
        <Icon name={icon} />
      </Button>
    </Tip>
  );
  return (
    <Popover
      triggerRef={triggerRef}
      isOpen={!!anchor}
      onOpenChange={(o) => !o && onClose()}
      placement="bottom start"
      offset={4}
      crossOffset={-4}
      containerPadding={8}
      className="vn-link-bar motion-enter-pop motion-exit-pop"
    >
      <Dialog aria-label="Link" className="vn-link-bar-inner">
        <Button className={(s) => cx('vn-link-bar-open', 'motion-feedback-hover', 'motion-feedback-press', focusRing(s))} onPress={onOpen}>
          {copied ? 'Link copied' : isNote ? 'Open note' : 'Open URL'}
        </Button>
        <span className="vn-link-bar-gap" aria-hidden="true" />
        {action('copy', 'Copy link', () => { onCopy(); setCopied(true); setTimeout(() => setCopied(false), 1200); })}
        {action('edit', 'Edit link', onEdit)}
        {action('unlink', 'Remove link', onRemove)}
      </Dialog>
    </Popover>
  );
}
