// backend/src/modules/payments/iyzico.ts

/* eslint-disable @typescript-eslint/no-var-requires */
const Iyzipay = require("iyzipay");

let iyzipayClient: any = null;

/**
 * Iyzico client'ı tembel (lazy) şekilde oluşturur.
 * Sadece ödeme yapılacağı zaman initialize olur.
 * Backend dosya yüklenirken API KEY boşsa backend CRASH ETMEZ.
 */
const getClient = () => {
  if (!iyzipayClient) {
    if (!process.env.IYZIPAY_API_KEY || !process.env.IYZIPAY_SECRET_KEY) {
      console.error("❌ Iyzico env eksik: IYZIPAY_API_KEY veya SECRET boş!");
      throw new Error("Iyzico API anahtarları eksik. Lütfen .env dosyasını kontrol edin.");
    }

    iyzipayClient = new Iyzipay({
      apiKey: process.env.IYZIPAY_API_KEY,
      secretKey: process.env.IYZIPAY_SECRET_KEY,
      uri: process.env.IYZIPAY_BASE_URL || "https://sandbox-api.iyzipay.com",
    });

    console.log("💳 Iyzico client initialized");
  }

  return iyzipayClient;
};

const DEFAULT_PRICE =
  process.env.SUBSCRIPTION_PRICE && !Number.isNaN(Number(process.env.SUBSCRIPTION_PRICE))
    ? Number(process.env.SUBSCRIPTION_PRICE)
    : 99.9;

/**
 * Checkout Form başlat
 */
export const initializeCheckoutForm = (params: {
  shopId: string;
  email: string;
  fullName: string;
  clientIp?: string;
  price?: number;
}) => {
  const iyzipay = getClient(); // <-- LAZY INIT

  const { shopId, email, fullName, clientIp, price } = params;

  const [name, ...rest] = fullName.split(" ");
  const firstName = name || "Musteri";
  const lastName = rest.join(" ") || "Soyad";

  const finalPrice = price && price > 0 ? price : DEFAULT_PRICE;
  const priceStr = finalPrice.toFixed(2);

  const conversationId = `shop-${shopId}-${Date.now()}`;
  const callbackUrl = `${process.env.APP_URL || "http://localhost:4000"}/api/billing/callback`;

  const request: any = {
    locale: Iyzipay.LOCALE.TR,
    conversationId,
    price: priceStr,
    paidPrice: priceStr,
    currency: Iyzipay.CURRENCY.TRY,
    basketId: `B-${shopId}`,
    paymentGroup: Iyzipay.PAYMENT_GROUP.PRODUCT,
    callbackUrl,
    buyer: {
      id: `BY-${shopId}`,
      name: firstName,
      surname: lastName,
      gsmNumber: "+905350000000",
      email,
      identityNumber: "11111111111",
      lastLoginDate: new Date().toISOString().slice(0, 19).replace("T", " "),
      registrationDate: new Date().toISOString().slice(0, 19).replace("T", " "),
      registrationAddress: "Adres belirtilmedi",
      ip: clientIp || "85.34.78.112",
      city: "Istanbul",
      country: "Turkey",
      zipCode: "34000",
    },
    shippingAddress: {
      contactName: fullName,
      city: "Istanbul",
      country: "Turkey",
      address: "Adres belirtilmedi",
      zipCode: "34000",
    },
    billingAddress: {
      contactName: fullName,
      city: "Istanbul",
      country: "Turkey",
      address: "Adres belirtilmedi",
      zipCode: "34000",
    },
    basketItems: [
      {
        id: `SUB-${shopId}`,
        name: "AI Shop Assistant Aylık Lisans",
        category1: "Yazilim",
        category2: "Abonelik",
        itemType: Iyzipay.BASKET_ITEM_TYPE.VIRTUAL,
        price: priceStr,
      },
    ],
  };

  return new Promise((resolve, reject) => {
    iyzipay.checkoutFormInitialize.create(request, (err: any, result: any) => {
      if (err) {
        console.error("iyzico checkoutFormInitialize ERROR:", err);
        return reject(err);
      }

      if (result.status !== "success") {
        console.error("iyzico checkoutFormInitialize FAILURE:", result);
        return reject(new Error(result.errorMessage || "Checkout form oluşturulamadı"));
      }

      resolve({
        checkoutFormContent: result.checkoutFormContent,
        token: result.token,
        conversationId,
      });
    });
  });
};

/**
 * Ödeme sonucunu token ile sorgula
 */
export const retrieveCheckoutForm = (token: string) => {
  const iyzipay = getClient(); // <-- LAZY INIT

  const request: any = {
    locale: Iyzipay.LOCALE.TR,
    conversationId: `retrieve-${Date.now()}`,
    token,
  };

  return new Promise((resolve, reject) => {
    iyzipay.checkoutForm.retrieve(request, (err: any, result: any) => {
      if (err) {
        console.error("iyzico retrieve ERROR:", err);
        return reject(err);
      }

      if (result.status !== "success") {
        console.error("iyzico retrieve FAILURE:", result);
        return reject(new Error(result.errorMessage || "Ödeme sorgulama başarısız"));
      }

      resolve(result);
    });
  });
};
