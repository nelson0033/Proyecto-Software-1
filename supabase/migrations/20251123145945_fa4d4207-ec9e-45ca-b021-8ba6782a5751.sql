-- Crear tabla para almacenar el historial del portafolio
CREATE TABLE public.portfolio_history (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  total_value NUMERIC NOT NULL,
  portfolio_value NUMERIC NOT NULL,
  available_balance NUMERIC NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Habilitar RLS
ALTER TABLE public.portfolio_history ENABLE ROW LEVEL SECURITY;

-- Política para que los usuarios vean su propio historial
CREATE POLICY "Los usuarios pueden ver su propio historial"
ON public.portfolio_history
FOR SELECT
USING (auth.uid() = user_id);

-- Política para que los usuarios inserten su propio historial
CREATE POLICY "Los usuarios pueden insertar su propio historial"
ON public.portfolio_history
FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Crear índice para mejorar las consultas
CREATE INDEX idx_portfolio_history_user_created 
ON public.portfolio_history(user_id, created_at DESC);

-- Función para guardar snapshot del portafolio
CREATE OR REPLACE FUNCTION save_portfolio_snapshot()
RETURNS void AS $$
DECLARE
  user_record RECORD;
  account_balance NUMERIC;
  positions_value NUMERIC;
BEGIN
  -- Para cada usuario con cuenta virtual
  FOR user_record IN 
    SELECT DISTINCT user_id FROM virtual_accounts
  LOOP
    -- Obtener balance disponible
    SELECT balance INTO account_balance
    FROM virtual_accounts
    WHERE user_id = user_record.user_id;
    
    -- Calcular valor de posiciones
    SELECT COALESCE(SUM(p.quantity * fi.current_price), 0) INTO positions_value
    FROM positions p
    JOIN financial_instruments fi ON p.instrument_id = fi.id
    WHERE p.user_id = user_record.user_id;
    
    -- Insertar snapshot
    INSERT INTO portfolio_history (user_id, total_value, portfolio_value, available_balance)
    VALUES (
      user_record.user_id,
      account_balance + positions_value,
      positions_value,
      account_balance
    );
  END LOOP;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Habilitar realtime para portfolio_history
ALTER PUBLICATION supabase_realtime ADD TABLE public.portfolio_history;