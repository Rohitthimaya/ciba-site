"use client";

function fileName(title) {
  const slug = String(title || "event")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60);
  return slug || "event";
}

function save(blob, name) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  URL.revokeObjectURL(url);
}

function rasterize(svgUrl, width, height) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const context = canvas.getContext("2d");
      context.fillStyle = "#fbf4f1";
      context.fillRect(0, 0, width, height);
      context.drawImage(image, 0, 0, width, height);
      canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("empty"))), "image/png");
    };
    image.onerror = () => reject(new Error("poster"));
    image.src = svgUrl;
  });
}

export default function DownloadPoster({ svg, title }) {
  async function download() {
    const box = String(svg).match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/);
    const width = Math.round(Number(box?.[1] || 1080));
    const height = Math.round(Number(box?.[2] || 1200));
    const source = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(source);
    try {
      const png = await rasterize(url, width, height);
      save(png, `${fileName(title)}-poster.png`);
    } catch {
      save(source, `${fileName(title)}-poster.svg`);
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  return (
    <button type="button" className="flyer-download no-print" onClick={download}>
      Download poster
    </button>
  );
}
