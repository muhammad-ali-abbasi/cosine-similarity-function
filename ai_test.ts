import * as http from "http";
const embed = (t: string): number[] => {
  const v = Array.from(t).map(ch => (ch.charCodeAt(0) % 13) / 13);
//   console.log('v',v)
  const dim = 16;
  const out = new Array(dim).fill(0);
//   console.log('out',out)
  v.forEach((n, i) => (out[i % dim] += n));
  return out;
};

function cosineSim(a: number[], b: number[]): number {
  let dot = 0, normA = 0, normB = 0;
for (let i = 0; i < a.length; i++) {
  dot += a[i]! * b[i]!;
  normA += a[i]! * a[i]!;
  normB += b[i]! * b[i]!;
}

  return dot / (Math.sqrt(normA) * Math.sqrt(normB) || 1);
}

const corpus = [
  "K-Beauty TikTok UGC platform",
  "MongoDB + Node.js queue worker",
  "Puppeteer stealth login example",
  "Vector search with cosine similarity",
  "AWS Lambda vs EC2 for inference",
];

function topK(query: string, k: number): { text: string; score: number }[] {
  const qVec = embed(query);
//   console.log('qVec',qVec);
  
  return corpus
    .map(text => ({ text, score: cosineSim(qVec, embed(text)) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, k);
}
const server = http.createServer((req: any, res: any) => {
  if (req.method === "GET" && req.url?.startsWith("/search")) {
    const url = new URL(req.url, `http://${req.headers.host}`);
    const q = url.searchParams.get("q") || "";
    const k = parseInt(url.searchParams.get("k") || "3", 10);
    const results = topK(q, k);
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify(results, null, 2));
  } else {
    res.writeHead(404);
    res.end("Not found");
  }
});

if (require.main === module) {
  console.log("Top-3 results for 'vector search':");
  console.log(topK("vector search", 3));
  server.listen(3001, () => {
    console.log("Server running at http://localhost:3001/search?q=vector+search&k=3");
  });
}
