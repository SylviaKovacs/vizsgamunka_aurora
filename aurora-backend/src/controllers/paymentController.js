
import jwt from 'jsonwebtoken';
import Appointment from '../models/Appointment.js';
import { notifyPaymentStarted, notifyPaymentSucceeded, notifyPaymentFailed } from '../utils/notifications.js';

const BARION_BASE = process.env.BARION_BASE_URL || 'https://api.test.barion.com';
const BARION_GATEWAY = process.env.BARION_GATEWAY_URL || 'https://test.barion.com/Pay';
const BARION_POS_KEY = process.env.BARION_POS_KEY || '';
const BARION_PAYEE = process.env.BARION_PAYEE || '';
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:4200';
const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:5000';
const BARION_SUCCESS_STATUSES = new Set(['Succeeded']);
const BARION_FAILED_STATUSES = new Set(['Failed', 'Canceled', 'Cancelled', 'Expired']);

const normalizeAmount = (value) => {
  const amount = Number(value);
  return Number.isFinite(amount) ? Math.round(amount) : 0;
};

const extractPaymentToken = (req) => {
  return (
    req.headers['x-payment-token'] ||
    req.body?.paymentToken ||
    req.query?.token ||
    null
  );
};

const requirePaymentToken = (req, appointmentId) => {
  const token = extractPaymentToken(req);
  if (!token) {
    return { ok: false, error: 'Hiányzó fizetési token' };
  }
  try {
    const payload = jwt.verify(String(token), process.env.JWT_SECRET);
    if (!payload || Number(payload.appointmentId) !== Number(appointmentId)) {
      return { ok: false, error: 'Érvénytelen fizetési token' };
    }
    return { ok: true };
  } catch {
    return { ok: false, error: 'Érvénytelen vagy lejárt fizetési token' };
  }
};

const buildPaymentAmount = (appointment) => {
  const finalPrice = normalizeAmount(appointment.finalPrice ?? appointment.price);
  if (appointment.paymentMethod === 'online_deposit') {
    return normalizeAmount(appointment.depositAmount ?? 0);
  }
  return finalPrice;
};

const fetchBarionState = async (paymentId) => {
  const url = new URL(`${BARION_BASE.replace(/\/+$/, '')}/v2/Payment/GetPaymentState`);
  url.searchParams.set('POSKey', BARION_POS_KEY);
  url.searchParams.set('PaymentId', paymentId);

  const response = await fetch(url);
  const data = await response.json().catch(() => ({}));
  return { ok: response.ok, data, statusCode: response.status };
};

const syncAppointmentWithBarionState = async (appointment, paymentId) => {
  const state = await fetchBarionState(paymentId);
  if (!state.ok) {
    return {
      ok: false,
      statusCode: state.statusCode,
      error: state.data?.Errors?.[0]?.Description || 'Fizetesi statusz nem elerheto'
    };
  }

  const barionStatus = String(state.data?.Status || 'Unknown').trim();
  const prevPaymentStatus = appointment.paymentStatus;
  let paymentStatus = 'pending';

  if (BARION_SUCCESS_STATUSES.has(barionStatus)) {
    paymentStatus = 'paid';
    const paidAmount = buildPaymentAmount(appointment);
    const updates = {
      paymentStatus,
      paidAmount
    };

    if (String(appointment.status || '').toLowerCase() === 'pending') {
      updates.status = 'confirmed';
    }

    await appointment.update(updates);
    if (prevPaymentStatus !== 'paid') {
      await notifyPaymentSucceeded(appointment, paidAmount);
    }
  } else if (BARION_FAILED_STATUSES.has(barionStatus)) {
    paymentStatus = 'failed';
    await appointment.update({ paymentStatus });
    if (prevPaymentStatus !== 'failed') {
      const amount = buildPaymentAmount(appointment);
      await notifyPaymentFailed(appointment, amount);
    }
  } else {
    await appointment.update({ paymentStatus: 'pending' });
  }

  return {
    ok: true,
    paymentStatus,
    barionStatus,
    appointmentStatus: appointment.status
  };
};

