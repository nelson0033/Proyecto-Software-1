-- Arreglar la función con search_path correcto
CREATE OR REPLACE FUNCTION save_portfolio_snapshot()
RETURNS void 
LANGUAGE plpgsql 
SECURITY DEFINER
SET search_path = public
AS $$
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
$$;