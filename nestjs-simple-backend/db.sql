--
-- PostgreSQL database dump
--

-- Dumped from database version 16.3 (PGlite 0.2.0)
-- Dumped by pg_dump version 16.4

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'SQL_ASCII';
SET standard_conforming_strings = off;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET escape_string_warning = off;
SET row_security = off;

--
-- Name: meta; Type: SCHEMA; Schema: -; Owner: postgres
--

CREATE SCHEMA meta;


ALTER SCHEMA meta OWNER TO postgres;

--
-- Name: vector; Type: EXTENSION; Schema: -; Owner: -
--

CREATE EXTENSION IF NOT EXISTS vector WITH SCHEMA public;


--
-- Name: EXTENSION vector; Type: COMMENT; Schema: -; Owner: 
--

COMMENT ON EXTENSION vector IS 'vector data type and ivfflat and hnsw access methods';


SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: embeddings; Type: TABLE; Schema: meta; Owner: postgres
--

CREATE TABLE meta.embeddings (
    id bigint NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    content text NOT NULL,
    embedding public.vector(384) NOT NULL
);


ALTER TABLE meta.embeddings OWNER TO postgres;

--
-- Name: embeddings_id_seq; Type: SEQUENCE; Schema: meta; Owner: postgres
--

ALTER TABLE meta.embeddings ALTER COLUMN id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME meta.embeddings_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: migrations; Type: TABLE; Schema: meta; Owner: postgres
--