export const startBarionPayment = async (req, res) => {
  try {
    const { appointmentId } = req.body;
    if (!appointmentId || !Number.isFinite(Number(appointmentId))) {
      return res.status(400).json({ error: 'Időpont azonosító kötelező' });
    }

    const tokenCheck = requirePaymentToken(req, appointmentId);
    if (!tokenCheck.ok) {
      return res.status(403).json({ error: tokenCheck.error });
    }

    const appointment = await Appointment.findByPk(appointmentId);
    if (!appointment) {
      return res.status(404).json({ error: 'Idopont nem talalhato' });
    }

    if (!BARION_POS_KEY || !BARION_PAYEE) {
      return res.status(400).json({ error: 'Barion beallitas hianyzik' });
    }

    if (!['online_deposit', 'online_full'].includes(appointment.paymentMethod || '')) {
      return res.status(400).json({ error: 'Ehhez az időponthoz nincs online fizetés' });
    }

    const amount = buildPaymentAmount(appointment);
    if (!Number.isFinite(amount) || amount <= 0) {
      return res.status(400).json({ error: 'Ervenytelen fizetendo osszeg' });
    }

    const paymentRequestId = `APPT-${appointment.id}-${Date.now()}`;
    const transactionId = `TX-${appointment.id}-${Date.now()}`;

    const paymentToken = extractPaymentToken(req);
    const payload = {
      POSKey: BARION_POS_KEY,
      PaymentType: 'Immediate',
      PaymentRequestId: paymentRequestId,
      GuestCheckout: true,
      FundingSources: ['All'],
      Locale: 'hu-HU',
      Currency: 'HUF',
      RedirectUrl: `${FRONTEND_URL}/main/payment-result?appointmentId=${appointment.id}&token=${encodeURIComponent(paymentToken || '')}`,
      CallbackUrl: `${BACKEND_URL}/api/payments/barion/callback`,
      Transactions: [
        {
          POSTransactionId: transactionId,
          Payee: BARION_PAYEE,
          Total: amount,
          Items: [
            {
              Name: appointment.serviceLabel || 'Aurora foglalás',
              Description: appointment.serviceLabel || 'Szolgaltatas',
              Quantity: 1,
              Unit: 'alkalom',
              UnitPrice: amount,
              ItemTotal: amount
            }
          ]
        }
      ]
    };

    const response = await fetch(`${BARION_BASE}/v2/Payment/Start`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    const data = await response.json();

    if (!response.ok || !data?.PaymentId) {
      return res.status(400).json({ error: data?.Errors?.[0]?.Description || 'Barion inditas sikertelen' });
    }

    await appointment.update({
      paymentStatus: 'pending',
      barionPaymentId: data.PaymentId,
      barionPaymentRequestId: data.PaymentRequestId || paymentRequestId
    });

    const redirectUrl = data.GatewayUrl || data.GatewayURL || `${BARION_GATEWAY}?Id=${data.PaymentId}`;
    await notifyPaymentStarted(appointment, amount, redirectUrl);
    res.json({ paymentId: data.PaymentId, redirectUrl });
  } catch (error) {
    res.status(500).json({ error: 'Barion fizetés indítása sikertelen' });
  }
};

export const barionCallback = async (req, res) => {
  try {
    const paymentId = req.body?.PaymentId || req.body?.paymentId || req.query?.paymentId;
    if (!paymentId) {
      return res.status(400).json({ error: 'PaymentId hianyzik' });
    }

    const appointment = await Appointment.findOne({ where: { barionPaymentId: paymentId } });
    if (!appointment) {
      return res.status(404).json({ error: 'Idopont nem talalhato' });
    }

    const result = await syncAppointmentWithBarionState(appointment, paymentId);
    if (!result.ok) {
      return res.status(400).json({ error: result.error });
    }

    res.json({
      status: result.paymentStatus,
      barionStatus: result.barionStatus,
      appointmentStatus: result.appointmentStatus
    });
  } catch (error) {
    res.status(500).json({ error: 'Barion callback hiba' });
  }
};

export const barionStatus = async (req, res) => {
  try {
    const { id } = req.params;
    if (!id || !Number.isFinite(Number(id))) {
      return res.status(400).json({ error: 'Érvénytelen időpont azonosító' });
    }
    const tokenCheck = requirePaymentToken(req, id);
    if (!tokenCheck.ok) {
      return res.status(403).json({ error: tokenCheck.error });
    }
    const appointment = await Appointment.findByPk(id);
    if (!appointment) {
      return res.status(404).json({ error: 'Idopont nem talalhato' });
    }

    if (!appointment.barionPaymentId) {
      return res.status(400).json({ error: 'Nincs Barion fizetés' });
    }

    const result = await syncAppointmentWithBarionState(appointment, appointment.barionPaymentId);
    if (!result.ok) {
      return res.status(400).json({ error: result.error });
    }

    res.json({
      status: result.paymentStatus,
      barionStatus: result.barionStatus,
      appointmentStatus: result.appointmentStatus
    });
  } catch (error) {
    res.status(500).json({ error: 'Statusz lekeres sikertelen' });
  }
};
