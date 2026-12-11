import nodemailer from "nodemailer";
import { formatPrice } from "@/lib/format";
import { site } from "@/lib/site";

// Sends ATH Móvil orders by email through Gmail. Needs ORDER_EMAIL_USER (the Gmail address) and
// ORDER_EMAIL_APP_PASSWORD (a Google "app password", not the normal Gmail password).

export type OrderEmail = {
  reference: string;
  name: string;
  email: string;
  phone: string;
  lines: { label: string; qty: number; lineTotal: number }[];
  subtotal: number;
  shipping: number;
  total: number;
  /** Shipping address lines, or the pickup event */
  delivery: { kind: "ship"; address: string[] } | { kind: "pickup"; event: string };
};

function transport() {
  const user = process.env.ORDER_EMAIL_USER?.trim();
  const pass = process.env.ORDER_EMAIL_APP_PASSWORD?.replace(/\s+/g, "");
  if (!user || !pass) return null;
  return { user, mailer: nodemailer.createTransport({ service: "gmail", auth: { user, pass } }) };
}

function orderText(o: OrderEmail): string {
  const items = o.lines.map((l) => `  ${l.qty} × ${l.label}   ${formatPrice(l.lineTotal)}`).join("\n");
  const delivery =
    o.delivery.kind === "ship"
      ? `Ship to:\n  ${o.delivery.address.join("\n  ")}`
      : `Free pickup at:\n  ${o.delivery.event}`;
  return [
    `ATH Móvil reference: ${o.reference}`,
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

/** Emails the order to Romeo and a confirmation to the buyer. Returns false if email isn't set up or fails. */
export async function sendOrderEmails(o: OrderEmail): Promise<boolean> {
  const t = transport();
  if (!t) {
    console.error("[order] Email not configured (ORDER_EMAIL_USER / ORDER_EMAIL_APP_PASSWORD). Order:", JSON.stringify(o));
    return false;
  }
  const from = `"${site.name} Store" <${t.user}>`;
  try {
    await t.mailer.sendMail({
      from,
      to: site.contactEmail,
      replyTo: `"${o.name.replace(/"/g, "")}" <${o.email}>`,
      subject: `New ATH Móvil order ${o.reference}: ${formatPrice(o.total)} (${o.delivery.kind === "ship" ? "ship" : "pickup"})`,
      text: `New order paid with ATH Móvil.\n\nBuyer: ${o.name}\nEmail: ${o.email}\nPhone: ${o.phone}\n\n${orderText(o)}\n`,
    });
  } catch (err) {
    console.error("[order] Couldn't email the order to the store. Order:", JSON.stringify(o), err);
    return false;
  }
  try {
    await t.mailer.sendMail({
      from,
      to: o.email,
      replyTo: site.contactEmail,
      subject: `Your ${site.name} order ${o.reference}`,
      text: `¡Gracias, ${o.name}!\n\nWe received your ATH Móvil payment. ${
        o.delivery.kind === "ship"
          ? "We'll email you tracking details when your order ships."
          : "Bring this email to the event to pick up your order."
      }\n\n${orderText(o)}\n\nQuestions? Reply to this email.\n`,
    });
  } catch (err) {
    console.error("[order] Couldn't send the buyer confirmation:", err);
  }
  return true;
}