CREATE TABLE meta.migrations (
    version text NOT NULL,
    name text,
    applied_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE meta.migrations OWNER TO postgres;

--
-- Name: category_purchase; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.category_purchase (
    id bigint NOT NULL,
    name text NOT NULL,
    accounting_account text
);


ALTER TABLE public.category_purchase OWNER TO postgres;

--
-- Name: category_purchase_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public.category_purchase ALTER COLUMN id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.category_purchase_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: category_sale; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.category_sale (
    id bigint NOT NULL,
    name text NOT NULL,
    accounting_account text
);


ALTER TABLE public.category_sale OWNER TO postgres;

--
-- Name: category_sale_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public.category_sale ALTER COLUMN id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.category_sale_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: charge; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.charge (
    id bigint NOT NULL,
    name text NOT NULL,
    description text,
    notes text
);


ALTER TABLE public.charge OWNER TO postgres;

--
-- Name: charge_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public.charge ALTER COLUMN id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.charge_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: client; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.client (
    id bigint NOT NULL,
    name text NOT NULL,
    country text,
    contact text,
    phone text,
    email text
);


ALTER TABLE public.client OWNER TO postgres;

--
-- Name: client_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public.client ALTER COLUMN id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.client_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: consignee; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.consignee (
    id bigint NOT NULL,
    name text NOT NULL,
    address text,
    phone text,
    email text,
    contact text,
    notes text
);


ALTER TABLE public.consignee OWNER TO postgres;

--
-- Name: consignee_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public.consignee ALTER COLUMN id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.consignee_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: container_type; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.container_type (
    id bigint NOT NULL,
    name text NOT NULL,
    description text,
    material text,
    dimensions text,
    notes text
);


ALTER TABLE public.container_type OWNER TO postgres;

--
-- Name: container_type_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public.container_type ALTER COLUMN id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.container_type_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: invoice; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.invoice (
    id bigint NOT NULL,
    invoice_number text,
    net_value numeric,
    iva numeric,
    gross_value numeric,
    issue_date date,
    pay_date date,
    state text,
    word text,
    total_working_purchase numeric,
    total_working_sale numeric,
    expiration_date date
);


ALTER TABLE public.invoice OWNER TO postgres;

--
-- Name: invoice_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public.invoice ALTER COLUMN id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.invoice_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: provider; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.provider (
    id bigint NOT NULL,
    name text NOT NULL,
    nit text,
    contact text,
    address text
);


ALTER TABLE public.provider OWNER TO postgres;

--
-- Name: provider_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public.provider ALTER COLUMN id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.provider_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: role; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.role (
    id bigint NOT NULL,
    name text NOT NULL,
    access_privileges text,
    actions text
);


ALTER TABLE public.role OWNER TO postgres;

--
-- Name: role_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public.role ALTER COLUMN id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.role_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: type_purchase; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.type_purchase (
    id bigint NOT NULL,
    name text NOT NULL,
    provider_id bigint,
    category_purchase_id bigint
);


ALTER TABLE public.type_purchase OWNER TO postgres;

--
-- Name: type_purchase_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public.type_purchase ALTER COLUMN id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.type_purchase_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: type_sale; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.type_sale (
    id bigint NOT NULL,
    name text NOT NULL,
    provider_id bigint,
    category_sale_id bigint
);


ALTER TABLE public.type_sale OWNER TO postgres;

--
-- Name: type_sale_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public.type_sale ALTER COLUMN id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.type_sale_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: user_account; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.user_account (
    id bigint NOT NULL,
    name text NOT NULL,
    last_name text NOT NULL,
    "position" text,
    role_id bigint,
    phone text,
    email text,
    identification_number text,
    admission_date date
);


ALTER TABLE public.user_account OWNER TO postgres;

--
-- Name: user_account_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public.user_account ALTER COLUMN id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.user_account_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: working; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.working (
    id bigint NOT NULL,
    ship text,
    turn text,
    client_id bigint,
    consignee_id bigint,
    destiny text,
    service text,
    container_type_id bigint,
    bl_booking text,
    quantity integer,
    charge_id bigint,
    weight numeric,
    brand_container text,
    reception_date date,
    operation_date date,
    storage text,
    purchase_total numeric,
    sale_total numeric,
    profit_loss numeric,
    invoice_id bigint,
    working_additional_data_id bigint,
    create_user_id bigint
);


ALTER TABLE public.working OWNER TO postgres;

--
-- Name: working_additional_data; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.working_additional_data (
    id bigint NOT NULL,
    epi_translate_date date,
    empty_return date,
    paid_gate date,
    demurrage date
);


ALTER TABLE public.working_additional_data OWNER TO postgres;

--
-- Name: working_additional_data_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public.working_additional_data ALTER COLUMN id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.working_additional_data_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: working_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public.working ALTER COLUMN id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.working_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: working_purchase; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.working_purchase (
    id bigint NOT NULL,
    working_id bigint,
    type_purchase_id bigint,
    net_value numeric,
    state text,
    notes text,
    purchase_order_date date,
    client_id bigint,
    iva numeric,
    gross_value numeric
);


ALTER TABLE public.working_purchase OWNER TO postgres;

--
-- Name: working_purchase_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public.working_purchase ALTER COLUMN id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.working_purchase_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: working_sale; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.working_sale (
    id bigint NOT NULL,
    working_id bigint,
    type_sale_id bigint,
    net_value numeric,
    state text,
    notes text,
    sale_order_date date,
    client_id bigint,
    iva numeric,
    gross_value numeric
);


ALTER TABLE public.working_sale OWNER TO postgres;

--
-- Name: working_sale_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public.working_sale ALTER COLUMN id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.working_sale_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Data for Name: embeddings; Type: TABLE DATA; Schema: meta; Owner: postgres
--



--
-- Data for Name: migrations; Type: TABLE DATA; Schema: meta; Owner: postgres
--

INSERT INTO meta.migrations VALUES ('202407160001', 'embeddings', '2025-11-19 02:14:27.901+00');


--
-- Data for Name: category_purchase; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: category_sale; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: charge; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: client; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: consignee; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: container_type; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: invoice; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: provider; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: role; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: type_purchase; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: type_sale; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: user_account; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: working; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: working_additional_data; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: working_purchase; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: working_sale; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Name: embeddings_id_seq; Type: SEQUENCE SET; Schema: meta; Owner: postgres
--

SELECT pg_catalog.setval('meta.embeddings_id_seq', 1, false);


--
-- Name: category_purchase_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.category_purchase_id_seq', 1, false);


--
-- Name: category_sale_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.category_sale_id_seq', 1, false);


--
-- Name: charge_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.charge_id_seq', 1, false);


--
-- Name: client_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.client_id_seq', 1, false);


--
-- Name: consignee_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.consignee_id_seq', 1, false);


--
-- Name: container_type_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.container_type_id_seq', 1, false);


--
-- Name: invoice_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.invoice_id_seq', 1, false);


--
-- Name: provider_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.provider_id_seq', 1, false);


--
-- Name: role_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.role_id_seq', 1, false);


--
-- Name: type_purchase_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.type_purchase_id_seq', 1, false);


--
-- Name: type_sale_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.type_sale_id_seq', 1, false);


--
-- Name: user_account_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.user_account_id_seq', 1, false);


--
-- Name: working_additional_data_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.working_additional_data_id_seq', 1, false);


--
-- Name: working_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.working_id_seq', 1, false);


--
-- Name: working_purchase_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.working_purchase_id_seq', 1, false);


--
-- Name: working_sale_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.working_sale_id_seq', 1, false);


--
-- Name: embeddings embeddings_pkey; Type: CONSTRAINT; Schema: meta; Owner: postgres
--

ALTER TABLE ONLY meta.embeddings
    ADD CONSTRAINT embeddings_pkey PRIMARY KEY (id);


--
-- Name: migrations migrations_pkey; Type: CONSTRAINT; Schema: meta; Owner: postgres
--

ALTER TABLE ONLY meta.migrations
    ADD CONSTRAINT migrations_pkey PRIMARY KEY (version);


--
-- Name: category_purchase category_purchase_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.category_purchase
    ADD CONSTRAINT category_purchase_pkey PRIMARY KEY (id);


--
-- Name: category_sale category_sale_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.category_sale
    ADD CONSTRAINT category_sale_pkey PRIMARY KEY (id);


--
-- Name: charge charge_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.charge
    ADD CONSTRAINT charge_pkey PRIMARY KEY (id);


--
-- Name: client client_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.client
    ADD CONSTRAINT client_pkey PRIMARY KEY (id);


--
-- Name: consignee consignee_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.consignee
    ADD CONSTRAINT consignee_pkey PRIMARY KEY (id);


--
-- Name: container_type container_type_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.container_type
    ADD CONSTRAINT container_type_pkey PRIMARY KEY (id);


--
-- Name: invoice invoice_invoice_number_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.invoice
    ADD CONSTRAINT invoice_invoice_number_key UNIQUE (invoice_number);


--
-- Name: invoice invoice_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.invoice
    ADD CONSTRAINT invoice_pkey PRIMARY KEY (id);


--
-- Name: provider provider_nit_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.provider
    ADD CONSTRAINT provider_nit_key UNIQUE (nit);


--
-- Name: provider provider_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.provider
    ADD CONSTRAINT provider_pkey PRIMARY KEY (id);


--
-- Name: role role_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.role
    ADD CONSTRAINT role_pkey PRIMARY KEY (id);


--
-- Name: type_purchase type_purchase_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.type_purchase
    ADD CONSTRAINT type_purchase_pkey PRIMARY KEY (id);


--
-- Name: type_sale type_sale_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.type_sale
    ADD CONSTRAINT type_sale_pkey PRIMARY KEY (id);


--
-- Name: user_account user_account_identification_number_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.user_account
    ADD CONSTRAINT user_account_identification_number_key UNIQUE (identification_number);


--
-- Name: user_account user_account_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.user_account
    ADD CONSTRAINT user_account_pkey PRIMARY KEY (id);


--
-- Name: working_additional_data working_additional_data_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.working_additional_data
    ADD CONSTRAINT working_additional_data_pkey PRIMARY KEY (id);


--
-- Name: working working_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.working
    ADD CONSTRAINT working_pkey PRIMARY KEY (id);


--
-- Name: working_purchase working_purchase_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.working_purchase
    ADD CONSTRAINT working_purchase_pkey PRIMARY KEY (id);


--
-- Name: working_sale working_sale_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.working_sale
    ADD CONSTRAINT working_sale_pkey PRIMARY KEY (id);


--
-- Name: type_purchase type_purchase_category_purchase_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.type_purchase
    ADD CONSTRAINT type_purchase_category_purchase_id_fkey FOREIGN KEY (category_purchase_id) REFERENCES public.category_purchase(id);


--
-- Name: type_purchase type_purchase_provider_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.type_purchase
    ADD CONSTRAINT type_purchase_provider_id_fkey FOREIGN KEY (provider_id) REFERENCES public.provider(id);


--
-- Name: type_sale type_sale_category_sale_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.type_sale
    ADD CONSTRAINT type_sale_category_sale_id_fkey FOREIGN KEY (category_sale_id) REFERENCES public.category_sale(id);


--
-- Name: type_sale type_sale_provider_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.type_sale
    ADD CONSTRAINT type_sale_provider_id_fkey FOREIGN KEY (provider_id) REFERENCES public.provider(id);


--
-- Name: user_account user_account_role_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.user_account
    ADD CONSTRAINT user_account_role_id_fkey FOREIGN KEY (role_id) REFERENCES public.role(id);


--
-- Name: working working_charge_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.working
    ADD CONSTRAINT working_charge_id_fkey FOREIGN KEY (charge_id) REFERENCES public.charge(id);


--
-- Name: working working_client_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.working
    ADD CONSTRAINT working_client_id_fkey FOREIGN KEY (client_id) REFERENCES public.client(id);


--
-- Name: working working_consignee_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.working
    ADD CONSTRAINT working_consignee_id_fkey FOREIGN KEY (consignee_id) REFERENCES public.consignee(id);


--
-- Name: working working_container_type_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.working
    ADD CONSTRAINT working_container_type_id_fkey FOREIGN KEY (container_type_id) REFERENCES public.container_type(id);


--
-- Name: working working_create_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.working
    ADD CONSTRAINT working_create_user_id_fkey FOREIGN KEY (create_user_id) REFERENCES public.user_account(id);


--
-- Name: working working_invoice_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.working
    ADD CONSTRAINT working_invoice_id_fkey FOREIGN KEY (invoice_id) REFERENCES public.invoice(id);


--
-- Name: working_purchase working_purchase_client_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.working_purchase
    ADD CONSTRAINT working_purchase_client_id_fkey FOREIGN KEY (client_id) REFERENCES public.client(id);


--
-- Name: working_purchase working_purchase_type_purchase_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.working_purchase
    ADD CONSTRAINT working_purchase_type_purchase_id_fkey FOREIGN KEY (type_purchase_id) REFERENCES public.type_purchase(id);


--
-- Name: working_purchase working_purchase_working_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.working_purchase
    ADD CONSTRAINT working_purchase_working_id_fkey FOREIGN KEY (working_id) REFERENCES public.working(id);


--
-- Name: working_sale working_sale_client_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.working_sale
    ADD CONSTRAINT working_sale_client_id_fkey FOREIGN KEY (client_id) REFERENCES public.client(id);


--
-- Name: working_sale working_sale_type_sale_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.working_sale
    ADD CONSTRAINT working_sale_type_sale_id_fkey FOREIGN KEY (type_sale_id) REFERENCES public.type_sale(id);


--
-- Name: working_sale working_sale_working_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.working_sale
    ADD CONSTRAINT working_sale_working_id_fkey FOREIGN KEY (working_id) REFERENCES public.working(id);


--
-- Name: working working_working_additional_data_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.working
    ADD CONSTRAINT working_working_additional_data_id_fkey FOREIGN KEY (working_additional_data_id) REFERENCES public.working_additional_data(id);


--
-- PostgreSQL database dump complete
--

