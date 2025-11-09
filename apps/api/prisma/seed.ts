import fs from "fs";
import path from "path";
//const fs = require("fs");
//const path = require("path");

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const jsonFilePath = path.join(__dirname, "../../../data/Analytics_Test_Data.json");

  if (!fs.existsSync(jsonFilePath)) {
    console.error("❌ JSON file not found at:", jsonFilePath);
    process.exit(1);
  }

  const raw = fs.readFileSync(jsonFilePath, "utf-8");
  const docs = JSON.parse(raw);

  for (const doc of docs) {
    const data = doc.extractedData?.llmData;
    if (!data) continue;

    const inv = data.invoice?.value || {};
    const vendorVal = data.vendor?.value || {};
    const custVal = data.customer?.value || {};
    const payVal = data.payment?.value || {};
    const sumVal = data.summary?.value || {};
    const lineItems = data.lineItems?.value?.items?.value || [];

    // --- Vendor ---
    const vendorName = vendorVal.vendorName?.value || "Unknown Vendor";
    const vendor = await prisma.vendor.upsert({
      where: { name: vendorName },
      update: {},
      create: {
        name: vendorName,
        address: vendorVal.vendorAddress?.value || null,
        taxId: vendorVal.vendorTaxId?.value || null,
      },
    });

    // --- Customer ---
    const customerName = custVal.customerName?.value || "Unknown Customer";
    const customer = await prisma.customer.upsert({
      where: { name: customerName },
      update: {},
      create: {
        name: customerName,
        address: custVal.customerAddress?.value || null,
      },
    });

    // --- Invoice ---
    const invoiceNumber = inv.invoiceId?.value || `INV-${Date.now()}`;

    // Check for duplicates
    const existingInvoice = await prisma.invoice.findUnique({
      where: { invoiceNumber },
    });

    let invoice;
    if (existingInvoice) {
      console.log(`⚠️ Skipping duplicate invoice: ${invoiceNumber}`);
      invoice = existingInvoice;
    } else {
      invoice = await prisma.invoice.create({
        data: {
          invoiceNumber,
          vendorId: vendor.id,
          customerId: customer.id,
          invoiceDate: inv.invoiceDate?.value ? new Date(inv.invoiceDate.value) : new Date(),
          deliveryDate: inv.deliveryDate?.value ? new Date(inv.deliveryDate.value) : null,
          subTotal: sumVal.subTotal?.value || null,
          totalTax: sumVal.totalTax?.value || null,
          totalAmount: sumVal.invoiceTotal?.value || null,
          documentType: sumVal.documentType?.value || null,
          currencySymbol: sumVal.currencySymbol?.value || "€",
          status: "processed",
        },
      });
    }

    // --- Line Items ---
    for (const item of lineItems) {
      try {
        await prisma.lineItem.create({
          data: {
            invoiceId: invoice.id,
            description: item.description?.value || null,
            quantity:
              typeof item.quantity?.value === "number"
                ? item.quantity.value
                : Number(item.quantity?.value) || null,
            unitPrice:
              typeof item.unitPrice?.value === "number"
                ? item.unitPrice.value
                : Number(item.unitPrice?.value) || null,
            totalPrice:
              typeof item.totalPrice?.value === "number"
                ? item.totalPrice.value
                : Number(item.totalPrice?.value) || null,
            sachkonto: item.Sachkonto?.value
              ? String(item.Sachkonto.value)
              : null,
            buschluessel: item.BUSchluessel?.value
              ? String(item.BUSchluessel.value)
              : null,
            vatRate: item.vatRate?.value || null,
            vatAmount: item.vatAmount?.value || null,
          },
        });
      } catch (err) {
        if (err instanceof Error) {
        console.warn("⚠️ Skipping line item due to invalid data:", err.message);
    } else {
        console.warn("⚠️ Skipping line item due to invalid data:", err);
}

      }
    }

    // --- Payment ---
    try {
      await prisma.payment.create({
        data: {
          invoiceId: invoice.id,
          bankAccountNumber: payVal.bankAccountNumber?.value || null,
          dueDate: payVal.dueDate?.value ? new Date(payVal.dueDate.value) : null,
          paymentTerms: payVal.paymentTerms?.value || null,
          netDays:
            typeof payVal.netDays?.value === "number"
              ? payVal.netDays.value
              : Number(payVal.netDays?.value) || null,
          discountPercent:
            typeof payVal.discountPercentage?.value === "number"
              ? payVal.discountPercentage.value
              : Number(payVal.discountPercentage?.value) || null,
          discountedTotal:
            typeof payVal.discountedTotal?.value === "number"
              ? payVal.discountedTotal.value
              : Number(payVal.discountedTotal?.value) || null,
        },
      });
    } catch (err) {
      if (err instanceof Error) {
  console.warn("⚠️ Skipping payment due to invalid data:", err.message);
} else {
  console.warn("⚠️ Skipping payment due to invalid data:", err);
}

    }
  }

  console.log("✅ Data imported successfully!");
}

main()
  .catch((e) => {
    console.error("❌ Error during seeding:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
