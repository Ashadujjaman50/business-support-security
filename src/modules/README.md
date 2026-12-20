# Future Expansion Modules (`src/modules`)

This directory is reserved for standalone business consultancy modules so new capabilities can be added without modifying core website code:

- `crm-sync`: Plug in HubSpot, Zoho CRM, or Salesforce adapters triggered by `dispatchOutboundWebhook` (`src/lib/webhooks.ts`).
- `whatsapp-automation`: Plug in WhatsApp Cloud API templates for automated lead replies and appointment reminders.
- `ai-assistant`: Upgrade `/api/v1/chat` (`src/app/api/v1/chat/route.ts`) with Gemini or OpenAI embeddings over PostgreSQL `services`, `posts`, and `faqs`.
- `client-portal`: Add client document checklist, MISA/CR tracking, and invoice modules alongside existing PostgreSQL tables.
