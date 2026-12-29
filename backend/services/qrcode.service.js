const QRCode = require('qrcode');

async function generateQrDataUrl(url) {
  return QRCode.toDataURL(url, {
    width: 320,
    margin: 2,
    color: {
      dark: '#0F172A',
      light: '#FFFFFF',
    },
    errorCorrectionLevel: 'M',
  });
}

module.exports = { generateQrDataUrl };
