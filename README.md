# Recommendation Sheet (rs.jsdreamworks.com)

Private tool for JS Digital Studio. Enter client details, tick what to recommend,
adjust prices, then preview, download, print or email a branded PDF.

- `index.html`: the app (no build step, works offline once loaded).
- `catalog.js`: every bundle, package, care plan and service with its price (CAD).
  Edit this file on GitHub to change items or prices.
- `jspdf.umd.min.js`: the PDF library (jsPDF 2.5.2, MIT licence).
- Drafts and the document-number counter are saved in the browser you use.

## Email through Zoho

Zoho's Mail API doesn't accept calls straight from a web page, so a tiny free
Cloudflare Worker (`worker/zoho-proxy.js`) passes them through. It stores no
secrets and only accepts requests from rs.jsdreamworks.com. Paste its address
into the tool under Email > Zoho region > Zoho connector address.
