"use client";
import { useState } from 'react';
import Button from '@/components/ui/Button';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import Drawer from '@/components/ui/Drawer';
import PageHeader from '@/components/ui/PageHeader';
import { Async } from '@/components/ui/States';
import { useAuth } from '@/providers/AuthProvider';
import { useResource } from '@/providers/useResource';
import {
  inquiryStatuses, loadBoard, moveInquiry, deleteInquiry,
  type Inquiry, type InquiryStatus,
} from '@/services/crm';
import { stageMeta } from './crm.data';
import InquiryBoard from './InquiryBoard';
import InquiryDetail from './InquiryDetail';
import NewInquiryDrawer from './NewInquiryDrawer';

type Board = Record<InquiryStatus, Inquiry[]>;

function normalizeBoard(raw: Partial<Record<string, Inquiry[]>>): Board {
  return Object.fromEntries(inquiryStatuses.map((s) => [s, raw[s] ?? []])) as Board;
}

function moveInBoard(board: Board, moved: Inquiry): Board {
  const cleaned = Object.fromEntries(
    inquiryStatuses.map((s) => [s, board[s].filter((i) => i.id !== moved.id)]),
  ) as Board;
  cleaned[moved.status] = [...cleaned[moved.status], moved].sort((a, b) => a.kanbanPosition - b.kanbanPosition);
  return cleaned;
}

function removeFromBoard(board: Board, id: string): Board {
  return Object.fromEntries(
    inquiryStatuses.map((s) => [s, board[s].filter((i) => i.id !== id)]),
  ) as Board;
}

/** Five-column inquiries Kanban board with drag-and-drop stage email notifications, detail drawer, and delete. */
export default function InquiriesFeature() {
  const { call, can } = useAuth();
  const state = useResource(async (t, s) => normalizeBoard(await loadBoard(t, s)), 'inquiries');
  const [open, setOpen] = useState<Inquiry | null>(null);
  const [creating, setCreating] = useState(false);
  const [deleting, setDeleting] = useState<Inquiry | null>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ text: string; tone?: 'error' } | null>(null);

  const canWrite = can('crm:write');

  async function persist(item: Inquiry, status: InquiryStatus, position: number, lostReason?: string) {
    const before = state.data;
    setNotice(null);
    const optimistic: Inquiry = {
      ...item,
      status,
      kanbanPosition: position,
      lostReason: status === 'LOST' ? (lostReason ?? item.lostReason ?? null) : null,
    };
    state.setData((board) => (board ? moveInBoard(board, optimistic) : board));
    try {
      const saved = await call((t) => moveInquiry(item.id, status, position, t, lostReason));
      state.setData((board) => (board ? moveInBoard(board, saved) : board));
      if (open?.id === item.id) setOpen(saved);
      if (item.status === 'NEW' && status === 'ON_REVIEW') {
        setNotice({ text: `Moved to On Review · Review notification emailed to ${saved.workEmail}` });
      } else if (item.status === 'ON_REVIEW' && status === 'SCOPING') {
        setNotice({ text: `Moved to Scoping · Meeting scheduling email sent to ${saved.workEmail}` });
      } else if (item.status !== status) {
        setNotice({ text: `Moved to ${stageMeta[status].label}` });
      }
    } catch (err) {
      state.setData(() => before);
      throw err;
    }
  }

  async function confirmDelete() {
    if (!deleting || busy) return;
    setBusy(true);
    setNotice(null);
    const target = deleting;
    try {
      await call((t) => deleteInquiry(target.id, t));
      state.setData((board) => (board ? removeFromBoard(board, target.id) : board));
      if (open?.id === target.id) setOpen(null);
      setDeleting(null);
      setNotice({ text: `Deleted inquiry from ${target.workEmail}.` });
    } catch (err) {
      setNotice({ text: err instanceof Error ? err.message : 'Could not delete inquiry.', tone: 'error' });
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <PageHeader
        eyebrow="Growth & CRM"
        title="Inquiries"
        description="Contact and scoping pipeline. Moving New → On Review sends a review email; moving On Review → Scoping emails the meeting scheduling link."
        actions={canWrite && <Button onClick={() => setCreating(true)}>New inquiry</Button>}
      />
      {notice && (
        <p role={notice.tone === 'error' ? 'alert' : 'status'} className={`mb-4 border p-3 text-sm ${notice.tone === 'error' ? 'border-danger text-danger' : 'border-success text-success'}`}>
          {notice.text}
        </p>
      )}
      <Async state={state} module="Inquiries" rows={6}>
        {(board) => (
          <InquiryBoard
            board={board}
            canMove={canWrite}
            onOpen={setOpen}
            onDelete={canWrite ? setDeleting : undefined}
            persist={persist}
          />
        )}
      </Async>

      <Drawer open={!!open} onClose={() => setOpen(null)} title={open ? open.company || open.fullName : 'Inquiry'}>
        {open && <InquiryDetail item={open} onDelete={canWrite ? () => setDeleting(open) : undefined} />}
      </Drawer>

      <ConfirmDialog
        open={!!deleting}
        onCancel={() => !busy && setDeleting(null)}
        onConfirm={confirmDelete}
        title="Delete this inquiry?"
        confirmLabel="Delete"
        pending={busy}
      >
        Permanently delete the inquiry from <strong>{deleting?.fullName}</strong> ({deleting?.workEmail})? This cannot be undone.
      </ConfirmDialog>

      <NewInquiryDrawer
        open={creating}
        onClose={() => setCreating(false)}
        onCreated={(created) => {
          state.setData((board) => (board ? moveInBoard(board, created) : board));
          setCreating(false);
          setOpen(created);
        }}
      />
    </>
  );
}
