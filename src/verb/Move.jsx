import React, { useEffect, useState } from 'react';
import { Button, Dialog, Heading, Modal, ModalOverlay } from 'react-aria-components';
import { Icon } from './icons.jsx';

const cx = (...a) => a.filter(Boolean).join(' ');
const focusRing = ({ isFocusVisible }) => (isFocusVisible ? 'effect-focus-neutral' : '');

// Why a folder can't take the note: the reason is read out with the folder's name
export const blockReason = (folder, from) => {
  if (folder.id === from) return 'Current folder';
  if (folder.viewOnly) return 'View only';
  return null;
};

// 21. Notifications: a toast at the top centre of the note area, 16 px under the top bar, with an optional action and a
// close button. Success and info close by themselves after 5 seconds (the timer waits while the pointer or the focus is
// on the toast); an error stays until it is closed or the problem is fixed. toast: a text (success) or
// { kind: 'success' | 'error' | 'info', text, action: { id, label } }.
const TOAST_ICON = { success: 'check-circle', error: 'x-circle', info: 'info-circle' };
export function Snackbar({ text: toast, onClose, onAction }) {
  const t = typeof toast === 'string' ? { kind: 'success', text: toast } : toast;
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (!t || t.kind === 'error' || paused) return undefined;
    const id = setTimeout(onClose, 5000);
    return () => clearTimeout(id);
  }, [t?.text, t?.kind, paused, onClose]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="vn-snackbar-region">
      <div role="status" aria-live="polite">
        {t && t.kind !== 'error' && <Toast t={t} onClose={onClose} onAction={onAction} setPaused={setPaused} />}
      </div>
      <div role="alert">
        {t && t.kind === 'error' && <Toast t={t} onClose={onClose} onAction={onAction} setPaused={setPaused} />}
      </div>
    </div>
  );
}
function Toast({ t, onClose, onAction, setPaused }) {
  return (
    <div
      className={cx('vn-snackbar', `vn-snackbar--${t.kind}`, 'motion-enter-toast')}
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <Icon name={TOAST_ICON[t.kind]} size={20} />
      <span className="vn-snackbar-text">{t.text}</span>
      {t.action && (
        <Button className={(s) => cx('vn-snackbar-action', 'motion-feedback-hover', 'motion-feedback-press', focusRing(s))} onPress={() => onAction?.(t.action)}>{t.action.label}</Button>
      )}
      <Button aria-label="Dismiss" className={(s) => cx('vn-snackbar-close', 'motion-feedback-hover', 'motion-feedback-press', focusRing(s))} onPress={onClose}>
        <Icon name="close" />
      </Button>
    </div>
  );
}

// 15.1, 15.2, 15.4: the note follows the pointer while it is dragged
export function DragPreview({ drag }) {
  if (!drag) return null;
  return (
    <div className="vn-drag-preview" style={{ left: drag.x - drag.dx, top: drag.y - drag.dy, width: drag.w }} aria-hidden="true">
      <Icon name={drag.folderId ? 'folder' : 'file'} />
      <span className="vn-row-label">{drag.title}</span>
      <Icon name="more-vertical" />
    </div>
  );
}

