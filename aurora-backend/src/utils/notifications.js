import nodemailer from 'nodemailer';

const smtpHost = process.env.SMTP_HOST;
const smtpPort = Number(process.env.SMTP_PORT || 587);
const smtpUser = process.env.SMTP_USER;
const smtpPass = process.env.SMTP_PASS;
const smtpFrom = process.env.SMTP_FROM || smtpUser || 'no-reply@example.com';
const adminNotifyEmail = process.env.ADMIN_NOTIFY_EMAIL;
const smsWebhookUrl = process.env.SMS_WEBHOOK_URL;

const BRAND_NAME = 'Aurora Beauty';
const BRAND_TAGLINE = 'Szépség. Gondoskodás. Rád hangolva.';

const getFrontendUrl = () => process.env.FRONTEND_URL || 'http://localhost:4200';
const getMainUrl = () => `${getFrontendUrl()}/main`;
const getBookingUrl = () => `${getFrontendUrl()}/main/appointment`;
const getContactUrl = () => `${getFrontendUrl()}/main/contact`;

const palettes = {
  rose: {
    heroStart: '#f3d9df',
    heroEnd: '#cda4aa',
    button: '#915d5d',
    buttonText: '#ffffff',
    border: '#e8d6da',
    surface: '#fffafb',
    soft: '#f8eef1',
    accentText: '#7a4b4b'
  },
  success: {
    heroStart: '#dceddf',
    heroEnd: '#8bbf9a',
    button: '#4f8b62',
    buttonText: '#ffffff',
    border: '#d6e7db',
    surface: '#fbfefc',
    soft: '#eef7f0',
    accentText: '#356244'
  },
  danger: {
    heroStart: '#f7dedd',
    heroEnd: '#e8a6a2',
    button: '#b64b48',
    buttonText: '#ffffff',
    border: '#edd7d6',
    surface: '#fffafb',
    soft: '#faeeee',
    accentText: '#8b3734'
  },
  info: {
    heroStart: '#eee4e7',
    heroEnd: '#d8bcc2',
    button: '#7a4b4b',
    buttonText: '#ffffff',
    border: '#e6d8dc',
    surface: '#fffafb',
    soft: '#f6edf0',
    accentText: '#6d4444'
  }
};

let transporter = null;

export const isEmailConfigured = () => Boolean(smtpHost && smtpUser && smtpPass);

const getTransporter = () => {
  if (!isEmailConfigured()) return null;
  if (transporter) return transporter;
  transporter = nodemailer.createTransport({
    host: smtpHost,
    port: smtpPort,
    secure: smtpPort === 465,
    auth: {
      user: smtpUser,
      pass: smtpPass
    }
  });
  return transporter;
};

const escapeHtml = (value) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const formatCurrency = (value) => {
  const amount = Number(value);
  if (!Number.isFinite(amount)) return null;
  return `${new Intl.NumberFormat('hu-HU').format(Math.round(amount))} Ft`;
};

const formatDate = (dateStr) => {
  if (!dateStr) return null;
  const dt = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(dt.getTime())) return dateStr;
  return new Intl.DateTimeFormat('hu-HU', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  }).format(dt);
};

const formatDateTime = (dateStr, timeStr) => {
  const formattedDate = formatDate(dateStr);
  if (!formattedDate && !timeStr) return null;
  if (!formattedDate) return timeStr || null;
  if (!timeStr) return formattedDate;
  return `${formattedDate}, ${timeStr}`;
};

const formatStatus = (status) => {
  const map = {
    pending: 'Függőben',
    confirmed: 'Megerősítve',
    completed: 'Teljesítve',
    cancelled: 'Lemondva',
    paid: 'Fizetve',
    failed: 'Sikertelen',
    unpaid: 'Nincs fizetve'
  };
  return map[String(status || '').toLowerCase()] || (status ? String(status) : null);
};

