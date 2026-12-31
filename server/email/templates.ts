import { AddonGiftItem, Order, OrderItem } from "../types";

export interface RegistrationAdminEmailData {
  storeName: string;
  name: string;
  email: string;
  signupTime: string;
}

export interface OrderEmailData {
  storeName: string;
  order: Pick<Order, "id" | "customerName" | "items" | "addonGifts" | "totalPrice">;
  customerEmail?: string;
  currency: string;
}

export interface ReadyEmailData {
  storeName: string;
  customerName: string;
  orderId: string;
}

export interface PasswordResetEmailData {
  storeName: string;
  code: string;
  expiresInMinutes: number;
}

export interface InquiryAdminEmailData {
  storeName: string;
  inquiryId: string;
  name: string;
  email: string;
  phone: string;
  message: string;
  photoUrls: string[];
  createdAt: string;
}

export interface EmailTemplate {
  subject: string;
  html: string;
  text: string;
}

function escapeHtml(value: unknown): string {
  return String(value ?? "").replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };
    return entities[character];
  });
}

function layout(storeName: string, heading: string, content: string): string {
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${escapeHtml(heading)}</title>
  </head>
  <body style="margin:0;padding:24px 12px;background:#fff8f1;font-family:Arial,sans-serif;color:#382b26;">
    <div style="width:100%;max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #f0dfd1;border-radius:16px;overflow:hidden;">
      <div style="padding:22px 24px;background:#57313f;color:#ffffff;font-size:20px;font-weight:700;">${escapeHtml(storeName)}</div>
      <main style="padding:24px;">
        <h1 style="margin:0 0 18px;font-size:22px;line-height:1.3;">${escapeHtml(heading)}</h1>
        ${content}
      </main>
    </div>
  </body>
</html>`;
}

function formatCurrency(amount: number, currency: string): string {
  return new Intl.NumberFormat("en-NL", { style: "currency", currency }).format(amount);
}

function orderLines(items: OrderItem[], addons: AddonGiftItem[] = []) {
  return [
    ...items.map((item) => ({ name: item.name, quantity: item.quantity, price: item.price })),
    ...addons.map((item) => ({ name: item.name, quantity: item.quantity, price: item.price })),
  ];
}

function itemListHtml(lines: ReturnType<typeof orderLines>, currency: string): string {
  return lines
    .map(
      (item) =>
        `<li style="padding:8px 0;border-bottom:1px solid #f0dfd1;">${escapeHtml(item.quantity)} × ${escapeHtml(item.name)} <span style="white-space:nowrap;">(${escapeHtml(formatCurrency(item.price, currency))} each)</span></li>`,
    )
    .join("");
}

function itemListText(lines: ReturnType<typeof orderLines>, currency: string): string {
  return lines
    .map((item) => `${item.quantity} x ${item.name} (${formatCurrency(item.price, currency)} each)`)
    .join("\n");
}

export function registrationAdminTemplate(data: RegistrationAdminEmailData): EmailTemplate {
  const subject = `New registration at ${data.storeName}`;
  const safeName = escapeHtml(data.name);
  const safeEmail = escapeHtml(data.email);
  const safeSignupTime = escapeHtml(data.signupTime);

  return {
    subject,
    html: layout(
      data.storeName,
      "A new customer registered",
      `<p style="margin:0 0 12px;">A new account was created at your store.</p>
       <p style="margin:0 0 8px;"><strong>Name:</strong> ${safeName}</p>
       <p style="margin:0 0 8px;"><strong>Email:</strong> ${safeEmail}</p>
       <p style="margin:0;"><strong>Signup time:</strong> ${safeSignupTime}</p>`,
    ),
    text: `${data.storeName}\nA new customer registered\n\nName: ${data.name}\nEmail: ${data.email}\nSignup time: ${data.signupTime}`,
  };
}

export function orderPlacedCustomerTemplate(data: OrderEmailData): EmailTemplate {
  const { order } = data;
  const lines = orderLines(order.items, order.addonGifts);
  const total = formatCurrency(order.totalPrice, data.currency);
  return {
    subject: `Order ${order.id} confirmed - ${data.storeName}`,
    html: layout(
      data.storeName,
      "Thank you for your order",
      `<p style="margin:0 0 16px;">Hello ${escapeHtml(order.customerName)}, your order has been confirmed.</p>
       <p style="margin:0 0 12px;"><strong>Order number:</strong> ${escapeHtml(order.id)}</p>
       <ul style="margin:0 0 18px;padding-left:22px;">${itemListHtml(lines, data.currency)}</ul>
       <p style="margin:0;font-size:18px;font-weight:700;">Total: ${escapeHtml(total)} (${escapeHtml(data.currency)})</p>`,
    ),
    text: `${data.storeName}\nThank you for your order, ${order.customerName}.\n\nOrder number: ${order.id}\n${itemListText(lines, data.currency)}\n\nTotal: ${total} (${data.currency})`,
  };
}

export function orderPlacedAdminTemplate(data: OrderEmailData): EmailTemplate {
  const { order } = data;
  const lines = orderLines(order.items, order.addonGifts);
  const total = formatCurrency(order.totalPrice, data.currency);
  return {
    subject: `New confirmed order ${order.id} - ${data.storeName}`,
    html: layout(
      data.storeName,
      "A new order was confirmed",
      `<p style="margin:0 0 8px;"><strong>Order number:</strong> ${escapeHtml(order.id)}</p>
       <p style="margin:0 0 12px;"><strong>Customer:</strong> ${escapeHtml(order.customerName)}${data.customerEmail ? ` (${escapeHtml(data.customerEmail)})` : ""}</p>
       <ul style="margin:0 0 18px;padding-left:22px;">${itemListHtml(lines, data.currency)}</ul>
       <p style="margin:0;font-size:18px;font-weight:700;">Total: ${escapeHtml(total)} (${escapeHtml(data.currency)})</p>`,
    ),
    text: `${data.storeName}\nA new order was confirmed.\n\nOrder number: ${order.id}\nCustomer: ${order.customerName}${data.customerEmail ? ` (${data.customerEmail})` : ""}\n${itemListText(lines, data.currency)}\n\nTotal: ${total} (${data.currency})`,
  };
}

export function orderReadyTemplate(data: ReadyEmailData): EmailTemplate {
  return {
    subject: `Order ${data.orderId} is ready - ${data.storeName}`,
    html: layout(
      data.storeName,
      "Your order is ready",
      `<p style="margin:0 0 12px;">Hello ${escapeHtml(data.customerName)}, your order is ready for collection.</p>
       <p style="margin:0;"><strong>Order number:</strong> ${escapeHtml(data.orderId)}</p>`,
    ),
    text: `${data.storeName}\nHello ${data.customerName}, your order is ready for collection.\n\nOrder number: ${data.orderId}`,
  };
}

export function orderDeliveredTemplate(data: ReadyEmailData): EmailTemplate {
  return {
    subject: `Order ${data.orderId} delivered - ${data.storeName}`,
    html: layout(
      data.storeName,
      "Your order has been delivered",
      `<p style="margin:0 0 12px;">Hello ${escapeHtml(data.customerName)}, your order has been marked as delivered.</p>
       <p style="margin:0;"><strong>Order number:</strong> ${escapeHtml(data.orderId)}</p>`,
    ),
    text: `${data.storeName}\nHello ${data.customerName}, your order has been marked as delivered.\n\nOrder number: ${data.orderId}`,
  };
}

export function passwordResetTemplate(data: PasswordResetEmailData): EmailTemplate {
  return {
    subject: `Your ${data.storeName} password reset code`,
    html: layout(
      data.storeName,
      "Reset your password",
      `<p style="margin:0 0 16px;">Enter this verification code to reset your password:</p>
       <p style="margin:0 0 16px;text-align:center;font-size:30px;font-weight:700;letter-spacing:8px;color:#57313f;">${escapeHtml(data.code)}</p>
       <p style="margin:0;">This code expires in ${escapeHtml(data.expiresInMinutes)} minutes. If you did not request a password reset, you can ignore this email.</p>`,
    ),
    text: `${data.storeName}\n\nUse this verification code to reset your password: ${data.code}\n\nThe code expires in ${data.expiresInMinutes} minutes. If you did not request a password reset, ignore this email.`,
  };
}

export function inquiryAdminTemplate(data: InquiryAdminEmailData): EmailTemplate {
  const photos = data.photoUrls.filter((url) => /^https?:\/\//i.test(url) || /^data:image\/(?:png|jpe?g|webp|gif);base64,/i.test(url));
  const photoGallery = photos.length
    ? `<div style="margin:0 0 16px;"><strong>Reference Photos (${photos.length}):</strong><div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:8px;">${photos
        .map((url, index) => {
          const safeUrl = escapeHtml(url);
          const image = `<img src="${safeUrl}" alt="Reference photo ${index + 1}" style="display:block;width:160px;height:160px;object-fit:cover;border:1px solid #eadadd;border-radius:8px;">`;
          return /^https?:\/\//i.test(url)
            ? `<a href="${safeUrl}" target="_blank" rel="noopener noreferrer" style="display:inline-block;">${image}</a>`
            : image;
        })
        .join("")}</div></div>`
    : `<p style="margin:0 0 12px;"><strong>Reference Photos:</strong> None attached</p>`;
  const publicPhotoUrls = photos.filter((url) => /^https?:\/\//i.test(url));
  const photoText = photos.length
    ? `${photos.length} reference photo(s) are shown in the HTML email.${publicPhotoUrls.length ? `\n${publicPhotoUrls.map((url, index) => `Photo ${index + 1}: ${url}`).join("\n")}` : ""}`
    : "Photos: None attached";

  return {
    subject: `New customer inquiry (${data.inquiryId}) - ${data.storeName}`,
    html: layout(
      data.storeName,
      "New website inquiry received",
      `<p style="margin:0 0 8px;"><strong>Inquiry ID:</strong> ${escapeHtml(data.inquiryId)}</p>
       <p style="margin:0 0 8px;"><strong>Name:</strong> ${escapeHtml(data.name)}</p>
       <p style="margin:0 0 8px;"><strong>Email:</strong> ${escapeHtml(data.email)}</p>
       <p style="margin:0 0 8px;"><strong>Phone:</strong> ${escapeHtml(data.phone)}</p>
       ${photoGallery}
       <p style="margin:0 0 6px;"><strong>Message:</strong></p>
       <p style="margin:0;white-space:pre-wrap;background:#fbf6f2;padding:12px;border-radius:10px;border:1px solid #eadadd;">${escapeHtml(data.message)}</p>`,
    ),
    text: `${data.storeName}\nNew website inquiry (${data.inquiryId})\n\nName: ${data.name}\nEmail: ${data.email}\nPhone: ${data.phone}\n${photoText}\n\nMessage:\n${data.message}`,
  };
}
