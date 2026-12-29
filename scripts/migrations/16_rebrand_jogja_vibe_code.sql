-- Update glossary example text from VibeCodeJogja to Jogja Vibe Code (idempotent).

UPDATE glossary_terms
SET
  example_id = 'Jogja Vibe Code dimulai dari fork open-source lalu dikembangkan sesuai kebutuhan komunitas Yogyakarta.',
  example_en = 'Jogja Vibe Code began as an open-source fork and evolved around the Yogyakarta community''s needs.',
  updated_at = NOW()
WHERE slug = 'fork-and-pr'
  AND (
    example_id LIKE '%VibeCodeJogja%'
    OR example_en LIKE '%VibeCodeJogja%'
  );
