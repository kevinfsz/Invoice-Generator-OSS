import type { FileLocale } from "./i18n";

// Fallbacks for locales whose public dictionaries do not yet include these keys.
export const pdfMessages = {
  en: {
    "invoice.from": "From:",
    "pdf.generating": "Generating PDF…",
    "pdf.downloaded": "PDF downloaded!",
    "pdf.failed": "Failed to generate PDF",
  },
  es: {
    "invoice.from": "De:",
    "pdf.generating": "Generando PDF…",
    "pdf.downloaded": "¡PDF descargado!",
    "pdf.failed": "No se pudo generar el PDF",
  },
  "pt-BR": {
    "invoice.from": "De:",
    "pdf.generating": "Gerando PDF…",
    "pdf.downloaded": "PDF baixado!",
    "pdf.failed": "Não foi possível gerar o PDF",
  },
  fr: {
    "invoice.from": "De :",
    "pdf.generating": "Création du PDF…",
    "pdf.downloaded": "PDF téléchargé !",
    "pdf.failed": "Impossible de générer le PDF",
  },
  de: {
    "invoice.from": "Von:",
    "pdf.generating": "PDF wird erstellt…",
    "pdf.downloaded": "PDF heruntergeladen!",
    "pdf.failed": "PDF konnte nicht erstellt werden",
  },
  "zh-CN": {
    "invoice.from": "开票方：",
    "pdf.generating": "正在生成 PDF…",
    "pdf.downloaded": "PDF 已下载！",
    "pdf.failed": "生成 PDF 失败",
  },
} satisfies Record<FileLocale, Record<string, string>>;
