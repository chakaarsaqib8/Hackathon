import { createClient } from "@supabase/supabase-js";

const supabaseUrl ="https://rcdiulljvmnchbeipiax.supabase.co"
const supabaseAnonKey ="sb_publishable_ZRJ_8DYfp_M_e_WKJXszZg_FrLfYuTR"

export const supabase = createClient(supabaseUrl,supabaseAnonKey)