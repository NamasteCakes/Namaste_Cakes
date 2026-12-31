import { Resend } from "resend";
import { EmailDelivery, Inquiry, Order, User } from "./types";
import {
  inquiryAdminTemplate,
  orderPlacedAdminTemplate,
  orderPlacedCustomerTemplate,
  orderDeliveredTemplate,
  passwordResetTemplate,
  orderReadyTemplate,
  registrationAdminTemplate,
} from "./email/templates";
import { readDB, writeDB } from "./db";
import { decryptResetEmailContent, encryptResetEmailContent } from "./passwordResetCrypto";

const RESEND_RETRY_WINDOW_MS = 23 * 60 * 60 * 1000;
const MAX_RETRY_DELAY_MS = 60 * 60 * 1000;
const RETRY_INTERVAL_MS = 60 * 1000;

export interface EmailSendParams {
  from: string;
  to: string[];
  subject: string;
  html: string;
  text: string;
}

export interface EmailSendOptions {
  idempotencyKey: string;
}

export interface EmailSendResult {
  data: { id: string } | null;
  error: { name?: string; message: string } | null;
}

export type EmailSender = (
  params: EmailSendParams,
  options: EmailSendOptions,
) => Promise<EmailSendResult>;

export interface EmailDeliveryStore {
  getAll(): EmailDelivery[];
  saveAll(deliveries: EmailDelivery[]): void;
}

function getStoreName(): string {
  return process.env.STORE_NAME || "Namaste Cake";
}

function addDelivery(
  deliveries: EmailDelivery[],
  input: Omit<EmailDelivery, "status" | "attempts" | "nextAttemptAt">,
): string {
  const existing = deliveries.find((delivery) => delivery.id === input.id);
  if (existing) return existing.id;

  deliveries.push({
    ...input,
    status: "pending",
    attempts: 0,
    nextAttemptAt: input.createdAt,
  });
  return input.id;
}

export function enqueueRegistrationEmail(
  deliveries: EmailDelivery[],
  user: Pick<User, "id" | "name" | "email">,
  signupTime: string,
): string | null {
  try {
    const template = registrationAdminTemplate({
      storeName: getStoreName(),
      name: user.name,
      email: user.email,
      signupTime,
    });

    return addDelivery(deliveries, {
      id: `registration-admin/${user.id}`,
      eventType: "registration-admin",
      recipient: "",
      recipientType: "admin",
      ...template,
      idempotencyKey: `registration-admin/${user.id}`,
      createdAt: signupTime,
    });
  } catch (error) {
    console.error("[Email] Could not queue registration notification:", error);
    return null;
  }
}

export function enqueueOrderPlacedEmails(
  deliveries: EmailDelivery[],
  order: Order,
  customerEmail: string,
): string[] {
  try {
    const createdAt = order.createdAt;
    const eventId = order.checkoutRequestId || order.id;
    const templateData = {
      storeName: getStoreName(),
      order,
      customerEmail: customerEmail || undefined,
      currency: "EUR",
    };
    const queued: string[] = [];

    queued.push(
      addDelivery(deliveries, {
        id: `order-admin/${eventId}`,
        eventType: "order-admin",
        recipient: "",
        recipientType: "admin",
        ...orderPlacedAdminTemplate(templateData),
        idempotencyKey: `order-admin/${eventId}`,
        createdAt,
      }),
    );

    if (customerEmail.trim()) {
      queued.push(
        addDelivery(deliveries, {
          id: `order-customer/${eventId}`,
          eventType: "order-customer",
          recipient: customerEmail,
          recipientType: "customer",
          ...orderPlacedCustomerTemplate(templateData),
          idempotencyKey: `order-customer/${eventId}`,
          createdAt,
        }),
      );
    }

    return queued;
  } catch (error) {
    console.error("[Email] Could not queue order notifications:", error);
    return [];
  }
}

