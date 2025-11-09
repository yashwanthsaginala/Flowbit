import { Router, Request, Response } from "express";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const router = Router();

// --- /stats ---
router.get("/stats", async (_req: Request, res: Response) => {
  try {
    const totalInvoices = await prisma.invoice.count();
    const totalSpend = await prisma.invoice.aggregate({
      _sum: { totalAmount: true },
    });
    const avgInvoiceValue = await prisma.invoice.aggregate({
      _avg: { totalAmount: true },
    });

    // No Document model exists — use totalInvoices as fallback
    const docsUploaded = totalInvoices;

    res.json({
      totalSpend: totalSpend._sum.totalAmount || 0,
      totalInvoices,
      docsUploaded,
      avgInvoiceValue: avgInvoiceValue._avg.totalAmount || 0,
    });
  } catch (err) {
    console.error("❌ Error in /stats:", err);
    res.status(500).json({ error: "Error fetching stats", details: err });
  }
});

// --- /invoice-trends ---
router.get("/invoice-trends", async (_req: Request, res: Response) => {
  try {
    const data = await prisma.$queryRawUnsafe(`
      SELECT 
        DATE_TRUNC('month', "invoiceDate") AS month,
        COUNT(*) AS invoice_count,
        SUM("totalAmount") AS total_spend
      FROM "Invoice"
      GROUP BY month
      ORDER BY month;
    `);
    res.json(data);
  } catch (err) {
    console.error("❌ Error in /invoice-trends:", err);
    res.status(500).json({ error: "Error fetching invoice trends", details: err });
  }
});

// --- /vendors/top10 ---
router.get("/vendors/top10", async (_req: Request, res: Response) => {
  try {
    const data = await prisma.$queryRawUnsafe(`
      SELECT 
        v.name AS vendor,
        SUM(i."totalAmount") AS spend
      FROM "Invoice" i
      JOIN "Vendor" v ON i."vendorId" = v.id
      GROUP BY v.name
      ORDER BY spend DESC
      LIMIT 10;
    `);
    res.json(data);
  } catch (err) {
    console.error("❌ Error in /vendors/top10:", err);
    res.status(500).json({ error: "Error fetching top vendors", details: err });
  }
});

// --- /cash-outflow ---
router.get("/cash-outflow", async (_req: Request, res: Response) => {
  try {
    const data = await prisma.$queryRawUnsafe(`
      SELECT 
        DATE_TRUNC('month', p."dueDate") AS due_month,
        SUM(p."discountedTotal") AS total_outflow
      FROM "Payment" p
      WHERE p."dueDate" IS NOT NULL
      GROUP BY due_month
      ORDER BY due_month;
    `);
    res.json(data);
  } catch (err) {
    console.error("❌ Error in /cash-outflow:", err);
    res.status(500).json({ error: "Error fetching cash outflow", details: err });
  }
});

// --- /invoices ---
router.get("/invoices", async (req: Request, res: Response) => {
  try {
    const search = req.query.search ? String(req.query.search) : "";

    const invoices = await prisma.invoice.findMany({
      where: search
        ? {
            OR: [
              { invoiceNumber: { contains: search, mode: "insensitive" } },
              { vendor: { name: { contains: search, mode: "insensitive" } } },
              { customer: { name: { contains: search, mode: "insensitive" } } },
            ],
          }
        : {},
      include: { vendor: true, customer: true },
      orderBy: { invoiceDate: "desc" },
      take: 100,
    });

    res.json(invoices);
  } catch (err) {
    console.error("❌ Error in /invoices:", err);
    res.status(500).json({ error: "Error fetching invoices", details: err });
  }
});

export default router;
