-- Crear el trigger que faltaba para ejecutar handle_new_user al crear usuarios
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Actualizar la función handle_new_user para incluir el snapshot inicial
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
BEGIN
  -- Insertar perfil
  INSERT INTO public.profiles (id, email, full_name)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', 'Usuario')
  );
  
  -- Crear cuenta virtual con saldo inicial
  INSERT INTO public.virtual_accounts (user_id, balance)
  VALUES (NEW.id, 100000.00);
  
  -- Crear snapshot inicial en el historial
  INSERT INTO public.portfolio_history (user_id, total_value, portfolio_value, available_balance)
  VALUES (NEW.id, 100000.00, 0, 100000.00);
  
  RETURN NEW;
END;
$$;