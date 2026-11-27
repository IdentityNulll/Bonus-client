import { useState } from 'react';
import { toast } from 'sonner';
import {
  CalendarClock,
  CheckCircle2,
  ChevronDown,
  Clock,
  FileText,
  PackageCheck,
  ShieldCheck,
  Wrench,
  XCircle,
} from 'lucide-react';
import { useMyWarranties, useOpenClaim } from '@/api/hooks';
import { Badge, Card, EmptyState, Skeleton } from '@shared/components/ui/Card';
import { Button } from '@shared/components/ui/Button';
import { Select, Textarea } from '@shared/components/ui/Field';
import { Modal } from '@shared/components/ui/Modal';
import type { Warranty, WarrantyClaim } from '@shared/api/types';
import { errorMessage } from '@shared/lib/api';
import { CLAIM_STATUS_LABELS, CLAIM_TYPE_LABELS } from '@shared/lib/utils';
import { money, shortDate } from '@shared/lib/format';

function openClaimOf(w: Warranty): WarrantyClaim | undefined {
  return w.claims.find((c) => c.status === 'open' || c.status === 'in_progress');
}

function StatusBadge({ warranty }: { warranty: Warranty }) {
  if (warranty.status === 'void') return <Badge tone="danger">Bekor qilingan</Badge>;
  if (warranty.status === 'claimed') return <Badge tone="neutral">Yopilgan</Badge>;
  if (warranty.isExpired) return <Badge tone="warn">Muddati tugagan</Badge>;
  return <Badge tone="success">{warranty.daysLeft} kun qoldi</Badge>;
}

