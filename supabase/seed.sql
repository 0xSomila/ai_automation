-- Fictional local development data only.

insert into public.businesses (slug, vertical, config)
values (
  'meridian',
  'practitioner',
  '{
    "slug": "meridian",
    "vertical": "practitioner",
    "practice": {
      "name": "Meridian Physiotherapy",
      "location": "Waterkloof, Pretoria",
      "address": "12 Dely Road, Waterkloof, Pretoria",
      "parking": "Free on-site parking",
      "timezone": "Africa/Johannesburg"
    },
    "hours": {
      "mon": ["08:00", "17:00"],
      "tue": ["08:00", "17:00"],
      "wed": ["08:00", "17:00"],
      "thu": ["08:00", "17:00"],
      "fri": ["08:00", "17:00"],
      "sat": ["08:00", "12:00"],
      "sun": null
    },
    "services": [
      { "name": "Initial consultation", "durationMin": 45, "priceZar": 650 },
      { "name": "Follow-up session", "durationMin": 30, "priceZar": 450 },
      { "name": "Sports massage", "durationMin": 45, "priceZar": 500 },
      { "name": "Dry needling add-on", "durationMin": 15, "priceZar": 150 }
    ],
    "policies": {
      "medicalAid": "The practice bills you directly and gives a detailed invoice to claim back from your medical aid.",
      "referral": "No referral needed for cash bookings; some medical aids require one.",
      "cancellation": "24 hours notice or the session may be charged."
    },
    "booking": {
      "slotStepMin": 30,
      "leadTimeHours": 2,
      "maxDaysAhead": 21,
      "reminderHoursBefore": 24
    },
    "voice": {
      "language": "South African English",
      "currency": "ZAR",
      "style": "warm, brief, professional; no em dashes"
    },
    "channels": {
      "whatsappNumberId": "LOCAL_MERIDIAN"
    }
  }'::jsonb
)
on conflict (slug) do update
set vertical = excluded.vertical,
    config = excluded.config;

insert into public.customers (business_id, wa_phone, name, last_seen)
values
  ('meridian', '+27000000001', 'Ava Naidoo', now()),
  ('meridian', '+27000000002', 'Liam Botha', now());

insert into public.conversations (business_id, customer_id, status)
select 'meridian', id, 'open'
from public.customers
where business_id = 'meridian'
  and wa_phone in ('+27000000001', '+27000000002');

insert into public.messages (conversation_id, role, content)
select c.id, 'user', 'I would like to book a follow-up session.'
from public.conversations c
join public.customers cu on cu.id = c.customer_id
where cu.business_id = 'meridian'
  and cu.wa_phone = '+27000000001';

insert into public.messages (conversation_id, role, content)
select c.id, 'assistant', 'I can help with that. What day and time work best?'
from public.conversations c
join public.customers cu on cu.id = c.customer_id
where cu.business_id = 'meridian'
  and cu.wa_phone = '+27000000001';

insert into public.engagements (
  business_id,
  customer_id,
  kind,
  service,
  resource,
  party,
  starts_at,
  duration_min,
  status,
  reference,
  payload
)
select
  'meridian',
  id,
  'appointment',
  'Follow-up session',
  'physio-1',
  1,
  (
    (
      (now() at time zone 'Africa/Johannesburg')::date + 2
    ) + time '09:00'
  ) at time zone 'Africa/Johannesburg',
  30,
  'confirmed',
  'LOCAL-AVA-001',
  '{"bookingName":"Ava Naidoo"}'::jsonb
from public.customers
where business_id = 'meridian'
  and wa_phone = '+27000000001';

insert into public.engagements (
  business_id,
  customer_id,
  kind,
  service,
  resource,
  party,
  starts_at,
  duration_min,
  status,
  reference,
  payload
)
select
  'meridian',
  id,
  'appointment',
  'Initial consultation',
  'physio-1',
  1,
  (
    (
      (now() at time zone 'Africa/Johannesburg')::date + 3
    ) + time '11:00'
  ) at time zone 'Africa/Johannesburg',
  45,
  'cancelled',
  'LOCAL-LIAM-001',
  '{"bookingName":"Liam Botha"}'::jsonb
from public.customers
where business_id = 'meridian'
  and wa_phone = '+27000000002';