// 15.6, 15.7: the folder picker on tablet and mobile, modelled on Apple Notes "Select a Folder"
// A folder moves the same way (Apple Notes "Move This Folder"): the folder and its subfolders can't take it, and the
// first row puts it at the top level of Folders. folder: { id, name, parent } (parent null at the top level).
export function MoveSheet({ move, note, folder, folders, onPick, onClose }) {
  const [expanded, setExpanded] = useState(move?.expanded || []);
  useEffect(() => { setExpanded(move?.expanded || []); }, [move?.noteId, move?.folderId]);
  const rows = [];
  if (folder) rows.push({ f: { id: null, name: 'Top level' }, depth: 0, reason: folder.parent ? null : 'Current folder', hasKids: false, open: false });
  const walk = (list, depth) => list.forEach((f) => {
    if (f.virtual) return;
    if (folder && f.id === folder.id) return;
    const reason = folder ? (f.id === folder.parent ? 'Current folder' : f.viewOnly ? 'View only' : null) : blockReason(f, note?.folder);
    const hasKids = !f.viewOnly && (f.children?.length || 0) > 0;
    const open = expanded.includes(f.id);
    rows.push({ f, depth, reason, hasKids, open });
    if (hasKids && open) walk(f.children, depth + 1);
  });
  walk(folders, 0);
  return (
    <ModalOverlay isOpen={!!move} onOpenChange={(o) => !o && onClose()} isDismissable className="vn-scrim vn-scrim--sheet motion-enter-scrim motion-exit-scrim">
      <Modal className="vn-sheet vn-move-sheet motion-enter-sheet motion-exit-sheet">
        <Dialog className="vn-sheet-dialog vn-move-dialog" aria-label={`Move ${folder?.name || note?.title || 'note'}`}>
          <div className="vn-sheet-handle" aria-hidden="true"><span /></div>
          <div className="vn-move-note">
            <Icon name={folder ? 'folder' : 'file'} size={24} />
            <span>{folder ? folder.name : note?.title}</span>
          </div>
          <h2 className="vn-move-label" id="vn-move-folders">Folders</h2>
          <ul className="vn-move-list" aria-labelledby="vn-move-folders">
            {rows.map(({ f, depth, reason, hasKids, open }) => (
              <li key={f.id || 'top'} className="vn-move-row" style={{ '--depth': depth }}>
                <Button
                  className={(s) => cx('vn-move-folder', reason && 'is-disabled', 'motion-feedback-hover', focusRing(s))}
                  aria-disabled={reason ? 'true' : undefined}
                  aria-label={reason ? `${f.name}, ${reason.toLowerCase()}` : `Move to ${f.name}`}
                  onPress={() => { if (!reason) onPick(f); }}
                >
                  <Icon name="folder" size={24} />
                  <span className="vn-move-name">{f.name}</span>
                </Button>
                {hasKids && (
                  <Button
                    aria-label={`${open ? 'Collapse' : 'Expand'} ${f.name}`}
                    aria-expanded={open}
                    className={(s) => cx('vn-move-chevron', open && 'is-open', focusRing(s))}
                    onPress={() => setExpanded((e) => (open ? e.filter((x) => x !== f.id) : [...e, f.id]))}
                  >
                    <Icon name="chevron-down-small" />
                  </Button>
                )}
              </li>
            ))}
          </ul>
          <div className="vn-sheet-home" aria-hidden="true" />
        </Dialog>
      </Modal>
    </ModalOverlay>
  );
}

// 15.8: shown before a move that would remove or lower anyone's access. Close keeps the note where it is.
export function MoveWarning({ warning, onMove, onClose }) {
  if (!warning) return null;
  const lose = warning.people.filter((p) => p.after === 'No access').length;
  const lower = warning.people.length - lose;
  const summary = [
    lose ? `${lose} ${lose === 1 ? 'person' : 'people'} will lose access` : null,
    lower ? `${lower} will go from ${warning.people.find((p) => p.after !== 'No access').before} to ${warning.people.find((p) => p.after !== 'No access').after}` : null,
  ].filter(Boolean).join(' and ');
  return (
    <ModalOverlay isOpen onOpenChange={(o) => !o && onClose()} isDismissable className="vn-scrim vn-scrim--dialog vn-scrim--move motion-enter-scrim motion-exit-scrim">
      <Modal className="vn-dialog vn-move-warning motion-enter-dialog motion-exit-dialog">
        <Dialog className="vn-move-warning-inner" aria-label={`Move to ${warning.to}?`}>
          <div className="vn-dialog-top vn-dialog-top--link">
            <Heading slot="title" className="vn-dialog-title">{`Move to ${warning.to}?`}</Heading>
            <Button className={(s) => cx('vn-icon-button', 'vn-icon-button--40', 'vn-icon-button--square', 'motion-feedback-hover', 'motion-feedback-press', focusRing(s))} aria-label="Close" onPress={onClose}>
              <Icon name="close" />
            </Button>
          </div>
          <div className="vn-move-warning-content">
            <div className="vn-move-warning-intro">
              <p>{`Moving this ${warning.folder ? 'folder' : 'page'} changes who can open it.`}</p>
              <p>{`${summary}.`}</p>
            </div>
            <ul className="vn-share-list" aria-label="Access after the move">
              {warning.people.map((p) => (
                <li key={p.name} className="vn-share-row">
                  <span className="vn-share-avatar"><img src={p.avatar} alt="" /></span>
                  <span className="vn-share-who">
                    <span className="vn-share-name">{p.name}</span>
                    <span className="vn-share-sub">{p.sub}</span>
                  </span>
                  <span className="vn-share-role is-text">{p.after}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="vn-move-warning-bottom">
            <Button className={(s) => cx('vn-button-danger', 'motion-feedback-hover', 'motion-feedback-press', focusRing(s))} onPress={onMove}>Move</Button>
          </div>
        </Dialog>
      </Modal>
    </ModalOverlay>
  );
}
