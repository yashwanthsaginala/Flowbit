"use client";

import { useState } from "react";
import axios from "axios";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE;

export default function ChatWithData() {
  const [prompt, setPrompt] = useState("");
  const [sql, setSql] = useState("");
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const handleAsk = async () => {
    if (!prompt.trim()) return;
    setLoading(true);
    setSql("");
    setData([]);

    try {
      const res = await axios.post(`${API_BASE}/chat-with-data`, { prompt });
      setSql(res.data.sql);
      setData(res.data.data || []);
    } catch (err) {
      console.error("Chat error:", err);
      alert("Something went wrong! Check console for details.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8 space-y-6">
      <Card className="p-6 flex flex-col gap-4">
        <h1 className="text-2xl font-bold">💬 Chat with Data</h1>
        <p className="text-gray-500">Ask natural language questions about your invoices, vendors, and payments.</p>

        <div className="flex gap-2">
          <Input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="e.g. Show me total spend in the last 90 days"
            className="flex-1"
          />
          <Button onClick={handleAsk} disabled={loading}>
            {loading ? "Thinking..." : "Ask"}
          </Button>
        </div>
      </Card>

      {sql && (
        <Card className="p-6">
          <h2 className="text-lg font-semibold mb-2">🧠 Generated SQL</h2>
          <pre className="bg-gray-100 p-4 rounded-md text-sm overflow-auto">{sql}</pre>
        </Card>
      )}

      {data.length > 0 && (
        <Card className="p-6">
          <h2 className="text-lg font-semibold mb-4">📊 Results</h2>
          <div className="overflow-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  {Object.keys(data[0]).map((key) => (
                    <TableHead key={key}>{key}</TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.map((row, i) => (
                  <TableRow key={i}>
                    {Object.values(row).map((val, j) => (
                      <TableCell key={j}>{String(val)}</TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </Card>
      )}

      {!loading && data.length === 0 && sql && (
        <p className="text-gray-500 text-center">No data returned for this query.</p>
      )}
    </div>
  );
}