export function WarrantyList({ allowClaims }: { allowClaims: boolean }) {
  const { data: warranties, isLoading } = useMyWarranties();
  const openClaim = useOpenClaim();

  const [expanded, setExpanded] = useState<string | null>(null);
  const [claimFor, setClaimFor] = useState<Warranty | null>(null);
  const [type, setType] = useState('repair');
  const [reason, setReason] = useState('');

  async function submitClaim(e: React.FormEvent) {
    e.preventDefault();
    if (!claimFor) return;
    try {
      await openClaim.mutateAsync({ id: claimFor._id, type, reason });
      setClaimFor(null);
      setReason('');
      toast.success('Murojaatingiz yuborildi', {
        description: 'Do‘kon xodimi tez orada bog‘lanadi',
      });
    } catch (error) {
      toast.error(errorMessage(error));
    }
  }

  if (isLoading) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-28 rounded-xl2" />
        <Skeleton className="h-28 rounded-xl2" />
      </div>
    );
  }

  if (!warranties?.length) {
    return (
      <Card className="p-0">
        <EmptyState
          icon={<ShieldCheck className="size-6" />}
          title="Kafolat yo‘q"
          description="Kafolatli mahsulot olganingizda varaqasi shu yerda saqlanadi"
        />
      </Card>
    );
  }

  return (
    <div className="animate-fade-up space-y-3">
      {warranties.map((w) => {
        const claim = openClaimOf(w);
        const isOpen = expanded === w._id;
        const canClaim = allowClaims && !claim && w.status === 'active' && !w.isExpired;

        return (
          <Card key={w._id} className="overflow-hidden p-0">
            <button
              onClick={() => setExpanded(isOpen ? null : w._id)}
              className="flex w-full items-start gap-3 p-4 text-left"
            >
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-500/12 text-brand-600 dark:text-brand-300">
                <ShieldCheck className="size-5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium">{w.productName}</span>
                <span className="tnum mt-0.5 block text-xs tracking-wide text-ink-500 dark:text-ink-400">
                  {w.number}
                </span>
                <span className="mt-2 flex flex-wrap items-center gap-1.5">
                  <StatusBadge warranty={w} />
                  {w.returnOpen && <Badge tone="brand">Qaytarish mumkin</Badge>}
                  {claim && (
                    <Badge tone="warn">
                      {CLAIM_TYPE_LABELS[claim.type]} · {CLAIM_STATUS_LABELS[claim.status]}
                    </Badge>
                  )}
                </span>
              </span>
              <ChevronDown
                className={`size-4 shrink-0 text-ink-400 transition-transform ${isOpen ? 'rotate-180' : ''}`}
              />
            </button>

            {isOpen && (
              <div className="animate-fade-up space-y-4 border-t border-ink-100 p-4 dark:border-white/5">
                <dl className="grid grid-cols-2 gap-3 text-sm">
                  {[
                    ['Xarid sanasi', shortDate(w.startsAt)],
                    ['Kafolat muddati', `${w.months} oy`],
                    ['Amal qiladi', shortDate(w.expiresAt)],
                    ['Narxi', money(w.purchaseAmount)],
                    ...(w.serialNumber ? [['Seriya raqami', w.serialNumber]] : []),
                    ...(w.returnUntil ? [['Qaytarish muddati', shortDate(w.returnUntil)]] : []),
                  ].map(([label, value]) => (
                    <div key={label}>
                      <dt className="text-[11px] uppercase tracking-wider text-ink-400">{label}</dt>
                      <dd className="mt-0.5 font-medium">{value}</dd>
                    </div>
                  ))}
                </dl>

                {w.terms && (
                  <details className="rounded-xl bg-ink-100 p-3 dark:bg-white/5">
                    <summary className="flex cursor-pointer items-center gap-2 text-xs font-medium">
                      <FileText className="size-3.5" />
                      Kafolat shartlari
                    </summary>
                    <p className="mt-2 text-xs leading-relaxed text-ink-600 dark:text-ink-300">{w.terms}</p>
                  </details>
                )}

                {/* Claim history / status */}
                {w.claims.length > 0 && (
                  <ul className="space-y-2">
                    {w.claims.map((c) => (
                      <li
                        key={c._id}
                        className="flex items-start gap-2.5 rounded-xl border border-ink-200 p-3 text-xs dark:border-white/10"
                      >
                        <span className="mt-0.5 shrink-0">
                          {c.status === 'resolved' ? (
                            <CheckCircle2 className="size-4 text-emerald-700" />
                          ) : c.status === 'rejected' ? (
                            <XCircle className="size-4 text-rose-700" />
                          ) : (
                            <Clock className="size-4 text-amber-500" />
                          )}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="font-medium">
                            {CLAIM_TYPE_LABELS[c.type]} · {CLAIM_STATUS_LABELS[c.status]}
                          </p>
                          <p className="mt-0.5 text-ink-600 dark:text-ink-300">{c.reason}</p>
                          {c.resolution && (
                            <p className="mt-1 text-ink-500 dark:text-ink-400">Javob: {c.resolution}</p>
                          )}
                          <p className="mt-1 text-ink-400">{shortDate(c.openedAt)}</p>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}

                {canClaim ? (
                  <Button
                    variant="secondary"
                    className="w-full"
                    onClick={() => {
                      setClaimFor(w);
                      setType(w.returnOpen ? 'return' : 'repair');
                    }}
                  >
                    <Wrench className="size-4" />
                    Qaytarish yoki ta’mirlash so‘rovi
                  </Button>
                ) : claim ? (
                  <p className="flex items-start gap-2 rounded-xl bg-amber-500/10 p-3 text-xs text-amber-800 dark:text-amber-300">
                    <CalendarClock className="mt-0.5 size-3.5 shrink-0" />
                    Murojaatingiz ko‘rib chiqilmoqda. Do‘kon xodimi bog‘lanadi.
                  </p>
                ) : w.isExpired ? (
                  <p className="text-xs text-ink-500 dark:text-ink-400">
                    Kafolat muddati tugagan. Savollar bo‘lsa do‘konga murojaat qiling.
                  </p>
                ) : null}
              </div>
            )}
          </Card>
        );
      })}

      {/* Claim form */}
      <Modal
        open={Boolean(claimFor)}
        onClose={() => setClaimFor(null)}
        title="Murojaat yuborish"
        description={claimFor?.productName}
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={() => setClaimFor(null)}>
              Bekor qilish
            </Button>
            <Button form="claim-form" type="submit" loading={openClaim.isPending}>
              <PackageCheck className="size-4" />
              Yuborish
            </Button>
          </>
        }
      >
        <form id="claim-form" onSubmit={submitClaim} className="space-y-4">
          <Select label="Nima qilmoqchisiz?" value={type} onChange={(e) => setType(e.target.value)}>
            {claimFor?.returnOpen && <option value="return">{CLAIM_TYPE_LABELS.return}</option>}
            <option value="repair">{CLAIM_TYPE_LABELS.repair}</option>
            <option value="replace">{CLAIM_TYPE_LABELS.replace}</option>
          </Select>
          <Textarea
            label="Muammoni tushuntiring"
            required
            minLength={10}
            rows={4}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Masalan: ekranda chiziq paydo bo‘ldi, tushib ketmagan"
            hint="Kamida 10 belgi. Do‘kon xodimi shu matnni ko‘radi"
          />
          <p className="rounded-xl bg-ink-100 p-3 text-xs text-ink-500 dark:bg-white/5 dark:text-ink-400">
            Kafolat raqami <b className="tnum">{claimFor?.number}</b> murojaatga avtomatik biriktiriladi —
            do‘konga qog‘oz varaqani olib borish shart emas.
          </p>
        </form>
      </Modal>
    </div>
  );
}
