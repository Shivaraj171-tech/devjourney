import { notFound } from "next/navigation";
import TicketWorkspace from "@/components/TicketWorkspace";
import { allTickets, getTicket, loadSeasons } from "@/lib/content/load";
import { nextStoryTicketId, type OrderSeason } from "@/lib/content/order";

export function generateStaticParams() {
  return allTickets().map((t) => ({ id: t.id }));
}

export async function generateMetadata({ params }: PageProps<"/ticket/[id]">) {
  const { id } = await params;
  const ticket = getTicket(id);
  return { title: ticket ? `#${ticket.number} ${ticket.title} · Orbit Orders HQ` : "Ticket not found" };
}

export default async function TicketPage({ params }: PageProps<"/ticket/[id]">) {
  const { id } = await params;
  const ticket = getTicket(id);
  if (!ticket) notFound();
  // The "Next ticket" link follows the suggested order (lib/content/order.ts). Nothing is
  // locked: every ticket opens from the first visit, so there is no ticket to merge first.
  const order: OrderSeason[] = loadSeasons().map((s) => ({
    id: s.id,
    chain: s.chain,
    final: s.final,
    requires: s.requires ?? null,
    requiresAny: s.requiresAny ?? null,
    opensAtStart: s.opensAtStart ?? false,
    anyOrder: s.anyOrder ?? false,
    tickets: s.tickets.map((t) => ({ id: t.id, requires: t.bounty?.requires?.id ?? null })),
  }));
  const nextId = nextStoryTicketId(order, ticket.id);
  const next = nextId ? getTicket(nextId) : undefined;
  return (
    <TicketWorkspace
      ticket={ticket}
      prevTicketId={null}
      prevTicket={null}
      orTickets={[]}
      nextTicket={next ? { id: next.id, title: next.title } : null}
    />
  );
}
