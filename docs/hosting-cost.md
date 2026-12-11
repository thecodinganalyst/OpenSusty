# Hosting cost model
2026-12-11; USD/month before tax; planning allowances, not quotes. One evaluation environment, 1 vCPU/1 GiB candidate, 10k requests/month, 1 billed instance-second/request plus 2k startup seconds, 2 GiB registry, 1 GiB evidence, low egress, no always-on jobs, identity free tier assumed. Free allowances shared by billing account; actual Singapore rates and scanner/identity costs pending.
| Service | Evaluation allowance | Hosted pilot allowance |
|---|---:|---:|
| Supabase | 0 | 0 |
| Cloud Run | 0–1 | 0–5 |
| Static hosting | 0–0.50 | 0–1 |
| Registry | 0.15–0.50 | 0.15–1 |
| Evidence storage/egress | 0–0.50 | 0–3 |
| Logs/builds/jobs/secrets | 0–1.50 | 0–3 |
| Contingency | 0–1 | 0–2 |
Rounded totals USD 0–5 evaluation; USD 0–15 hosted pilot planning allowance, USD 20 combined ceiling. Supabase Free remains required; Pro alone exceeds the ceiling. Hosted pilot is evaluation-only with synthetic data until backup, availability and security gates are satisfied. Excludes paid identity, scanner, domain, AI, additional environments and taxes; price these before enabling. Registry 2 GiB × USD 0.10 less available 0.5 GiB free allowance = about USD 0.15; without allowance USD 0.20. Cloud Run 12k vCPU-seconds and 12k GiB-seconds within published account free allowance if available; regional discount may differ. Free Supabase 500 MB, inactivity pause, no automatic backups, two active projects across owner/admin eligibility; verify available slot. Pro starts USD 25 with one Micro project and daily backups, spend cap on but not universal cap. Cloud SQL not preferred for idle evaluation due to provisioned compute; compare actual quotes before paid pilot.
Sources checked 2026-12-11: https://supabase.com/pricing ; https://supabase.com/docs/guides/platform/billing-on-supabase ; https://cloud.google.com/run/pricing ; https://cloud.google.com/artifact-registry/pricing ; https://docs.cloud.google.com/billing/docs/how-to/budgets . Other allowances estimates, not verified unit prices.