const formatPaymentMethod = (paymentMethod) => {
  const map = {
    onsite: 'Helyszíni fizetés',
    cash: 'Készpénz',
    card: 'Kártya',
    transfer: 'Átutalás',
    online_deposit: 'Online előleg',
    online_full: 'Online teljes összeg'
  };
  return map[String(paymentMethod || '').toLowerCase()] || (paymentMethod ? String(paymentMethod) : null);
};

const textToHtml = (text) => {
  const paragraphs = String(text || '')
    .trim()
    .split(/\n{2,}/)
    .map((part) => part.trim())
    .filter(Boolean);

  return paragraphs
    .map((part) => {
      const lines = escapeHtml(part).split('\n').join('<br />');
      return `<p style="margin:0 0 14px; font-size:15px; line-height:1.7; color:#5d4a4a;">${lines}</p>`;
    })
    .join('');
};

const renderRowsTable = (rows) => {
  if (!rows.length) return '';
  return `
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse:separate; border-spacing:0; background:#ffffff; border:1px solid #ead9dd; border-radius:18px; overflow:hidden;">
      ${rows
        .map(
          (row, index) => `
            <tr>
              <td style="width:34%; padding:14px 18px; background:${index % 2 === 0 ? '#fffafb' : '#fcf4f6'}; color:#7a5a5f; font-size:13px; font-weight:700; text-transform:uppercase; letter-spacing:0.05em; border-bottom:${index === rows.length - 1 ? 'none' : '1px solid #f0e3e6'};">
                ${escapeHtml(row.label)}
              </td>
              <td style="padding:14px 18px; background:${index % 2 === 0 ? '#fffafb' : '#fcf4f6'}; color:#4b2e2e; font-size:15px; border-bottom:${index === rows.length - 1 ? 'none' : '1px solid #f0e3e6'};">
                ${escapeHtml(row.value)}
              </td>
            </tr>
          `
        )
        .join('')}
    </table>
  `;
};

const renderButton = (cta, palette, filled = true) => {
  if (!cta?.label || !cta?.url) return '';
  const background = filled ? palette.button : '#ffffff';
  const color = filled ? palette.buttonText : palette.button;
  const border = filled ? palette.button : palette.button;
  return `
    <a href="${escapeHtml(cta.url)}" style="display:inline-block; padding:13px 22px; border-radius:999px; background:${background}; color:${color}; text-decoration:none; font-size:14px; font-weight:700; border:1px solid ${border};">
      ${escapeHtml(cta.label)}
    </a>
  `;
};

const renderActionRow = (primaryCta, secondaryCta, palette) => {
  if (!primaryCta && !secondaryCta) return '';
  return `
    <div style="margin:24px 0 0;">
      ${renderButton(primaryCta, palette, true)}
      ${secondaryCta ? ` <span style="display:inline-block; width:10px;"></span>${renderButton(secondaryCta, palette, false)}` : ''}
    </div>
  `;
};

const renderLinkFallback = (cta) => {
  if (!cta?.url) return '';
  return `
    <p style="margin:18px 0 0; font-size:12px; line-height:1.6; color:#7a5a5f;">
      Ha a gomb nem működik, másold be ezt a linket a böngésződbe:<br />
      <a href="${escapeHtml(cta.url)}" style="color:#915d5d; text-decoration:underline;">${escapeHtml(cta.url)}</a>
    </p>
  `;
};

