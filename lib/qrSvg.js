import QRCode from "qrcode";

export function qrSvg(text) {
  return QRCode.toString(text, {
    type: "svg",
    margin: 1,
    color: { dark: "#003e51", light: "#ffffff" },
  });
}
