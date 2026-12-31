import assert from "node:assert/strict";
import test from "node:test";
import { EmailDelivery } from "./types";
import {
  enqueuePasswordResetEmail,
  enqueueRegistrationEmail,
  EmailDeliveryStore,
  EmailSender,
  TransactionalEmailService,
} from "./emailService";
import { decryptResetEmailContent } from "./passwordResetCrypto";
import {
  inquiryAdminTemplate,
  orderPlacedCustomerTemplate,
  orderReadyTemplate,
  registrationAdminTemplate,
} from "./email/templates";

function createStore(deliveries: EmailDelivery[]): EmailDeliveryStore {
  return {
    getAll: () => deliveries,
    saveAll: (updated) => {
      if (updated !== deliveries) deliveries.splice(0, deliveries.length, ...updated);
    },
  };
}

test("registration notification escapes user data and includes HTML and text", () => {
  const template = registrationAdminTemplate({
    storeName: "Cake Shop",
    name: `<img src=x onerror="alert(1)">`,
    email: "customer@example.com",
    signupTime: "2026-12-24T00:00:00.000Z",
  });

  assert.equal(template.html.includes(`<img src=x`), false);
  assert.equal(template.html.includes("&lt;img src=x"), true);
  assert.match(template.text, /customer@example\.com/);
});

test("inquiry notification renders reference photos and rejects unsafe photo URLs", () => {
  const template = inquiryAdminTemplate({
    storeName: "Cake Shop",
    inquiryId: "INQ-1",
    name: "A Customer",
    email: "customer@example.com",
    phone: "+31 6 12345678",
    message: "Please make this cake.",
    photoUrls: [
      "https://images.example.com/cake.jpg",
      "javascript:alert(1)",
    ],
    createdAt: "2026-12-24T00:00:00.000Z",
  });

  assert.match(template.html, /<img src="https:\/\/images\.example\.com\/cake\.jpg"/);
  assert.match(template.html, /<a href="https:\/\/images\.example\.com\/cake\.jpg"/);
  assert.doesNotMatch(template.html, /javascript:/);
  assert.match(template.text, /Photo 1: https:\/\/images\.example\.com\/cake\.jpg/);
  assert.doesNotMatch(template.text, /javascript:/);
});

test("order confirmation and ready templates include order details in both formats", () => {
  const orderTemplate = orderPlacedCustomerTemplate({
    storeName: "Cake Shop",
    currency: "EUR",
    order: {
      id: "ORD-1234",
      customerName: "Casey",
      items: [{ id: "cake-1", name: "<Chocolate Cake>", price: 10, quantity: 2, image: "" }],
      addonGifts: [{ id: "gift-1", name: "Candles", price: 2, quantity: 1, image: "" }],
      totalPrice: 22,
    },
  });
  const readyTemplate = orderReadyTemplate({
    storeName: "Cake Shop",
    customerName: "Casey",
    orderId: "ORD-1234",
  });

  assert.match(orderTemplate.text, /Order number: ORD-1234/);
  assert.match(orderTemplate.text, /2 x <Chocolate Cake>/);
  assert.match(orderTemplate.text, /1 x Candles/);
  assert.match(orderTemplate.text, /Total: .* \(EUR\)/);
  assert.equal(orderTemplate.html.includes("<Chocolate Cake>"), false);
  assert.match(orderTemplate.html, /&lt;Chocolate Cake&gt;/);
  assert.match(readyTemplate.text, /ORD-1234/);
  assert.ok(readyTemplate.html);
});

test("password reset codes are encrypted in queued email content", () => {
  process.env.PASSWORD_RESET_SECRET = "a".repeat(64);

  const deliveries: EmailDelivery[] = [];
  const code = "123456";
  const createdAt = "2026-12-24T00:00:00.000Z";
  const deliveryId = enqueuePasswordResetEmail(
    deliveries,
    "customer@example.com",
    "challenge-1",
    code,
    createdAt,
    "2026-12-24T00:10:00.000Z",
  );

  assert.ok(deliveryId);
  assert.equal(deliveries[0].html, "");
  assert.equal(deliveries[0].text, "");
  assert.equal(deliveries[0].encryptedContent?.includes(code), false);
  const content = decryptResetEmailContent(deliveries[0].encryptedContent || "");
  assert.match(content.text, new RegExp(code));
});