const renderEmailLayout = ({
  preheader,
  eyebrow,
  title,
  lead,
  bodyHtml = '',
  rows = [],
  cta = null,
  secondaryCta = null,
  note = '',
  footerHtml = '',
  accent = 'rose',
  badge = ''
}) => {
  const palette = palettes[accent] || palettes.rose;

  return `<!DOCTYPE html>
<html lang="hu">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${escapeHtml(title)}</title>
  </head>
  <body style="margin:0; padding:0; background:#fbf6f7; font-family:'Segoe UI', Arial, sans-serif; color:#4b2e2e;">
    <div style="display:none; max-height:0; overflow:hidden; opacity:0; mso-hide:all;">${escapeHtml(preheader || lead || title)}</div>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse:collapse; background:#fbf6f7;">
      <tr>
        <td align="center" style="padding:28px 14px;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:680px; border-collapse:separate; border-spacing:0;">
            <tr>
              <td style="padding:0 0 14px; text-align:center; font-size:12px; letter-spacing:0.24em; text-transform:uppercase; color:#915d5d;">
                ${escapeHtml(BRAND_NAME)}
              </td>
            </tr>
            <tr>
              <td style="background:linear-gradient(135deg, ${palette.heroStart}, ${palette.heroEnd}); border-radius:30px 30px 0 0; padding:34px 34px 26px;">
                <div style="font-size:11px; font-weight:700; text-transform:uppercase; letter-spacing:0.22em; color:${palette.accentText};">
                  ${escapeHtml(eyebrow || BRAND_TAGLINE)}
                </div>
                <h1 style="margin:12px 0 10px; font-family:Georgia, 'Times New Roman', serif; font-size:38px; line-height:1.1; font-weight:700; color:#4b2e2e;">
                  ${escapeHtml(title)}
                </h1>
                <p style="margin:0; max-width:520px; font-size:16px; line-height:1.7; color:#5d4a4a;">
                  ${escapeHtml(lead)}
                </p>
                ${
                  badge
                    ? `<div style="margin-top:18px;"><span style="display:inline-block; padding:8px 14px; border-radius:999px; background:rgba(255,255,255,0.7); color:${palette.accentText}; font-size:12px; font-weight:700; letter-spacing:0.08em; text-transform:uppercase;">${escapeHtml(badge)}</span></div>`
                    : ''
                }
              </td>
            </tr>
            <tr>
              <td style="background:${palette.surface}; border:1px solid ${palette.border}; border-top:none; border-radius:0 0 30px 30px; padding:32px 34px;">
                ${bodyHtml}
                ${rows.length ? `<div style="margin:24px 0 0;">${renderRowsTable(rows)}</div>` : ''}
                ${renderActionRow(cta, secondaryCta, palette)}
                ${renderLinkFallback(cta)}
                ${
                  note
                    ? `<p style="margin:20px 0 0; font-size:13px; line-height:1.7; color:#7a5a5f;">${escapeHtml(note)}</p>`
                    : ''
                }
              </td>
            </tr>
            <tr>
              <td style="padding:16px 18px 0; text-align:center;">
                <p style="margin:0; font-size:12px; line-height:1.7; color:#7f6767;">
                  ${escapeHtml(BRAND_NAME)}<br />
                  ${escapeHtml(BRAND_TAGLINE)}
                </p>
                ${
                  footerHtml
                    ? `<div style="margin-top:10px; font-size:12px; line-height:1.7; color:#7f6767;">${footerHtml}</div>`
                    : ''
                }
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
};

const composeTextEmail = ({
  title,
  lead,
  rows = [],
  bodyLines = [],
  cta = null,
  secondaryCta = null,
  note = '',
  footerLines = []
}) => {
  const lines = [title, '', lead];

  for (const line of bodyLines.filter(Boolean)) {
    lines.push('', line);
  }

  if (rows.length) {
    lines.push('');
    rows.forEach((row) => lines.push(`${row.label}: ${row.value}`));
  }

  if (cta?.url) {
    lines.push('', `${cta.label}: ${cta.url}`);
  }
  if (secondaryCta?.url) {
    lines.push(`${secondaryCta.label}: ${secondaryCta.url}`);
  }
  if (note) {
    lines.push('', note);
  }
  if (footerLines.length) {
    lines.push('', ...footerLines);
  }

  return lines.join('\n');
};

const buildAppointmentRows = (appointment, extraRows = []) => {
  const rows = [
    ['Vendég', appointment.name],
    ['Szolgáltatás', appointment.serviceLabel],
    ['Szakember', appointment.staffName || 'Nincs megadva'],
    ['Időpont', formatDateTime(appointment.date, appointment.time)],
    ['Státusz', formatStatus(appointment.status)],
    ['Fizetés módja', formatPaymentMethod(appointment.paymentMethod)]
  ];

  const finalPrice = formatCurrency(appointment.finalPrice);
  const basePrice = formatCurrency(appointment.price);
  const discount = formatCurrency(appointment.discountAmount);
  const deposit = formatCurrency(appointment.depositAmount);
  const paid = formatCurrency(appointment.paidAmount);

  if (finalPrice) {
    rows.push(['Végösszeg', finalPrice]);
  } else if (basePrice) {
    rows.push(['Ár', basePrice]);
  }
  if (discount) rows.push(['Kedvezmény', discount]);
  if (deposit) rows.push(['Előleg', deposit]);
  if (paid) rows.push(['Fizetve', paid]);

  return [
    ...rows,
    ...extraRows.map((row) => [row.label, row.value])
  ]
    .filter(([, value]) => value !== null && value !== undefined && String(value).trim() !== '')
    .map(([label, value]) => ({ label, value: String(value) }));
};

const buildAppointmentEmail = (
  appointment,
  {
    subject,
    title,
    lead,
    bodyText = '',
    accent = 'rose',
    badge = '',
    cta = { label: 'Aurora Beauty megnyitása', url: getMainUrl() },
    secondaryCta = { label: 'Kapcsolat', url: getContactUrl() },
    note = 'Ha kérdésed van az időpontoddal kapcsolatban, válaszolj erre az emailre vagy vedd fel velünk a kapcsolatot a weboldalon.',
    extraRows = []
  }
) => {
  const rows = buildAppointmentRows(appointment, extraRows);
  return {
    subject,
    text: composeTextEmail({
      title,
      lead,
      rows,
      bodyLines: bodyText ? [bodyText] : [],
      cta,
      secondaryCta,
      note,
      footerLines: [BRAND_NAME]
    }),
    html: renderEmailLayout({
      preheader: lead,
      eyebrow: BRAND_NAME,
      title,
      lead,
      bodyHtml: bodyText ? textToHtml(bodyText) : '',
      rows,
      cta,
      secondaryCta,
      note,
      accent,
      badge
    })
  };
};

export const buildAccountWelcomeEmail = (user) => {
  const name = user?.name || 'Vendégünk';
  const title = 'Sikeres regisztráció';
  const lead = `Szia ${name}! A fiókod elkészült, már foglalhatsz is időpontot az Aurora Beautyban.`;
  const bodyText =
    'Örülünk, hogy csatlakoztál hozzánk. A profiloddal egyszerűbben követheted a foglalásaidat, és gyorsabban intézheted a következő bejelentkezésedet.';
  const cta = { label: 'Időpontot foglalok', url: getBookingUrl() };
  const secondaryCta = { label: 'Aurora Beauty megnyitása', url: getMainUrl() };

  return {
    subject: title,
    text: composeTextEmail({
      title,
      lead,
      bodyLines: [bodyText],
      cta,
      secondaryCta,
      footerLines: [BRAND_NAME]
    }),
    html: renderEmailLayout({
      preheader: lead,
      eyebrow: 'Fiók létrehozva',
      title,
      lead,
      bodyHtml: textToHtml(bodyText),
      cta,
      secondaryCta,
      accent: 'rose'
    })
  };
};

export const buildPasswordResetEmail = ({ name, resetUrl, expiresMinutes }) => {
  const title = 'Jelszó visszaállítása';
  const lead = name
    ? `Szia ${name}! A jelszó-visszaállításhoz az alábbi gombbal folytathatod.`
    : 'A jelszó-visszaállításhoz az alábbi gombbal folytathatod.';
  const bodyText = `A visszaállító link ${expiresMinutes} percig érvényes. Ha nem te kérted ezt a műveletet, nyugodtan hagyd figyelmen kívül ezt az emailt.`;
  const cta = { label: 'Jelszó visszaállítása', url: resetUrl };

  return {
    subject: title,
    text: composeTextEmail({
      title,
      lead,
      bodyLines: [bodyText],
      cta,
      footerLines: [BRAND_NAME]
    }),
    html: renderEmailLayout({
      preheader: lead,
      eyebrow: 'Biztonság',
      title,
      lead,
      bodyHtml: textToHtml(bodyText),
      cta,
      note: `A link ${expiresMinutes} percig érvényes.`,
      accent: 'info'
    })
  };
};

export const buildNewsletterCampaignEmail = ({ subject, content, unsubscribeUrl }) => {
  const title = subject;
  const lead = 'Friss hírek, kedvezmények és inspirációk az Aurora Beautytól.';
  const cta = { label: 'Időpontfoglalás', url: getBookingUrl() };
  const secondaryCta = unsubscribeUrl
    ? { label: 'Leiratkozás', url: unsubscribeUrl }
    : null;

  const footerHtml = unsubscribeUrl
    ? `Ha nem szeretnél több hírlevelet kapni, <a href="${escapeHtml(unsubscribeUrl)}" style="color:#915d5d; text-decoration:underline;">itt tudsz leiratkozni</a>.`
    : '';

  return {
    subject,
    text: composeTextEmail({
      title,
      lead,
      bodyLines: [content],
      cta,
      secondaryCta,
      footerLines: unsubscribeUrl ? [`Leiratkozás: ${unsubscribeUrl}`] : [BRAND_NAME]
    }),
    html: renderEmailLayout({
      preheader: lead,
      eyebrow: 'Hírlevél',
      title,
      lead,
      bodyHtml: textToHtml(content),
      cta,
      secondaryCta,
      accent: 'rose',
      footerHtml
    })
  };
};

export const buildContactNotificationEmail = ({ name, email, message }) => {
  const title = 'Új kapcsolatfelvétel';
  const lead = 'Új üzenet érkezett a weboldal kapcsolat űrlapjáról.';
  const rows = [
    { label: 'Név', value: name },
    { label: 'Email', value: email }
  ];
  const cta = { label: 'Válasz emailben', url: `mailto:${email}` };
  const bodyHtml = `
    <div style="margin:0 0 22px; padding:18px 20px; background:#fffafb; border:1px solid #ead9dd; border-radius:18px;">
      <div style="font-size:12px; font-weight:700; text-transform:uppercase; letter-spacing:0.08em; color:#7a5a5f; margin:0 0 10px;">Üzenet</div>
      <div style="font-size:15px; line-height:1.8; color:#4b2e2e;">${escapeHtml(message).replace(/\n/g, '<br />')}</div>
    </div>
  `;

  return {
    subject: `Új kapcsolatfelvétel: ${name}`,
    text: composeTextEmail({
      title,
      lead,
      rows,
      bodyLines: ['Üzenet:', message],
      cta,
      footerLines: [BRAND_NAME]
    }),
    html: renderEmailLayout({
      preheader: `${name} új üzenetet küldött`,
      eyebrow: 'Kapcsolat',
      title,
      lead,
      bodyHtml,
      rows,
      cta,
      accent: 'info'
    })
  };
};

const templates = {
  created: (appointment) =>
    buildAppointmentEmail(appointment, {
      subject: 'Időpontfoglalás visszaigazolás',
      title: 'Foglalásodat rögzítettük',
      lead: 'Köszönjük a foglalásod. Az alábbi részletekkel várunk az Aurora Beautyban.',
      bodyText: 'Mentsd el ezt az értesítést, hogy minden fontos információ kéznél legyen.',
      accent: 'rose',
      badge: 'Foglalás rögzítve'
    }),
  updated: (appointment) =>
    buildAppointmentEmail(appointment, {
      subject: 'Időpont módosítás',
      title: 'Az időpontod módosult',
      lead: 'A foglalásod adatai frissültek. Kérlek ellenőrizd az új részleteket.',
      bodyText: 'Az alábbi adatok tartalmazzák az aktuális időpontot.',
      accent: 'info',
      badge: 'Frissített foglalás'
    }),
  status: (appointment) =>
    buildAppointmentEmail(appointment, {
      subject: 'Időpont státusz frissítés',
      title: 'Változott a foglalásod státusza',
      lead: `A foglalásod új állapota: ${formatStatus(appointment.status) || appointment.status}.`,
      bodyText: 'Az aktuális állapotot és a foglalási adatokat lent találod.',
      accent: appointment.status === 'completed' ? 'success' : appointment.status === 'cancelled' ? 'danger' : 'info',
      badge: formatStatus(appointment.status) || 'Státusz frissítve'
    }),
  cancelled: (appointment) =>
    buildAppointmentEmail(appointment, {
      subject: 'Időpont lemondva',
      title: 'A foglalás lemondásra került',
      lead: 'Az időpontod lemondásra került. Ha szeretnél új időpontot, néhány kattintással újrafoglalhatsz.',
      bodyText: 'Az eredeti foglalás adatait azért küldjük el, hogy később is könnyen vissza tudd nézni.',
      accent: 'danger',
      badge: 'Lemondva',
      cta: { label: 'Új időpont foglalása', url: getBookingUrl() }
    }),
  paymentStarted: (appointment, amount, redirectUrl) =>
    buildAppointmentEmail(appointment, {
      subject: 'Fizetés elindítva',
      title: 'A fizetés megkezdődött',
      lead: `A fizetendő összeg: ${formatCurrency(amount)}.`,
      bodyText: redirectUrl
        ? 'A fizetés befejezéséhez használd az alábbi gombot. Ha már továbbléptél a fizetési oldalra, ezt az emailt nyugodtan figyelmen kívül hagyhatod.'
        : 'A fizetésed elindult, a foglalás részleteit alább találod.',
      accent: 'info',
      badge: 'Fizetés folyamatban',
      cta: redirectUrl ? { label: 'Fizetés folytatása', url: redirectUrl } : { label: 'Aurora Beauty megnyitása', url: getMainUrl() },
      extraRows: [{ label: 'Fizetendő összeg', value: formatCurrency(amount) }]
    }),
  paymentSucceeded: (appointment, amount) =>
    buildAppointmentEmail(appointment, {
      subject: 'Fizetés sikeres',
      title: 'A fizetés sikeresen beérkezett',
      lead: `Köszönjük, a befizetett összeg: ${formatCurrency(amount)}.`,
      bodyText: 'A foglalásod aktív, hamarosan várunk a kiválasztott időpontban.',
      accent: 'success',
      badge: 'Fizetve',
      extraRows: [{ label: 'Befizetett összeg', value: formatCurrency(amount) }]
    }),
  paymentFailed: (appointment, amount) =>
    buildAppointmentEmail(appointment, {
      subject: 'Fizetés sikertelen',
      title: 'A fizetés nem sikerült',
      lead: `A sikertelen fizetés összege: ${formatCurrency(amount)}.`,
      bodyText: 'Kérlek próbáld meg újra a fizetést, vagy vedd fel velünk a kapcsolatot, ha segítségre van szükséged.',
      accent: 'danger',
      badge: 'Sikertelen fizetés',
      cta: { label: 'Kapcsolat', url: getContactUrl() },
      secondaryCta: { label: 'Új időpont foglalása', url: getBookingUrl() },
      extraRows: [{ label: 'Érintett összeg', value: formatCurrency(amount) }]
    }),
  couponRedeemed: (appointment, coupon) =>
    buildAppointmentEmail(appointment, {
      subject: 'Kupon felhasználva',
      title: 'A kuponkedvezmény aktiválva lett',
      lead: `A(z) ${coupon.code} kupon sikeresen érvényesítve lett a foglalásodnál.`,
      bodyText: 'A kedvezmény adatait és a frissített foglalási részleteket lent találod.',
      accent: 'rose',
      badge: coupon.code,
      extraRows: [
        { label: 'Kuponkód', value: coupon.code },
        { label: 'Kedvezmény', value: formatCurrency(coupon.discount) },
        { label: 'Végösszeg', value: formatCurrency(coupon.finalPrice) }
      ]
    }),
  reminder: (appointment) =>
    buildAppointmentEmail(appointment, {
      subject: 'Időpont emlékeztető',
      title: 'Holnap találkozunk',
      lead: 'Ez egy rövid emlékeztető a holnapi időpontodhoz.',
      bodyText: 'Ha közben kérdésed merült fel, a weboldalon keresztül bármikor elérsz minket.',
      accent: 'info',
      badge: 'Emlékeztető'
    })
};

export const sendEmail = async (to, subject, text, html, options = {}) => {
  const mailer = getTransporter();
  if (!mailer) {
    return { ok: false, reason: 'smtp_not_configured' };
  }

  try {
    await mailer.sendMail({
      from: smtpFrom,
      to,
      subject,
      text,
      html,
      replyTo: options.replyTo,
      headers: options.headers
    });
    return { ok: true };
  } catch (error) {
    console.error('Email kuldes sikertelen:', error?.message || error);
    return { ok: false, reason: error?.message || 'smtp_send_failed' };
  }
};

const sendToUserAndAdmin = async (to, subject, text, html, options = {}) => {
  if (to) {
    await sendEmail(to, subject, text, html, options);
  }
  if (adminNotifyEmail) {
    await sendEmail(adminNotifyEmail, `[ADMIN] ${subject}`, text, html, options);
  }
};

export const sendSms = async (to, message) => {
  if (!smsWebhookUrl) return;
  try {
    await fetch(smsWebhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ to, message })
    });
  } catch {
    // no-op
  }
};

export const notifyAppointmentCreated = async (appointment) => {
  const template = templates.created(appointment);
  await sendToUserAndAdmin(appointment.email, template.subject, template.text, template.html);
  if (appointment.phone) {
    await sendSms(appointment.phone, `${template.subject} - ${appointment.date} ${appointment.time}`);
  }
};

export const notifyAppointmentUpdated = async (appointment) => {
  const template = templates.updated(appointment);
  await sendToUserAndAdmin(appointment.email, template.subject, template.text, template.html);
  if (appointment.phone) {
    await sendSms(appointment.phone, `${template.subject} - ${appointment.date} ${appointment.time}`);
  }
};

export const notifyAppointmentStatus = async (appointment) => {
  const template = templates.status(appointment);
  await sendToUserAndAdmin(appointment.email, template.subject, template.text, template.html);
  if (appointment.phone) {
    await sendSms(appointment.phone, `Státusz: ${appointment.status} - ${appointment.date} ${appointment.time}`);
  }
};

export const notifyAppointmentCancelled = async (appointment) => {
  const template = templates.cancelled(appointment);
  await sendToUserAndAdmin(appointment.email, template.subject, template.text, template.html);
};

export const notifyPaymentStarted = async (appointment, amount, redirectUrl = null) => {
  const template = templates.paymentStarted(appointment, amount, redirectUrl);
  await sendToUserAndAdmin(appointment.email, template.subject, template.text, template.html);
};

export const notifyPaymentSucceeded = async (appointment, amount) => {
  const template = templates.paymentSucceeded(appointment, amount);
  await sendToUserAndAdmin(appointment.email, template.subject, template.text, template.html);
};

export const notifyPaymentFailed = async (appointment, amount) => {
  const template = templates.paymentFailed(appointment, amount);
  await sendToUserAndAdmin(appointment.email, template.subject, template.text, template.html);
};

export const notifyCouponRedeemed = async (appointment, coupon) => {
  const template = templates.couponRedeemed(appointment, coupon);
  await sendToUserAndAdmin(appointment.email, template.subject, template.text, template.html);
};

export const notifyAppointmentReminder = async (appointment) => {
  const template = templates.reminder(appointment);
  await sendToUserAndAdmin(appointment.email, template.subject, template.text, template.html);
};
