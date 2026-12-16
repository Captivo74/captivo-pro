// Clés PUBLIQUES (faites pour être visibles). Aucune clé secrète ici.
window.CP = {
  SUPABASE_URL: 'https://gpkbgvwnunzkrpbjpdzu.supabase.co',
  SUPABASE_ANON_KEY: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imdwa2JndndudW56a3JwYmpwZHp1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYzMTQ4OTMsImV4cCI6MjExMTg5MDg5M30.VAiHCnn2fJQlwnuWfOrSvVskNKPXZrPGr3VamZNM5Zs',
  CONTACT: 'captivo.contact@gmail.com'
};
window.sb = window.supabase.createClient(CP.SUPABASE_URL, CP.SUPABASE_ANON_KEY);