test("password reset delivery decrypts only for sending and clears the ciphertext after success", async () => {
  process.env.PASSWORD_RESET_SECRET = "c".repeat(64);
  process.env.EMAIL_FROM = "Cake Shop <orders@example.com>";

  const deliveries: EmailDelivery[] = [];
  const createdAt = "2026-12-24T00:00:00.000Z";
  const deliveryId = enqueuePasswordResetEmail(
    deliveries,
    "customer@example.com",
    "challenge-2",
    "654321",
    createdAt,
    "2026-12-24T00:10:00.000Z",
  );
  assert.ok(deliveryId);

  let sentText = "";
  const sender: EmailSender = async (params) => {
    sentText = params.text;
    return { data: { id: "reset-email-1" }, error: null };
  };
  const service = new TransactionalEmailService(
    createStore(deliveries),
    sender,
    () => Date.parse(createdAt),
  );

  await service.deliverById(deliveryId);

  assert.match(sentText, /654321/);
  assert.equal(deliveries[0].status, "sent");
  assert.equal(deliveries[0].encryptedContent, undefined);
});

test("duplicate enqueue and repeated delivery produce one Resend request", async () => {
  process.env.ADMIN_EMAIL = "admin@example.com";
  process.env.EMAIL_FROM = "Cake Shop <orders@example.com>";

  const deliveries: EmailDelivery[] = [];
  const user = { id: "user-1", name: "A Customer", email: "customer@example.com" };
  const createdAt = "2026-12-24T00:00:00.000Z";
  const deliveryId = enqueueRegistrationEmail(deliveries, user, createdAt);
  assert.equal(enqueueRegistrationEmail(deliveries, user, createdAt), deliveryId);
  assert.equal(deliveries.length, 1);

  let sendCount = 0;
  const sender: EmailSender = async (_params, options) => {
    sendCount += 1;
    assert.equal(options.idempotencyKey, "registration-admin/user-1");
    return { data: { id: "resend-email-1" }, error: null };
  };
  const service = new TransactionalEmailService(createStore(deliveries), sender, () => Date.parse(createdAt));

  await service.deliverById(deliveryId);
  await service.deliverById(deliveryId);

  assert.equal(sendCount, 1);
  assert.equal(deliveries[0].status, "sent");
  assert.equal(deliveries[0].resendEmailId, "resend-email-1");
});

test("failed delivery is retained and retried with the same idempotency key", async () => {
  process.env.ADMIN_EMAIL = "admin@example.com";
  process.env.EMAIL_FROM = "Cake Shop <orders@example.com>";

  const deliveries: EmailDelivery[] = [];
  const createdAt = "2026-12-24T00:00:00.000Z";
  const deliveryId = enqueueRegistrationEmail(
    deliveries,
    { id: "user-2", name: "Retry Customer", email: "retry@example.com" },
    createdAt,
  );

  let now = Date.parse(createdAt);
  let sendCount = 0;
  const idempotencyKeys: string[] = [];
  const sender: EmailSender = async (_params, options) => {
    sendCount += 1;
    idempotencyKeys.push(options.idempotencyKey);
    if (sendCount === 1) return { data: null, error: { message: "Temporary failure" } };
    return { data: { id: "resend-email-2" }, error: null };
  };
  const service = new TransactionalEmailService(createStore(deliveries), sender, () => now);

  await service.deliverById(deliveryId);
  assert.equal(deliveries[0].status, "pending");
  assert.equal(deliveries[0].attempts, 1);

  now = Date.parse(deliveries[0].nextAttemptAt);
  await service.retryDue();

  assert.equal(sendCount, 2);
  assert.deepEqual(idempotencyKeys, ["registration-admin/user-2", "registration-admin/user-2"]);
  assert.equal(deliveries[0].status, "sent");
});
