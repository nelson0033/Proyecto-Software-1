--
-- PostgreSQL database dump
--


-- Dumped from database version 17.6
-- Dumped by pg_dump version 17.6

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: public; Type: SCHEMA; Schema: -; Owner: -
--



--
-- Name: handle_new_user(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.handle_new_user() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', 'Usuario')
  );
  
  INSERT INTO public.virtual_accounts (user_id, balance)
  VALUES (NEW.id, 100000.00);
  
  RETURN NEW;
END;
$$;


--
-- Name: update_updated_at_column(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.update_updated_at_column() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;


SET default_table_access_method = heap;

--
-- Name: financial_instruments; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.financial_instruments (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    symbol text NOT NULL,
    name text NOT NULL,
    type text NOT NULL,
    current_price numeric(15,2) NOT NULL,
    last_updated timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT financial_instruments_type_check CHECK ((type = ANY (ARRAY['stock'::text, 'etf'::text, 'crypto'::text])))
);


--
-- Name: positions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.positions (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    instrument_id uuid NOT NULL,
    quantity numeric(15,8) NOT NULL,
    average_price numeric(15,2) NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: profiles; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.profiles (
    id uuid NOT NULL,
    email text NOT NULL,
    full_name text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: transactions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.transactions (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    instrument_id uuid NOT NULL,
    type text NOT NULL,
    quantity numeric(15,8) NOT NULL,
    price numeric(15,2) NOT NULL,
    total numeric(15,2) NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT transactions_type_check CHECK ((type = ANY (ARRAY['buy'::text, 'sell'::text])))
);


--
-- Name: virtual_accounts; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.virtual_accounts (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    balance numeric(15,2) DEFAULT 100000.00 NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: financial_instruments financial_instruments_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.financial_instruments
    ADD CONSTRAINT financial_instruments_pkey PRIMARY KEY (id);


--
-- Name: financial_instruments financial_instruments_symbol_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.financial_instruments
    ADD CONSTRAINT financial_instruments_symbol_key UNIQUE (symbol);


--
-- Name: positions positions_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.positions
    ADD CONSTRAINT positions_pkey PRIMARY KEY (id);


--
-- Name: positions positions_user_id_instrument_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.positions
    ADD CONSTRAINT positions_user_id_instrument_id_key UNIQUE (user_id, instrument_id);


--
-- Name: profiles profiles_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.profiles
    ADD CONSTRAINT profiles_pkey PRIMARY KEY (id);


--
-- Name: transactions transactions_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.transactions
    ADD CONSTRAINT transactions_pkey PRIMARY KEY (id);


--
-- Name: virtual_accounts virtual_accounts_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.virtual_accounts
    ADD CONSTRAINT virtual_accounts_pkey PRIMARY KEY (id);


--
-- Name: virtual_accounts virtual_accounts_user_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.virtual_accounts
    ADD CONSTRAINT virtual_accounts_user_id_key UNIQUE (user_id);


--
-- Name: positions update_positions_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER update_positions_updated_at BEFORE UPDATE ON public.positions FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- Name: profiles update_profiles_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- Name: virtual_accounts update_virtual_accounts_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER update_virtual_accounts_updated_at BEFORE UPDATE ON public.virtual_accounts FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- Name: positions positions_instrument_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.positions
    ADD CONSTRAINT positions_instrument_id_fkey FOREIGN KEY (instrument_id) REFERENCES public.financial_instruments(id);


--
-- Name: positions positions_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.positions
    ADD CONSTRAINT positions_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.profiles(id) ON DELETE CASCADE;


--
-- Name: profiles profiles_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.profiles
    ADD CONSTRAINT profiles_id_fkey FOREIGN KEY (id) REFERENCES auth.users(id) ON DELETE CASCADE;


--
-- Name: transactions transactions_instrument_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.transactions
    ADD CONSTRAINT transactions_instrument_id_fkey FOREIGN KEY (instrument_id) REFERENCES public.financial_instruments(id);


--
-- Name: transactions transactions_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.transactions
    ADD CONSTRAINT transactions_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.profiles(id) ON DELETE CASCADE;


--
-- Name: virtual_accounts virtual_accounts_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.virtual_accounts
    ADD CONSTRAINT virtual_accounts_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.profiles(id) ON DELETE CASCADE;


--
-- Name: virtual_accounts Los usuarios pueden actualizar su propia cuenta; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Los usuarios pueden actualizar su propia cuenta" ON public.virtual_accounts FOR UPDATE USING ((auth.uid() = user_id));


--
-- Name: profiles Los usuarios pueden actualizar su propio perfil; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Los usuarios pueden actualizar su propio perfil" ON public.profiles FOR UPDATE USING ((auth.uid() = id));


--
-- Name: positions Los usuarios pueden actualizar sus propias posiciones; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Los usuarios pueden actualizar sus propias posiciones" ON public.positions FOR UPDATE USING ((auth.uid() = user_id));


--
-- Name: positions Los usuarios pueden eliminar sus propias posiciones; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Los usuarios pueden eliminar sus propias posiciones" ON public.positions FOR DELETE USING ((auth.uid() = user_id));


--
-- Name: profiles Los usuarios pueden insertar su propio perfil; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Los usuarios pueden insertar su propio perfil" ON public.profiles FOR INSERT WITH CHECK ((auth.uid() = id));


--
-- Name: positions Los usuarios pueden insertar sus propias posiciones; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Los usuarios pueden insertar sus propias posiciones" ON public.positions FOR INSERT WITH CHECK ((auth.uid() = user_id));


--
-- Name: transactions Los usuarios pueden insertar sus propias transacciones; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Los usuarios pueden insertar sus propias transacciones" ON public.transactions FOR INSERT WITH CHECK ((auth.uid() = user_id));


--
-- Name: virtual_accounts Los usuarios pueden ver su propia cuenta; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Los usuarios pueden ver su propia cuenta" ON public.virtual_accounts FOR SELECT USING ((auth.uid() = user_id));


--
-- Name: profiles Los usuarios pueden ver su propio perfil; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Los usuarios pueden ver su propio perfil" ON public.profiles FOR SELECT USING ((auth.uid() = id));


--
-- Name: positions Los usuarios pueden ver sus propias posiciones; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Los usuarios pueden ver sus propias posiciones" ON public.positions FOR SELECT USING ((auth.uid() = user_id));


--
-- Name: transactions Los usuarios pueden ver sus propias transacciones; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Los usuarios pueden ver sus propias transacciones" ON public.transactions FOR SELECT USING ((auth.uid() = user_id));


--
-- Name: financial_instruments Todos pueden ver instrumentos financieros; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Todos pueden ver instrumentos financieros" ON public.financial_instruments FOR SELECT TO authenticated USING (true);


--
-- Name: financial_instruments; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.financial_instruments ENABLE ROW LEVEL SECURITY;

--
-- Name: positions; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.positions ENABLE ROW LEVEL SECURITY;

--
-- Name: profiles; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

--
-- Name: transactions; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;

--
-- Name: virtual_accounts; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.virtual_accounts ENABLE ROW LEVEL SECURITY;

--
-- PostgreSQL database dump complete
--


