
import { createClient } from "@supabase/supabase-js";

/**
 * Configurações necessárias para estabelecer a conexão com o Supabase.
 *
 * Os valores são obtidos das variáveis de ambiente do Vite,
 * permitindo utilizar projetos Supabase diferentes em cada ambiente.
 */
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;

/**
 * Valida a existência das configurações necessárias para a conexão.
 *
 * Impede que a aplicação seja inicializada sem as variáveis de ambiente
 * obrigatórias.
 */
if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
  throw new Error(
    "As variáveis de ambiente do Supabase não foram configuradas.",
  );
}

/**
 * Cliente de conexão com o Supabase.
 *
 * Centraliza o acesso à infraestrutura Supabase, permitindo que os
 * repositórios utilizem a mesma instância de conexão.
 */
export const supabaseClient = createClient(
  SUPABASE_URL,
  SUPABASE_ANON_KEY,
);