export function enqueueOrderReadyEmail(
  deliveries: EmailDelivery[],
  order: Order,
  customerEmail: string,
): string | null {
  try {
    if (!customerEmail.trim()) return null;

    const eventId = order.checkoutRequestId || order.id;
    const template = orderReadyTemplate({
      storeName: getStoreName(),
      customerName: order.customerName,
      orderId: order.id,
    });
    return addDelivery(deliveries, {
      id: `ready-customer/${eventId}`,
      eventType: "ready-customer",
      recipient: customerEmail,
      recipientType: "customer",
      ...template,
      idempotencyKey: `ready-customer/${eventId}`,
      createdAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error("[Email] Could not queue order-ready notification:", error);
    return null;
  }
}

export function enqueueOrderDeliveredEmail(
  deliveries: EmailDelivery[],
  order: Order,
  customerEmail: string,
): string | null {
  try {
    if (!customerEmail.trim()) return null;

    const eventId = order.checkoutRequestId || order.id;
    const template = orderDeliveredTemplate({
      storeName: getStoreName(),
      customerName: order.customerName,
      orderId: order.id,
    });
    return addDelivery(deliveries, {
      id: `delivered-customer/${eventId}`,
      eventType: "delivered-customer",
      recipient: customerEmail,
      recipientType: "customer",
      ...template,
      idempotencyKey: `delivered-customer/${eventId}`,
      createdAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error("[Email] Could not queue order-delivered notification:", error);
    return null;
  }
}

export function enqueuePasswordResetEmail(
  deliveries: EmailDelivery[],
  recipient: string,
  challengeId: string,
  code: string,
  createdAt: string,
  expiresAt: string,
): string | null {
  try {
    const template = passwordResetTemplate({
      storeName: getStoreName(),
      code,
      expiresInMinutes: 10,
    });
    const encryptedContent = encryptResetEmailContent({
      html: template.html,
      text: template.text,
    });

    return addDelivery(deliveries, {
      id: `password-reset/${challengeId}`,
      eventType: "password-reset",
      recipient,
      recipientType: "customer",
      subject: template.subject,
      html: "",
      text: "",
      encryptedContent,
      idempotencyKey: `password-reset/${challengeId}`,
      createdAt,
      expiresAt,
    });
  } catch (error) {
    console.error("[Email] Could not queue password reset email:", error);
    return null;
  }
}

export function enqueueInquiryEmail(
  deliveries: EmailDelivery[],
  inquiry: Inquiry,
): string | null {
  const adminEmail = process.env.ADMIN_EMAIL;
  if (!adminEmail) return null;

  const template = inquiryAdminTemplate({
    storeName: getStoreName(),
    inquiryId: inquiry.id,
    name: inquiry.name,
    email: inquiry.email,
    phone: inquiry.phone,
    message: inquiry.message,
    photoUrls: inquiry.photos || [],
    createdAt: inquiry.createdAt,
  });

  return addDelivery(deliveries, {
    id: `inquiry-admin/${inquiry.id}`,
    eventType: "inquiry-admin",
    recipient: adminEmail,
    recipientType: "admin",
    subject: template.subject,
    html: template.html,
    text: template.text,
    idempotencyKey: `inquiry-admin/${inquiry.id}`,
    createdAt: inquiry.createdAt,
  });
}

function getProductionStore(): EmailDeliveryStore {
  return {
    getAll: () => readDB().emailDeliveries,
    saveAll: (deliveries) => {
      const db = readDB();
      db.emailDeliveries = deliveries;
      writeDB(db);
    },
  };
}

let resendClient: Resend | undefined;
let resendClientKey: string | undefined;

const sendWithResend: EmailSender = async (params, options) => {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) throw new Error("RESEND_API_KEY is not configured");
  if (!resendClient || resendClientKey !== apiKey) {
    resendClient = new Resend(apiKey);
    resendClientKey = apiKey;
  }
  return resendClient.emails.send(params, options);
};

export class TransactionalEmailService {
  private readonly processing = new Set<string>();

  constructor(
    private readonly store: EmailDeliveryStore = getProductionStore(),
    private readonly sender: EmailSender = sendWithResend,
    private readonly now: () => number = Date.now,
  ) {}

  async deliverById(id: string): Promise<void> {
    if (this.processing.has(id)) return;

    const deliveries = this.store.getAll();
    const delivery = deliveries.find((candidate) => candidate.id === id);
    if (!delivery || delivery.status !== "pending") return;

    const now = this.now();
    if (Date.parse(delivery.nextAttemptAt) > now) return;
    if (delivery.expiresAt && Date.parse(delivery.expiresAt) <= now) {
      delivery.status = "failed";
      delivery.encryptedContent = undefined;
      delivery.lastError = "Password reset code expired before email delivery";
      this.store.saveAll(deliveries);
      console.error(`[Email] Password reset delivery expired for ${delivery.id}`);
      return;
    }
    const retryCutoff = Date.parse(delivery.createdAt) + RESEND_RETRY_WINDOW_MS;
    if (now >= retryCutoff) {
      delivery.status = "failed";
      delivery.encryptedContent = undefined;
      delivery.lastError = "Resend's idempotency retry window has expired";
      this.store.saveAll(deliveries);
      console.error(`[Email] Retry window expired for ${delivery.id}`);
      return;
    }

    this.processing.add(id);
    delivery.status = "sending";
    delivery.attempts += 1;
    this.store.saveAll(deliveries);

    try {
      const recipient =
        delivery.recipientType === "admin" ? process.env.ADMIN_EMAIL || "" : delivery.recipient;
      if (!recipient) throw new Error("ADMIN_EMAIL is not configured");
      const from = process.env.EMAIL_FROM;
      if (!from) throw new Error("EMAIL_FROM is not configured");
      const content = delivery.encryptedContent
        ? decryptResetEmailContent(delivery.encryptedContent)
        : { html: delivery.html, text: delivery.text };

      const result = await this.sender(
        {
          from,
          to: [recipient],
          subject: delivery.subject,
          html: content.html,
          text: content.text,
        },
        { idempotencyKey: delivery.idempotencyKey },
      );

      if (result.error) throw new Error(`${result.error.name || "ResendError"}: ${result.error.message}`);
      if (!result.data?.id) throw new Error("Resend returned no email ID");

      const latest = this.store.getAll();
      const sentDelivery = latest.find((candidate) => candidate.id === id);
      if (sentDelivery) {
        sentDelivery.status = "sent";
        sentDelivery.resendEmailId = result.data.id;
        sentDelivery.lastError = undefined;
        sentDelivery.encryptedContent = undefined;
        this.store.saveAll(latest);
      }
    } catch (error) {
      const latest = this.store.getAll();
      const failedDelivery = latest.find((candidate) => candidate.id === id);
      if (failedDelivery) {
        const retryDelay = Math.min(60_000 * 2 ** Math.min(failedDelivery.attempts - 1, 10), MAX_RETRY_DELAY_MS);
        const nextAttempt = this.now() + retryDelay;
        failedDelivery.lastError = error instanceof Error ? error.message : String(error);

        if (
          nextAttempt >= Date.parse(failedDelivery.createdAt) + RESEND_RETRY_WINDOW_MS ||
          (failedDelivery.expiresAt !== undefined && nextAttempt >= Date.parse(failedDelivery.expiresAt))
        ) {
          failedDelivery.status = "failed";
          failedDelivery.encryptedContent = undefined;
        } else {
          failedDelivery.status = "pending";
          failedDelivery.nextAttemptAt = new Date(nextAttempt).toISOString();
        }
        this.store.saveAll(latest);
      }
      console.error(`[Email] Delivery failed for ${id}:`, error);
    } finally {
      this.processing.delete(id);
    }
  }

  async retryDue(): Promise<void> {
    const now = this.now();
    const dueIds = this.store
      .getAll()
      .filter((delivery) => delivery.status === "pending" && Date.parse(delivery.nextAttemptAt) <= now)
      .map((delivery) => delivery.id);
    await Promise.all(dueIds.map((id) => this.deliverById(id)));
  }

  recoverInterruptedDeliveries(): void {
    const deliveries = this.store.getAll();
    let changed = false;
    for (const delivery of deliveries) {
      if (delivery.status === "sending") {
        delivery.status = "pending";
        delivery.nextAttemptAt = new Date(this.now()).toISOString();
        changed = true;
      }
    }
    if (changed) this.store.saveAll(deliveries);
  }
}

export const transactionalEmailService = new TransactionalEmailService();

export function dispatchEmailById(id: string | null): void {
  if (!id) return;
  void transactionalEmailService.deliverById(id).catch((error) => {
    console.error(`[Email] Could not process delivery ${id}:`, error);
  });
}

export function startEmailRetryWorker(): void {
  transactionalEmailService.recoverInterruptedDeliveries();
  void transactionalEmailService.retryDue().catch((error) => {
    console.error("[Email] Retry worker failed:", error);
  });
  const timer = setInterval(() => {
    void transactionalEmailService.retryDue().catch((error) => {
      console.error("[Email] Retry worker failed:", error);
    });
  }, RETRY_INTERVAL_MS);
  timer.unref();
}
