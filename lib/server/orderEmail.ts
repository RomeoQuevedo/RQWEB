import nodemailer from "nodemailer";
import { formatPrice } from "@/lib/format";
import { site } from "@/lib/site";
import type { Order } from "./orderStore";

// Emails each new order to the store and a confirmation to the buyer, through Gmail.
// Needs ORDER_EMAIL_USER (the Gmail address) and ORDER_EMAIL_APP_PASSWORD (a Google "app password",
// not the normal Gmail password). Without them, orders are still saved and shown in the admin panel.

function transport() {
  const user = process.env.ORDER_EMAIL_USER?.trim();
  const pass = process.env.ORDER_EMAIL_APP_PASSWORD?.replace(/\s+/g, "");
  if (!user || !pass) return null;
  return { user, mailer: nodemailer.createTransport({ service: "gmail", auth: { user, pass } }) };
}

const methodLabel = (o: Order) => (o.method === "athmovil" ? "ATH Móvil" : "Card");

function orderText(o: Order): string {
  const items = o.lines
    .map((l) => `  ${l.qty} × ${l.name}${l.size ? ` (Size ${l.size})` : ""}   ${formatPrice(l.unitPrice * l.qty)}`)
    .join("\n");
  const delivery =
    o.delivery.kind === "ship"
      ? `Ship to:\n  ${o.delivery.address.join("\n  ")}`
      : `Free pickup at:\n  ${o.delivery.event}`;
  return [
    `Order ${o.id} · Paid with ${methodLabel(o)} (ref. ${o.paymentRef})`,
    "",
    items,
    "",
    `Subtotal: ${formatPrice(o.subtotal)}`,
    `Shipping: ${o.shipping === 0 ? "Free" : formatPrice(o.shipping)}`,
    `Total paid: ${formatPrice(o.total)}`,
    "",
    delivery,
  ].join("\n");
}

/** Returns false if email isn't set up or the store email failed (the order is saved either way). */
export async function sendOrderEmails(o: Order): Promise<boolean> {
  const t = transport();
  if (!t) {
    console.warn(`[order] ${o.id} saved; email not configured (ORDER_EMAIL_USER / ORDER_EMAIL_APP_PASSWORD).`);
    return false;
  }
  const from = `"${site.name} Store" <${t.user}>`;
  let ok = true;
  try {
    await t.mailer.sendMail({
      from,
      to: site.contactEmail,
      ...(o.customer.email ? { replyTo: `"${o.customer.name.replace(/"/g, "")}" <${o.customer.email}>` } : {}),
      subject: `New order ${o.id}: ${formatPrice(o.total)} · ${methodLabel(o)} · ${o.delivery.kind === "ship" ? "ship" : "pickup"}`,
      text: `New order.\n\nBuyer: ${o.customer.name}\nEmail: ${o.customer.email}\nPhone: ${o.customer.phone}\n\n${orderText(o)}\n\nManage it at ${site.url.replace(/\/$/, "")}/admin/orders/${o.id}\n`,
    });
  } catch (err) {
    ok = false;
    console.error(`[order] Couldn't email order ${o.id} to the store:`, err);
  }
  if (o.customer.email) {
    try {
      await t.mailer.sendMail({
        from,
        to: o.customer.email,
        replyTo: site.contactEmail,
        subject: `Your ${site.name} order ${o.id}`,
        text: `¡Gracias, ${o.customer.name}!\n\nWe received your payment. ${
          o.delivery.kind === "ship"
            ? "We'll email you tracking details when your order ships."
            : "Bring this email to the event to pick up your order."
        }\n\n${orderText(o)}\n\nQuestions? Reply to this email.\n`,
      });
    } catch (err) {
      console.error(`[order] Couldn't send the buyer confirmation for ${o.id}:`, err);
    }
  }
  return ok;
}
