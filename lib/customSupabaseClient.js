import { createClient } from '@supabase/supabase-js';

const supabaseUrl = '__SUPABASE_URL__';
const supabaseAnonKey = '__SUPABASE_ANON_KEY__';

// Firewall'ların WebSocket bağlantılarını engelleyebileceği durumlar için
// real-time bağlantıların daha sağlam bir yöntem olan "long-polling" üzerinden
// yapılmasını sağlayacak ayarları ekliyoruz. Bu, ağ kısıtlamalarına karşı
// daha iyi bir uyumluluk sunar.
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  realtime: {
    params: {
      transport: 'longpoll',
    },
  },
});